import { expect, test } from 'vitest';
import { serveVideo } from '../../worker/video';

const assets = {
  fetch: async () => new Response('0123456789', { headers: { 'content-type': 'video/mp4' } }),
} as unknown as Parameters<typeof serveVideo>[1];
const get = (range?: string) =>
  serveVideo(new Request('https://example.com/video/a.mp4', { headers: range ? { range } : {} }), assets);

test.each([
  ['bytes=0-1', '01', 'bytes 0-1/10'],
  ['bytes=4-', '456789', 'bytes 4-9/10'],
  ['bytes=-3', '789', 'bytes 7-9/10'],
  ['bytes=8-99', '89', 'bytes 8-9/10'],
])('%s は、その範囲だけを返す', async (range, body, contentRange) => {
  const response = await get(range);
  expect(response.status).toBe(206);
  expect(response.headers.get('content-range')).toBe(contentRange);
  expect(response.headers.get('content-type')).toBe('video/mp4');
  expect(await response.text()).toBe(body);
});
test('範囲の指定がなければ全体を返し、範囲で受け取れることを知らせる', async () => {
  const response = await get();
  expect(response.status).toBe(200);
  expect(response.headers.get('accept-ranges')).toBe('bytes');
  expect(await response.text()).toBe('0123456789');
});
test('終わりより後ろを求められたら断る', async () => {
  const response = await get('bytes=10-');
  expect(response.status).toBe(416);
  expect(response.headers.get('content-range')).toBe('bytes */10');
});
