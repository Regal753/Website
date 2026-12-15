import { describe, expect, it } from 'vitest';
import siteWorker, { parseRange } from './infrastructure/cloudflare/site-worker/src/index';

const audioBytes = new Uint8Array(1000).map((_, i) => i % 256);

const env = {
  ASSETS: {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      if (path === '/audio/samples/sample.mp3') {
        return new Response(audioBytes, {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg', ETag: '"abc"' },
        });
      }
      if (path === '/articles/') return new Response('<html></html>', { status: 200 });
      return new Response('not found', { status: 404 });
    },
  },
};

const get = (path: string, headers: Record<string, string> = {}, method = 'GET') =>
  siteWorker.fetch(new Request(`https://www.regalocom.net${path}`, { method, headers }), env);

describe('site worker range support for /audio/', () => {
  it('returns the whole file with Accept-Ranges when no Range is sent', async () => {
    const res = await get('/audio/samples/sample.mp3');
    expect(res.status).toBe(200);
    expect(res.headers.get('Accept-Ranges')).toBe('bytes');
    expect(res.headers.get('Content-Type')).toBe('audio/mpeg');
    expect((await res.arrayBuffer()).byteLength).toBe(1000);
  });

  it('answers Safari-style probes with 206 and the exact bytes', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1' });
    expect(res.status).toBe(206);
    expect(res.headers.get('Content-Range')).toBe('bytes 0-1/1000');
    expect(res.headers.get('Content-Length')).toBe('2');
    expect(Array.from(new Uint8Array(await res.arrayBuffer()))).toEqual([0, 1]);
  });

  it('supports open-ended, suffix and clamped ranges', async () => {
    const open = await get('/audio/samples/sample.mp3', { Range: 'bytes=900-' });
    expect(open.status).toBe(206);
    expect(open.headers.get('Content-Range')).toBe('bytes 900-999/1000');

    const suffix = await get('/audio/samples/sample.mp3', { Range: 'bytes=-100' });
    expect(suffix.headers.get('Content-Range')).toBe('bytes 900-999/1000');

    const clamped = await get('/audio/samples/sample.mp3', { Range: 'bytes=990-5000' });
    expect(clamped.headers.get('Content-Range')).toBe('bytes 990-999/1000');
    expect((await clamped.arrayBuffer()).byteLength).toBe(10);
  });

  it('returns 416 for ranges past the end of the file', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=1000-' });
    expect(res.status).toBe(416);
    expect(res.headers.get('Content-Range')).toBe('bytes */1000');
  });

  it('falls back to the whole file for multi-range or a stale If-Range', async () => {
    expect((await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1,5-6' })).status).toBe(200);
    expect((await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1', 'If-Range': '"old"' })).status).toBe(200);
    expect((await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1', 'If-Range': '"abc"' })).status).toBe(206);
  });

  it('answers HEAD without a body', async () => {
    const res = await get('/audio/samples/sample.mp3', { Range: 'bytes=0-1' }, 'HEAD');
    expect(res.status).toBe(206);
    expect(res.headers.get('Content-Length')).toBe('2');
    expect(res.body).toBeNull();
  });

  it('passes missing audio and other paths straight to the assets', async () => {
    expect((await get('/audio/samples/missing.mp3', { Range: 'bytes=0-1' })).status).toBe(404);
    expect((await get('/articles/')).status).toBe(200);
  });

  it('parses ranges defensively', () => {
    expect(parseRange('bytes=0-1', 10)).toEqual({ start: 0, end: 1 });
    expect(parseRange('bytes=-0', 10)).toBe('unsatisfiable');
    expect(parseRange('bytes=5-2', 10)).toBe('unsatisfiable');
    expect(parseRange('items=0-1', 10)).toBeNull();
    expect(parseRange('bytes=-', 10)).toBeNull();
  });
});
