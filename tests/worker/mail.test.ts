import { expect, test } from 'vitest';
import { clean, empty, kinds, type Inquiry, type Kind } from '@shared/inquiry';
import { compose } from '../../worker/mail';

const inquiry = (values: Inquiry['values'] = {}) =>
  clean({
    ...empty('home'),
    topics: ['屋根'],
    agree: true,
    values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com', ...values },
  });
const mail = (value: Inquiry, files?: Parameters<typeof compose>[3]) =>
  compose(value, 'form@example.com', 'to@example.com', files);

test.each(Object.keys(kinds) as Kind[])('用件「%s」の名前を本文に入れる', (kind) =>
  expect(mail(clean({ kind })).text).toContain(`ご用件：${kinds[kind].label}`),
);
test('改行を使ってメールの宛先を足せない', () =>
  expect(mail(inquiry({ email: 'a@example.com\r\nBcc: x@example.com' })).replyTo).not.toMatch(/[\r\n]/));
test('本文に内容の改行を残す', () => {
  const { text } = mail(inquiry({ message: '雨どいが\n外れています' }));
  expect(text).toContain('雨どいが\n外れています');
  expect(text).toContain('お名前：見本 太郎');
});
test('添付の名前を番号に付け替える', () => {
  const { attachments, text } = mail(inquiry(), [{ type: 'image/jpeg', ext: 'jpg', content: new ArrayBuffer(3) }]);
  expect(attachments[0].filename).toBe('attachment-1.jpg');
  expect(text).toContain('添付：1件');
});
