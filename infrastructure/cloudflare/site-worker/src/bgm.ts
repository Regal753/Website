// Only aggregate counters. Raw visitor data and request headers never reach the durable object.
type Sql = {
  exec(statement: string, ...params: string[]): { toArray(): unknown[] };
};
export interface BgmEnv {
  BGM_TOTALS?: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(request: Request): Promise<Response> };
  };
  BGM_RATE?: { limit(input: { key: string }): Promise<{ success: boolean }> };
  BGM_READ_TOKEN?: string;
}

const origin = 'https://www.regalocom.net';
const eventBody = /^(mail|other|check)\.(?:(?:view|listen)\.00|play\.0[123]|(?:copy|compose)\.0[0-3])$/;
const jstDay = (time: number) => new Date(time + 9 * 3600000).toISOString().slice(0, 10);
const status = (code: number) => new Response(null, { status: code });

// HTTP/2 and chunked requests may omit Content-Length. Never buffer an unbounded request.
async function readEvent(request: Request) {
  if (Number(request.headers.get('Content-Length')) > 20 || !request.body) return null;
  const stream = request.body.getReader();
  const bytes = new Uint8Array(20);
  let length = 0;
  for (;;) {
    const { done, value } = await stream.read();
    if (done) return new TextDecoder().decode(bytes.subarray(0, length));
    if (length + value.length > bytes.length) {
      void stream.cancel().catch(() => {});
      return null;
    }
    bytes.set(value, length);
    length += value.length;
  }
}

function authorized(request: Request, secret?: string) {
  if (!secret || !/^[0-9a-f]{64}$/.test(secret)) return false;
  const presented = request.headers.get('Authorization') || '';
  if (!/^Bearer [0-9a-f]{64}$/.test(presented)) return false;
  const expected = 'Bearer ' + secret;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ presented.charCodeAt(i);
  return difference === 0;
}

export async function serveBgmCounts(request: Request, env: BgmEnv) {
  const url = new URL(request.url);
  if (url.origin !== origin || url.search) return status(404);
  let body: string | undefined;
  if (request.method === 'GET') {
    if (!authorized(request, env.BGM_READ_TOKEN)) return status(401);
  } else if (request.method === 'POST') {
    const headers = request.headers;
    const site = headers.get('Sec-Fetch-Site');
    if (headers.get('Origin') !== origin || (site && site !== 'same-origin') ||
        headers.get('X-Bgm-Count') !== '1') return status(403);
    if (headers.get('DNT') === '1' || headers.get('Sec-GPC') === '1') return status(204);
    if (headers.get('Content-Type') !== 'text/plain' || headers.has('Content-Encoding')) return status(415);
    const input = await readEvent(request);
    if (input === null) return status(413);
    body = input;
    if (!eventBody.test(body)) return status(400);
    // Bound bursts at the edge using a fixed key, without retaining client IPs.
    if (env.BGM_RATE && !(await env.BGM_RATE.limit({ key: 'bgm' })).success) return status(429);
  } else {
    return status(405);
  }
  if (!env.BGM_TOTALS) return status(503);
  const stub = env.BGM_TOTALS.get(env.BGM_TOTALS.idFromName('daily-v1'));
  return stub.fetch(new Request('https://internal/totals', { method: request.method, body }));
}

export class BgmTotals {
  private sql: Sql;
  constructor(state: { storage: { sql: Sql } }) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS counts (
      day TEXT NOT NULL, source TEXT NOT NULL, action TEXT NOT NULL, track TEXT NOT NULL,
      total INTEGER NOT NULL, PRIMARY KEY (day, source, action, track)
    ) WITHOUT ROWID`);
  }

  async fetch(request: Request): Promise<Response> {
    if (request.method === 'GET') {
      const rows = this.sql.exec(
        'SELECT day,source,action,track,total FROM counts ORDER BY day,source,action,track'
      ).toArray();
      return Response.json({ timeZone: 'Asia/Tokyo', rows });
    }
    const body = await request.text();
    if (request.method !== 'POST' || !eventBody.test(body)) return status(400);
    const [source, action, track] = body.split('.');
    this.sql.exec(`INSERT INTO counts (day,source,action,track,total) VALUES (?,?,?,?,1)
      ON CONFLICT (day,source,action,track) DO UPDATE SET total = total + 1`,
      jstDay(Date.now()), source, action, track);
    return new Response('ok');
  }
}
