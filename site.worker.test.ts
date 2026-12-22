import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import siteWorker, {
  ASSET_CACHE_CONTROL,
  SECURITY_HEADERS,
  parseRange,
} from './infrastructure/cloudflare/site-worker/src/index';

const audioBytes = new Uint8Array(1000).map((_, i) => i % 256);

const env = {
  ASSETS: {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      if (path === '/audio/samples/sample.mp3') {
        if (request.headers.get('If-None-Match') === '"abc"') {
          return new Response(null, { status: 304, headers: { ETag: '"abc"' } });
        }
        return new Response(request.method === 'HEAD' ? null : audioBytes, {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg', ETag: '"abc"', 'Content-Length': '1000' },
        });
      }
      if (path === '/assets/index-abc123.js') {
        if (request.headers.get('If-None-Match') === '"js"') {
          return new Response(null, { status: 304, headers: { ETag: '"js"' } });
        }
        return new Response('console.log(1)', {
          status: 200,
          headers: { 'Content-Type': 'text/javascript', ETag: '"js"' },
        });
      }
      if (path === '/articles/') return new Response('<html></html>', { status: 200 });
      return new Response('not found', { status: 404 });
    },
  },
};

const get = (path: string, headers: Record<string, string> = {}, method = 'GET') =>
  siteWorker.fetch(new Request(`https://www.regalocom.net${path}`, { method, headers }), env);

const expectSecurityHeaders = (res: Response) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    expect(res.headers.get(name)).toBe(value);
  }
};

describe('site worker range support for /audio/', () => {
  it('keeps the security headers in step with public/_headers', () => {
    const block = readFileSync('./public/_headers', 'utf8').split(/\r?\n\r?\n/)[0];
    const fromFile = Object.fromEntries(
      block
        .split(/\r?\n/)
        .slice(1)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]),
    );
    expect(SECURITY_HEADERS).toEqual(fromFile);
  });

  it('returns the whole file with Accept-Ranges when no Range is sent', async () => {
    const res = await get('/audio/samples/sample.mp3');
    expect(res.status).toBe(200);
    expect(res.headers.get('Accept-Ranges')).toBe('bytes');
    expect(res.headers.get('Content-Type')).toBe('audio/mpeg');
    expectSecurityHeaders(res);
    expect((await res.arrayBuffer()).byteLength).toBe(1000);
  });

  it('answers Safari-style probes with 206 and the exact bytes', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1' });
    expect(res.status).toBe(206);
    expect(res.headers.get('Content-Range')).toBe('bytes 0-1/1000');
    expect(res.headers.get('Content-Length')).toBe('2');
    expectSecurityHeaders(res);
    expect(Array.from(new Uint8Array(await res.arrayBuffer()))).toEqual([0, 1]);
  });

  it('supports open-ended, suffix and clamped ranges', async () => {
    const open = await get('/audio/samples/sample.mp3', { Range: 'bytes=900-' });
    expect(open.status).toBe(206);
    expect(open.headers.get('Content-Range')).toBe('bytes 900-999/1000');

    const suffix = await get('/audio/samples/sample.mp3', { Range: 'bytes=-100' });
    expect(suffix.headers.get('Content-Range')).toBe('bytes 900-999/1000');

    const hugeSuffix = await get('/audio/samples/sample.mp3', { Range: 'bytes=-9007199254740992' });
    expect(hugeSuffix.status).toBe(206);
    expect(hugeSuffix.headers.get('Content-Range')).toBe('bytes 0-999/1000');

    const clamped = await get('/audio/samples/sample.mp3', { Range: 'bytes=990-5000' });
    expect(clamped.headers.get('Content-Range')).toBe('bytes 990-999/1000');
    expect((await clamped.arrayBuffer()).byteLength).toBe(10);
  });

  it('returns 416 for ranges past the end of the file', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=1000-' });
    expect(res.status).toBe(416);
    expect(res.headers.get('Content-Range')).toBe('bytes */1000');
    expectSecurityHeaders(res);
  });

  it('falls back to the whole file for multi-range or a stale If-Range', async () => {
    expect((await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1,5-6' })).status).toBe(200);
    expect((await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1', 'If-Range': '"old"' })).status).toBe(200);
    expect((await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1', 'If-Range': '"abc"' })).status).toBe(206);
  });

  it('ignores Range on HEAD', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1' }, 'HEAD');
    expect(res.status).toBe(200);
    expect(res.headers.has('Content-Range')).toBe(false);
    expect(res.headers.get('Accept-Ranges')).toBe('bytes');
    expect(res.body).toBeNull();
  });

  it('keeps a 304 from the assets before looking at Range', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1', 'If-None-Match': '"abc"' });
    expect(res.status).toBe(304);
    expect(res.body).toBeNull();
    expect(res.headers.has('Content-Range')).toBe(false);
  });

  it('passes missing audio and other paths straight to the assets', async () => {
    expect((await get('/audio/samples/missing.mp3', { Range: 'bytes=0-1' })).status).toBe(404);
    expect((await get('/audio/samples/missing.mp3')).status).toBe(404);
    expect((await get('/articles/')).status).toBe(200);
  });

  it('caches hashed assets for a year but never caches a missing one', async () => {
    const found = await get('/assets/index-abc123.js');
    expect(found.status).toBe(200);
    expect(found.headers.get('Cache-Control')).toBe(ASSET_CACHE_CONTROL.found);
    expect(found.headers.get('Content-Type')).toBe('text/javascript');
    expectSecurityHeaders(found);
    expect(await found.text()).toBe('console.log(1)');

    const revalidated = await get('/assets/index-abc123.js', { 'If-None-Match': '"js"' });
    expect(revalidated.status).toBe(304);
    expect(revalidated.headers.get('Cache-Control')).toBe(ASSET_CACHE_CONTROL.found);

    const missing = await get('/assets/index-notyet.js');
    expect(missing.status).toBe(404);
    expect(missing.headers.get('Cache-Control')).toBe(ASSET_CACHE_CONTROL.missing);
    expectSecurityHeaders(missing);

    const missingHead = await get('/assets/index-notyet.js', {}, 'HEAD');
    expect(missingHead.headers.get('Cache-Control')).toBe(ASSET_CACHE_CONTROL.missing);
  });

  it('only exports objects or functions, which is all workerd accepts as named exports', async () => {
    const mod = await import('./infrastructure/cloudflare/site-worker/src/index');
    for (const [name, value] of Object.entries(mod)) {
      expect([name, typeof value === 'object' || typeof value === 'function']).toEqual([name, true]);
    }
  });

  it('routes /assets/* through the worker instead of a blanket _headers rule', () => {
    const config = readFileSync('./infrastructure/cloudflare/site-worker/wrangler.toml', 'utf8');
    expect(config).toMatch(/run_worker_first = \[[^\]]*"\/assets\/\*"/);
    expect(readFileSync('./public/_headers', 'utf8')).not.toContain('immutable');
  });

  it('parses ranges defensively', () => {
    expect(parseRange('bytes=0-1', 10)).toEqual({ start: 0, end: 1 });
    expect(parseRange('bytes=-0', 10)).toBe('unsatisfiable');
    expect(parseRange('bytes=5-2', 10)).toBe('unsatisfiable');
    expect(parseRange('bytes=-20', 10)).toEqual({ start: 0, end: 9 });
    expect(parseRange('items=0-1', 10)).toBeNull();
    expect(parseRange('bytes=-', 10)).toBeNull();
  });
});
