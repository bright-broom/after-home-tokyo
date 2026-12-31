import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, empty } from '../src/lib/contact.ts';
import { notice, push } from '../worker/line.ts';

const v = clean({ ...empty('home'), topics: ['屋根'], agree: true, values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com', message: 'あ'.repeat(400) } });
test('LINEの通知に用件と連絡先が入り、長い内容は途中で切る', () => {
  const t = notice(v, 2); assert.match(t, /ご用件：住まいの工事/); assert.match(t, /見本 太郎/); assert.match(t, /taro@example\.com/); assert.match(t, /電話：記入なし/); assert.match(t, /続きはメール/); assert.match(t, /添付：2件（メールで届いています）/); assert.ok(t.length < 700);
});
test('メールが送れなかったときは、LINEで知らせる', () => assert.match(notice(v, 0, false), /メールは送れていません/));
test('宛先ごとに送り、1人でも届けば成功、全員だめなら失敗', async (t) => {
  const sent: string[] = [];
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => { const b = JSON.parse(o.body as string); sent.push(b.to); return new Response('{}', { status: b.to === 'U1' ? 200 : 400 }); });
  assert.equal(await push('t', 'U1, U2', 'x'), true); assert.deepEqual(sent, ['U1', 'U2']); assert.equal(await push('t', 'U2', 'x'), false);
});
