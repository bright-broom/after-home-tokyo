import { describe, expect, test } from 'vitest';
import { allFields, check, clean, empty, fileType, isKind, kinds, type Inquiry, type Kind } from '@shared/inquiry';

const good: Inquiry = {
  ...empty('home'),
  topics: ['屋根'],
  agree: true,
  values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com' },
};
const withValues = (values: Inquiry['values']): Inquiry => ({ ...good, values: { ...good.values, ...values } });

describe('入力の確認', () => {
  test('必要な項目が揃っていれば通る', () => expect(check(clean(good))).toEqual({}));
  test('空のままでは必要な項目すべてを指摘する', () =>
    expect(Object.keys(check(clean({}))).toSorted()).toEqual(['agree', 'city', 'email', 'name', 'topics']));
  test.each([false, 'true'])('同意が %j なら通さない', (agree) =>
    expect(check(clean({ ...good, agree })).agree).toBeTruthy(),
  );
  test('電話番号は全角も受け付け、文字は断る', () => {
    expect(check(withValues({ tel: '０３-1234-5678' })).tel).toBeUndefined();
    expect(check(withValues({ tel: 'でんわばんごうです' })).tel).toBeTruthy();
  });
  test.each(Object.keys(kinds) as Kind[])('用件「%s」は、必要な項目を埋めれば送れる', (kind) => {
    const inquiry = clean({
      kind,
      topics: [kinds[kind].topics[0]],
      agree: true,
      values: {
        city: '前橋市',
        company: '見本工業',
        kana: 'ミホン',
        theme: '住まい',
        name: '見本 太郎',
        email: 'taro@example.com',
      },
    });
    expect(check(inquiry)).toEqual({});
    expect(Object.keys(inquiry.values)).toEqual(allFields(kind));
  });
});

describe('想定外の入力', () => {
  test.each([
    null,
    1,
    'a',
    [],
    { kind: 'toString', topics: 'x', values: { name: {}, age: '100年' } },
    { values: null },
  ])('%j でも壊れず、誤りとして扱う', (input) => expect(Object.keys(check(clean(input))).length).toBeGreaterThan(0));
  test('組み込みの名前を用件として受け取らない', () => expect(isKind('constructor')).toBe(false));
  test('一覧にない相談内容は捨てる', () => expect(clean({ topics: ['屋根', '<b>'] }).topics).toEqual(['屋根']));
  test('ほかの用件の項目は受け取らない', () =>
    expect(clean(withValues({ role: '営業' })).values).not.toHaveProperty('role'));
  test('改行で宛先を足そうとするメールアドレスは断る', () =>
    expect(check(clean(withValues({ email: 'a@example.com\r\nBcc: x@example.com' }))).email).toBeTruthy());
});

describe('添付の種類は中身で見分ける', () => {
  const text = (value: string) => new TextEncoder().encode(value);
  test('JPEG', () => expect(fileType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe('jpg'));
  test('PDF', () => expect(fileType(text('%PDF-1.7'))?.ext).toBe('pdf'));
  test('HTML は受け取らない', () => expect(fileType(text('<html>'))).toBeNull());
  test('空のファイルは受け取らない', () => expect(fileType(new Uint8Array())).toBeNull());
});
