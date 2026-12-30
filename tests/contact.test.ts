import test from 'node:test';
import assert from 'node:assert/strict';
import { check, clean, empty } from '../src/lib/contact.ts';
import { compose } from '../worker/mail.ts';

const good = { ...empty, topics: ['屋根'], city: '豊島区', name: '見本 太郎', email: 'taro@example.com' };

test('必要な項目が揃っていれば通る', () => assert.deepEqual(check(clean(good)), {}));
test('空のままでは必要な項目すべてを指摘する', () => assert.deepEqual(Object.keys(check(clean({}))).sort(), ['city', 'email', 'name', 'topics']));
test('想定外の入力でも壊れない', () => { for (const v of [null, 1, 'a', [], { topics: 'x', name: {}, age: '100年' }]) assert.ok(Object.keys(check(clean(v))).length); });
test('一覧にない相談内容は捨てる', () => assert.deepEqual(clean({ topics: ['屋根', '<b>'] }).topics, ['屋根']));
test('改行を使ってメールの宛先を足せない', () => {
  const v = clean({ ...good, email: 'a@example.com\r\nBcc: x@example.com' });
  assert.ok(check(v).email);
  const head = compose(clean(good), 'form@example.com', 'to@example.com').split('\r\n\r\n')[0];
  assert.equal(head.match(/^(Bcc|Cc):/im), null);
});
test('本文の日本語が元に戻せる', () => {
  const m = compose(clean({ ...good, message: '雨どいが\n外れています' }), 'form@example.com', 'to@example.com');
  const body = Buffer.from(m.split('\r\n\r\n')[1].replace(/\r\n/g, ''), 'base64').toString('utf8');
  assert.match(body, /雨どいが\n外れています/); assert.match(body, /お名前：見本 太郎/);
});
test('電話番号は全角も受け付け、文字は断る', () => { assert.equal(check({ ...good, tel: '０３-1234-5678' }).tel, undefined); assert.ok(check({ ...good, tel: 'でんわばんごうです' }).tel); });
