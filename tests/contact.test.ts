import test from 'node:test';
import assert from 'node:assert/strict';
import { allFields, check, clean, empty, isKind, kinds, type Inquiry, type Kind } from '../src/lib/contact.ts';
import { compose } from '../worker/mail.ts';

const good: Inquiry = { ...empty('home'), topics: ['屋根'], agree: true, values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com' } };
const put = (values: Inquiry['values']): Inquiry => ({ ...good, values: { ...good.values, ...values } });
const text = (m: string) => Buffer.from(m.split('\r\n\r\n')[1].replace(/\r\n/g, ''), 'base64').toString('utf8');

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
    const body = text(compose(v, 'form@example.com', 'to@example.com'));
    assert.match(body, new RegExp(`ご用件：${kinds[kind].label}`)); assert.equal(allFields(kind).every((k) => k in v.values), true);
  }
});
test('改行を使ってメールの宛先を足せない', () => {
  assert.ok(check(clean(put({ email: 'a@example.com\r\nBcc: x@example.com' }))).email);
  assert.equal(compose(clean(good), 'form@example.com', 'to@example.com').split('\r\n\r\n')[0].match(/^(Bcc|Cc):/im), null);
});
test('本文の日本語が元に戻せる', () => { const body = text(compose(clean(put({ message: '雨どいが\n外れています' })), 'form@example.com', 'to@example.com')); assert.match(body, /雨どいが\n外れています/); assert.match(body, /お名前：見本 太郎/); });
test('電話番号は全角も受け付け、文字は断る', () => { assert.equal(check(put({ tel: '０３-1234-5678' })).tel, undefined); assert.ok(check(put({ tel: 'でんわばんごうです' })).tel); });
