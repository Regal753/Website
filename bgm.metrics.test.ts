import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { BgmTotals, type Env } from './infrastructure/cloudflare/site-worker/src/index';
import { makeBgmCounter } from './utils/bgmMetrics';

const origin = 'https://www.regalocom.net';
const url = origin + '/api/bgm-count';
const secret = 'ca'.repeat(32);
const headers = { Origin: origin, 'Content-Type': 'text/plain', 'X-Bgm-Count': '1' };
const get = (token = secret) => new Request(url, { headers: { Authorization: 'Bearer ' + token } });
const post = (body: string, extra = {}) => new Request(url, { method: 'POST', headers: { ...headers, ...extra }, body });

function fixture() {
  const db = new DatabaseSync(':memory:');
  const obj = new BgmTotals({ storage: { sql: {
    exec(query, ...params) {
      const data = db.prepare(query).all(...params);
      return { toArray: () => data };
    },
  } } });
  const internal = vi.fn((req: Request) => obj.fetch(req));
  const env: Env = {
    ASSETS: { fetch: async () => new Response('asset') },
    BGM_READ_TOKEN: secret,
    BGM_TOTALS: { idFromName: (key) => key, get: () => ({ fetch: internal }) },
    BGM_RATE: { limit: async () => ({ success: true }) },
  };
  return { env, internal, run: (req: Request) => worker.fetch(req, env), db };
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('BGM daily totals', () => {
  it('deduplicates per page, including play resumes, and sends only fixed codes', () => {
    const send = vi.fn(async (_path: string, _init: RequestInit) => new Response('ok'));
    vi.stubGlobal('fetch', send);
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('window', { location: { origin, search: '?src=mail&visitor=never-send' } });
    const count = makeBgmCounter();
    count('view'); count('view'); count('listen'); count('play', '01'); count('play', '01');
    count('listen'); count('play', '02'); count('copy', '02'); count('copy', '03'); count('compose');
    expect(send.mock.calls.map(([, init]) => init.body)).toEqual([
      'mail.view.00', 'mail.listen.00', 'mail.play.01', 'mail.play.02', 'mail.copy.02', 'mail.compose.00',
    ]);
    for (const [path, init] of send.mock.calls) {
      expect(path).toBe('/api/bgm-count');
      expect(init).toMatchObject({ method: 'POST', mode: 'same-origin', credentials: 'omit', referrerPolicy: 'origin' });
    }
    vi.stubGlobal('window', { location: { origin, search: '?src=something-else' } });
    makeBgmCounter()('view');
    expect(send.mock.calls.at(-1)?.[1].body).toBe('other.view.00');
    vi.stubGlobal('navigator', { doNotTrack: '1' });
    makeBgmCounter()('view');
    vi.stubGlobal('navigator', { globalPrivacyControl: true });
    makeBgmCounter()('view');
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('window', { location: { origin: 'http://localhost', search: '' } });
    makeBgmCounter()('view');
    expect(send).toHaveBeenCalledTimes(7);
  });

  it('checks access and inputs before storage', async () => {
    const { run, internal, env, db } = fixture();
    expect((await run(new Request(url))).status).toBe(401);
    expect((await run(get('cb'.repeat(32)))).status).toBe(401);
    expect((await run(new Request(url + '?a=1'))).status).toBe(404);
    expect((await run(new Request(url, { method: 'DELETE' }))).status).toBe(405);
    expect((await run(post('mail.view.00', { Origin: 'https://example.org' }))).status).toBe(403);
    expect((await run(post('mail.view.00', { 'Sec-Fetch-Site': 'cross-site' }))).status).toBe(403);
    expect((await run(post('mail.view.00', { 'X-Bgm-Count': '' }))).status).toBe(403);
    expect((await run(post('mail.view.00', { 'Content-Type': 'application/json' }))).status).toBe(415);
    expect((await run(post('mail.view.00', { 'Sec-GPC': '1' }))).status).toBe(204);
    expect((await run(post('x'.repeat(23)))).status).toBe(413);
    for (const body of ['unknown.copy.02', 'mail.play.00', 'other.view.01', 'mail.play.09', 'mail.view.00\n']) {
      expect((await run(post(body))).status).toBe(400);
    }
    env.BGM_RATE = { limit: async () => ({ success: false }) };
    expect((await run(post('other.play.01'))).status).toBe(429);
    delete env.BGM_READ_TOKEN;
    expect((await run(get())).status).toBe(401);
    expect(internal).not.toHaveBeenCalled();
    db.close();
  });

  it('rolls up atomically at midnight JST and keeps test totals separate', async () => {
    const { run, internal, db } = fixture();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-30T14:59:59Z'));
    const batch = await Promise.all(Array.from({ length: 5 }, () => run(post('mail.play.01', {
      'CF-Connecting-IP': '192.0.2.1', Cookie: 'private=data',
    }))));
    expect(batch.every(r => r.status === 200)).toBe(true);
    vi.setSystemTime(new Date('2026-12-30T15:00:01Z'));
    await run(post('other.copy.00'));
    await run(post('check.listen.00'));
    const result = await run(get());
    expect(result.headers.get('Cache-Control')).toBe('private, no-store');
    expect(await result.json()).toEqual({ timeZone: 'Asia/Tokyo', rows: [
      { day: '2026-12-30', source: 'mail', action: 'play', track: '01', total: 5 },
      { day: '2026-12-31', source: 'check', action: 'listen', track: '00', total: 1 },
      { day: '2026-12-31', source: 'other', action: 'copy', track: '00', total: 1 },
    ] });
    for (const [request] of internal.mock.calls) {
      for (const name of ['Cookie','CF-Connecting-IP','Authorization','Referer']) expect(request.headers.has(name)).toBe(false);
    }
    db.close();
  });
});
