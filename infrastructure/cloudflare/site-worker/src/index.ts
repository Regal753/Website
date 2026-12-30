// Workers Static Assets は Range リクエストに 206 で応えないため、
// iPhone の Safari では <audio> が再生できない。/audio/* だけこの Worker を通し、
// 静的アセットを取得してから要求された範囲を切り出して返す。
// /assets/* もこの Worker を通し、ファイル名にハッシュが付いた実在のファイルだけを
// 1年間キャッシュさせる。_headers で付けると 404 にも同じ指定が付き、公開直後に
// まだ届いていない新しいファイルを開いたブラウザが、その 404 を1年間使い続けてしまう。
// それ以外のパスは wrangler.toml の run_worker_first で静的配信に直接渡る。

import { serveBgmCounts, type BgmEnv } from './bgm';
export { BgmTotals } from './bgm';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env extends BgmEnv {
  ASSETS: AssetsBinding;
}

// Worker が作った応答には public/_headers が自動では付かないため、同じ値をここでも付ける。
// 値が public/_headers の /* と一致することは site.worker.test.ts で確かめている。
export const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com https://contact-api.regalocom.net https://*.workers.dev; upgrade-insecure-requests",
};

type ByteRange = { start: number; end: number } | 'unsatisfiable' | null;

// 単一の bytes 範囲だけを扱う。複数範囲や不正な書式は null（全体を返す）。
export function parseRange(header: string, size: number): ByteRange {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;

  if (!match[1]) {
    const suffix = Number(match[2]);
    if (suffix === 0 || size === 0) return 'unsatisfiable';
    return { start: size - Math.min(size, suffix), end: size - 1 };
  }

  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (size === 0 || start >= size || start > end) return 'unsatisfiable';
  return { start, end };
}

// workerd は文字列の名前付き export を entrypoint とみなして起動に失敗するため、まとめて object で出す。
export const ASSET_CACHE_CONTROL = {
  found: 'public, max-age=31536000, immutable',
  missing: 'no-store',
};

async function serveHashedAsset(request: Request, env: Env): Promise<Response> {
  const source = await env.ASSETS.fetch(request);
  const headers = new Headers(source.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  const found = source.status === 200 || source.status === 304;
  headers.set('Cache-Control', found ? ASSET_CACHE_CONTROL.found : ASSET_CACHE_CONTROL.missing);
  return new Response(source.body, { status: source.status, statusText: source.statusText, headers });
}

function withHeaders(response: Response): Headers {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  headers.set('Accept-Ranges', 'bytes');
  return headers;
}

async function serveAudio(request: Request, env: Env): Promise<Response> {
  const rangeHeader = request.method === 'GET' ? request.headers.get('Range') : null;

  // Range のない GET と HEAD は、静的アセットの応答（304 や 404 を含む）をそのまま流す。
  if (!rangeHeader) {
    const source = await env.ASSETS.fetch(request);
    return new Response(source.body, { status: source.status, statusText: source.statusText, headers: withHeaders(source) });
  }

  const sourceHeaders = new Headers(request.headers);
  sourceHeaders.delete('Range');
  sourceHeaders.delete('If-Range');
  const source = await env.ASSETS.fetch(new Request(request.url, { method: 'GET', headers: sourceHeaders }));
  if (source.status !== 200) {
    return new Response(source.body, { status: source.status, statusText: source.statusText, headers: withHeaders(source) });
  }

  const headers = withHeaders(source);
  headers.delete('Content-Encoding');
  const data = await source.arrayBuffer();
  const size = data.byteLength;

  const ifRange = request.headers.get('If-Range');
  const etag = headers.get('ETag');
  const rangeAllowed = !ifRange || (etag !== null && !etag.startsWith('W/') && ifRange === etag);
  const range = rangeAllowed ? parseRange(rangeHeader, size) : null;

  if (range === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${size}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }

  if (range === null) {
    headers.set('Content-Length', String(size));
    return new Response(data, { status: 200, headers });
  }

  const chunk = new Uint8Array(data, range.start, range.end - range.start + 1);
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
  headers.set('Content-Length', String(chunk.byteLength));
  return new Response(chunk, { status: 206, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/bgm-count') {
      const result = await serveBgmCounts(request, env).catch(() => new Response(null, { status: 503 }));
      const headers = new Headers(result.headers);
      for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
      headers.set('Cache-Control', 'private, no-store');
      headers.set('X-Robots-Tag', 'noindex');
      return new Response(result.body, { status: result.status, headers });
    }
    if (url.pathname.startsWith('/audio/') && (request.method === 'GET' || request.method === 'HEAD')) {
      return serveAudio(request, env);
    }
    if (url.pathname.startsWith('/assets/') && (request.method === 'GET' || request.method === 'HEAD')) {
      return serveHashedAsset(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
