// Workers Static Assets は Range リクエストに 206 で応えないため、
// iPhone の Safari では <audio> が再生できない。/audio/* だけこの Worker を通し、
// 静的アセットを取得してから要求された範囲を切り出して返す。
// それ以外のパスは wrangler.toml の run_worker_first で静的配信に直接渡る。

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
}

type ByteRange = { start: number; end: number } | 'unsatisfiable' | null;

// 単一の bytes 範囲だけを扱う。複数範囲や不正な書式は null（全体を返す）。
export function parseRange(header: string, size: number): ByteRange {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;

  let start: number;
  let end: number;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix === 0) return 'unsatisfiable';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  }

  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return null;
  if (size === 0 || start >= size || start > end) return 'unsatisfiable';
  return { start, end };
}

async function serveAudio(request: Request, env: Env): Promise<Response> {
  const sourceHeaders = new Headers(request.headers);
  sourceHeaders.delete('Range');
  sourceHeaders.delete('If-Range');
  const source = await env.ASSETS.fetch(new Request(request.url, { method: 'GET', headers: sourceHeaders }));
  if (source.status !== 200) return source;

  const headers = new Headers(source.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.delete('Content-Encoding');

  const data = await source.arrayBuffer();
  const size = data.byteLength;
  const rangeHeader = request.headers.get('Range');
  const ifRange = request.headers.get('If-Range');
  const etag = headers.get('ETag');
  const rangeAllowed = !ifRange || (etag !== null && !etag.startsWith('W/') && ifRange === etag);
  const range = rangeHeader && rangeAllowed ? parseRange(rangeHeader, size) : null;

  if (range === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${size}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }

  if (range === null) {
    headers.set('Content-Length', String(size));
    return new Response(request.method === 'HEAD' ? null : data, { status: 200, headers });
  }

  const chunk = data.slice(range.start, range.end + 1);
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
  headers.set('Content-Length', String(chunk.byteLength));
  return new Response(request.method === 'HEAD' ? null : chunk, { status: 206, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/audio/') && (request.method === 'GET' || request.method === 'HEAD')) {
      return serveAudio(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
