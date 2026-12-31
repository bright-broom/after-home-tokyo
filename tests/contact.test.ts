import test from 'node:test';
import assert from 'node:assert/strict';
import { allFields, check, clean, empty, fileType, isKind, kinds, type Inquiry, type Kind } from '../src/lib/contact.ts';
import { compose } from '../worker/mail.ts';

const good: Inquiry = { ...empty('home'), topics: ['屋根'], agree: true, values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com' } };
const put = (values: Inquiry['values']): Inquiry => ({ ...good, values: { ...good.values, ...values } });

test('必要な項目が揃っていれば通る', () => assert.deepEqual(check(clean(good)), {}));
test('空のままでは必要な項目すべてを指摘する', () => assert.deepEqual(Object.keys(check(clean({}))).sort(), ['agree', 'city', 'email', 'name', 'topics']));
test('同意がなければ通さない', () => { assert.ok(check(clean({ ...good, agree: false })).agree); assert.ok(check(clean({ ...good, agree: 'true' })).agree); });
test('想定外の入力でも壊れない', () => { for (const v of [null, 1, 'a', [], { kind: 'toString', topics: 'x', values: { name: {}, age: '100年' } }, { values: null }]) assert.ok(Object.keys(check(clean(v))).length); assert.equal(isKind('constructor'), false); });
test('一覧にない相談内容は捨てる', () => assert.deepEqual(clean({ topics: ['屋根', '<b>'] }).topics, ['屋根']));
test('ほかの用件の項目は受け取らない', () => assert.equal('role' in clean(put({ role: '営業' })).values, false));
test('どの用件も、必要な項目を埋めれば送れる', () => {
  for (const kind of Object.keys(kinds) as Kind[]) {
    const v = clean({ kind, topics: [kinds[kind].topics[0]], agree: true, values: { city: '前橋市', company: '見本工業', kana: 'ミホン', theme: '住まい', name: '見本 太郎', email: 'taro@example.com' } });
    assert.deepEqual(check(v), {}, kind);
    const body = compose(v, 'form@example.com', 'to@example.com').text;
    assert.match(body, new RegExp(`ご用件：${kinds[kind].label}`)); assert.equal(allFields(kind).every((k) => k in v.values), true);
  }
});
test('改行を使ってメールの宛先を足せない', () => {
  assert.ok(check(clean(put({ email: 'a@example.com\r\nBcc: x@example.com' }))).email);
  assert.equal(/[\r\n]/.test(compose(clean(put({ email: 'a@example.com\r\nBcc: x@example.com' })), 'form@example.com', 'to@example.com').replyTo), false);
});
test('本文に内容の改行を残す', () => { const body = compose(clean(put({ message: '雨どいが\n外れています' })), 'form@example.com', 'to@example.com').text; assert.match(body, /雨どいが\n外れています/); assert.match(body, /お名前：見本 太郎/); });
test('電話番号は全角も受け付け、文字は断る', () => { assert.equal(check(put({ tel: '０３-1234-5678' })).tel, undefined); assert.ok(check(put({ tel: 'でんわばんごうです' })).tel); });
test('添付は中身で見分け、名前を番号に付け替える', () => {
  assert.equal(fileType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.ext, 'jpg'); assert.equal(fileType(new TextEncoder().encode('%PDF-1.7'))?.ext, 'pdf');
  assert.equal(fileType(new TextEncoder().encode('<html>')), null); assert.equal(fileType(new Uint8Array()), null);
  const m = compose(good, 'form@example.com', 'to@example.com', [{ type: 'image/jpeg', ext: 'jpg', content: new ArrayBuffer(3) }]);
  assert.equal(m.attachments[0].filename, 'attachment-1.jpg'); assert.match(m.text, /添付：1件/);
});
