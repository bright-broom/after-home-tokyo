import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ContactForm } from '@/features/contact/ContactForm';

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock.mockReset());
  history.replaceState(null, '', '/contact/');
});
afterEach(() => vi.unstubAllGlobals());

const button = (name: string) => screen.getByRole('button', { name });
const setup = (props = {}) => {
  render(<ContactForm phone={null} paused={false} {...props} />);
  return userEvent.setup();
};
type User = ReturnType<typeof userEvent.setup>;

async function fillToReview(user: User) {
  await user.click(screen.getByRole('checkbox', { name: '屋根' }));
  await user.click(button('次へ'));
  await user.type(screen.getByRole('textbox', { name: '市区町村' }), '豊島区');
  await user.click(button('次へ'));
  await user.type(screen.getByRole('textbox', { name: 'お名前' }), '見本 太郎');
  await user.type(screen.getByRole('textbox', { name: 'メールアドレス' }), 'taro@example.com');
  await user.click(button('確認へ進む'));
}
const agree = (user: User) => user.click(screen.getByRole('checkbox', { name: /同意します/ }));

test('最後まで入力すると、入れた内容を1回だけ送る', async () => {
  let finish: (response: Response) => void = () => {};
  fetchMock.mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const user = setup();
  await fillToReview(user);
  await agree(user);
  await user.dblClick(button('送信する'));
  expect(fetchMock).toHaveBeenCalledOnce();
  const body = fetchMock.mock.calls[0][1]!.body as FormData;
  expect(JSON.parse(body.get('data') as string)).toMatchObject({
    kind: 'home',
    topics: ['屋根'],
    agree: true,
    website: '',
    values: { city: '豊島区', name: '見本 太郎', email: 'taro@example.com', age: 'わからない' },
  });
  finish(Response.json({ ok: true }));
  expect(await screen.findByText('お問い合わせを受け付けました')).toBeTruthy();
});

test('何も選ばずに進むと、説明を出して最初の選択肢に移る', async () => {
  const user = setup();
  await user.click(button('次へ'));
  expect(screen.getByText('1つ以上お選びください。')).toBeTruthy();
  await waitFor(() => expect(document.activeElement).toBe(screen.getAllByRole('checkbox')[0]));
});

test('足りない項目に説明を結び付けて、そこへ移る', async () => {
  const user = setup();
  await user.click(screen.getByRole('checkbox', { name: '屋根' }));
  await user.click(button('次へ'));
  await user.click(button('次へ'));
  const city = screen.getByRole('textbox', { name: '市区町村' });
  expect(city.getAttribute('aria-invalid')).toBe('true');
  expect(document.getElementById(city.getAttribute('aria-describedby')!.split(' ').at(-1)!)?.textContent).toBe(
    '市区町村を入力してください。',
  );
  await waitFor(() => expect(document.activeElement).toBe(city));
});

test('段階が変わると見出しに移り、戻っても入力が残る', async () => {
  const user = setup();
  await user.click(screen.getByRole('checkbox', { name: '屋根' }));
  await user.click(button('次へ'));
  expect(document.activeElement?.textContent).toBe('お住まいについて');
  await user.click(button('戻る'));
  expect((screen.getByRole('checkbox', { name: '屋根' }) as HTMLInputElement).checked).toBe(true);
});

test('同意しないと送らない', async () => {
  const user = setup();
  await fillToReview(user);
  await user.click(button('送信する'));
  expect(fetchMock).not.toHaveBeenCalled();
  expect(screen.getByText(/同意の欄にチェック/)).toBeTruthy();
});

test('受付が誤りを返したら、その項目のある段階へ戻る', async () => {
  fetchMock.mockResolvedValue(Response.json({ errors: { city: '100文字以内で入力してください。' } }, { status: 422 }));
  const user = setup();
  await fillToReview(user);
  await agree(user);
  await user.click(button('送信する'));
  expect(await screen.findByText('100文字以内で入力してください。')).toBeTruthy();
  expect((screen.getByRole('textbox', { name: '市区町村' }) as HTMLInputElement).value).toBe('豊島区');
});

test.each([
  [429, /短い時間に続けて/],
  [503, /送信できませんでした/],
])('受付が %d を返したら、理由を伝えて内容を残す', async (status, message) => {
  fetchMock.mockResolvedValue(Response.json({}, { status }));
  const user = setup();
  await fillToReview(user);
  await agree(user);
  await user.click(button('送信する'));
  expect((await screen.findByRole('alert')).textContent).toMatch(message);
  expect(screen.getByText('見本 太郎')).toBeTruthy();
});

test('準備中は、最後まで試せても送信できない', async () => {
  const user = setup({ paused: true });
  await fillToReview(user);
  expect((button('準備中のため送信できません') as HTMLButtonElement).disabled).toBe(true);
});

test('アドレスの kind で用件を選んだ状態になる', async () => {
  history.replaceState(null, '', '/contact/?kind=land');
  setup();
  expect(await screen.findByRole('checkbox', { name: '売りたい' })).toBeTruthy();
});

test('知らない kind は無視する', () => {
  history.replaceState(null, '', '/contact/?kind=constructor');
  setup();
  expect(screen.getByRole('checkbox', { name: '屋根' })).toBeTruthy();
});

test('用件を選び直すと、選択肢が入れ替わる', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: /ご用件/ }));
  await user.click(screen.getByRole('option', { name: '土地の活用' }));
  expect(screen.getByRole('checkbox', { name: '貸したい' })).toBeTruthy();
});
