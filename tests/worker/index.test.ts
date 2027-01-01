import { beforeEach, describe, expect, test, vi } from 'vitest';
import { empty } from '@shared/inquiry';
import worker from '../../worker/index';

const status = vi.hoisted(() => ({ accepting: true, provisional: false }));
vi.mock('../../shared/status.ts', () => ({
  get accepting() {
    return status.accepting;
  },
  get provisional() {
    return status.provisional;
  },
}));

const origin = 'https://example.com';
const inquiry = {
  ...empty('home'),
  topics: ['屋根'],
  agree: true,
  values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com' },
};
const send = vi.fn(async () => undefined);
const limit = vi.fn(async () => ({ success: true }));
const assets = vi.fn(async () => new Response('page'));
const configured = {
  ASSETS: { fetch: assets },
  LIMIT: { limit },
  MAIL: { send },
  MAIL_FROM: 'form@example.com',
  MAIL_TO: 'to@example.com',
};

const call = (request: Request, env: object = configured): Promise<Response> =>
  (worker.fetch as unknown as (request: Request, env: object) => Promise<Response>)(request, env);

/** ブラウザと同じように、大きさの申告を付けて送る */
async function post(data: unknown, { files = [] as File[], headers = {}, env = configured as object } = {}) {
  const form = new FormData();
  form.set('data', typeof data === 'string' ? data : JSON.stringify(data));
  for (const file of files) form.append('files', file);
  const encoded = new Response(form);
  const body = await encoded.arrayBuffer();
  return call(
    new Request(`${origin}/api/contact`, {
      method: 'POST',
      body,
      headers: {
        origin,
        'content-type': encoded.headers.get('content-type')!,
        'content-length': String(body.byteLength),
        ...headers,
      },
    }),
    env,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  status.accepting = true;
});

describe('通信の入口', () => {
  test('暗号化していない通信は https に移す', async () => {
    const response = await call(new Request('http://example.com/contact/?kind=land'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://example.com/contact/?kind=land');
  });
  test('ページは静的ファイルから返す', async () =>
    expect(await (await call(new Request(`${origin}/contact/`))).text()).toBe('page'));
  test('知らない API は 404', async () => expect((await call(new Request(`${origin}/api/other`))).status).toBe(404));
});

describe('問い合わせの受付', () => {
  test('正しい内容ならメールを1通送る', async () => {
    expect((await post(inquiry)).status).toBe(200);
    expect(send).toHaveBeenCalledOnce();
  });
  test('受付を止めている間は送らない', async () => {
    status.accepting = false;
    expect((await post(inquiry)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });
  test('GET は断る', async () => expect((await call(new Request(`${origin}/api/contact`))).status).toBe(405));
  test('ほかのサイトからの送信は断る', async () =>
    expect((await post(inquiry, { headers: { origin: 'https://evil.example' } })).status).toBe(403));
  test('大きすぎる送信は、読み込む前に断る', async () =>
    expect((await post(inquiry, { headers: { 'content-length': '9000000' } })).status).toBe(413));
  test('壊れた内容は 400', async () => expect((await post('{')).status).toBe(400));
  test('足りない項目は、項目ごとの説明を返す', async () => {
    const response = await post({ kind: 'home' });
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ errors: { name: 'お名前を入力してください。' } });
  });
  test('機械による送信は、受け取ったふりをして捨てる', async () => {
    expect((await post({ ...inquiry, website: 'x' })).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });
  test('名前を偽った添付は断る', async () =>
    expect((await post(inquiry, { files: [new File(['<html>'], 'a.jpg', { type: 'image/jpeg' })] })).status).toBe(422));
  test('続けて送りすぎたら 429', async () => {
    limit.mockResolvedValueOnce({ success: false });
    expect((await post(inquiry)).status).toBe(429);
  });
  test('送り先が未設定なら、受け付けたことにしない', async () =>
    expect((await post(inquiry, { env: { ...configured, MAIL_TO: undefined } })).status).toBe(503));
  test('メールを送れなければ 502', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    send.mockRejectedValueOnce(new Error('down'));
    expect((await post(inquiry)).status).toBe(502);
  });
});
