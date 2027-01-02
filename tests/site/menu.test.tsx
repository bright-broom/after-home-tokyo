import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { setupMenu } from '@/components/site/menu';
import { SiteHeader } from '@/components/site/SiteHeader';

test('メニューを開き、Escape で閉じてボタンに戻る', async () => {
  const user = userEvent.setup();
  const { container } = render(<SiteHeader path="/" tone="#fff" overlay={false} />);
  setupMenu(container.querySelector<HTMLElement>('.head')!);
  await user.click(screen.getByRole('button', { name: 'メニュー' }));
  const button = screen.getByRole('button', { name: '閉じる' });
  expect(button.getAttribute('aria-expanded')).toBe('true');
  await user.keyboard('{Escape}');
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(button);
});
test('今いる場所をメニューに示す', () => {
  render(<SiteHeader path="/land/" tone="#fff" overlay={false} />);
  expect(screen.getAllByRole('link', { name: '法人・土地' })[0].getAttribute('aria-current')).toBe('true');
});
test('同じページの中へのリンクを押したら、メニューを閉じる', async () => {
  const user = userEvent.setup();
  const { container } = render(<SiteHeader path="/services/" tone="#fff" overlay={false} />);
  setupMenu(container.querySelector<HTMLElement>('.head')!);
  await user.click(screen.getByRole('button', { name: 'メニュー' }));
  await user.click(screen.getByRole('link', { name: '内装・水まわり' }));
  expect(screen.getByRole('button', { name: 'メニュー' }).getAttribute('aria-expanded')).toBe('false');
});
