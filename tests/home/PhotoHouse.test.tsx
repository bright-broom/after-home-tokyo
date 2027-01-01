import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { PhotoHouse } from '@/features/home/PhotoHouse';

beforeEach(() => {
  HTMLImageElement.prototype.decode = () => Promise.resolve();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
});

test('最初は閉じた家の1枚だけを出し、読み終えてから分解と工事前の写真を足す', async () => {
  const { container } = render(<PhotoHouse />);
  expect([...container.querySelectorAll('img')].map((image) => image.getAttribute('src'))).toEqual([
    '/house/shut.webp',
  ]);
  await vi.waitFor(() => expect(container.querySelector('.gh.ready .set.old')).toBeTruthy());
});
test('分解し、外壁の色と工事の前を切り替え、閉じると工事のあとに戻る', async () => {
  const user = userEvent.setup();
  const { container } = render(<PhotoHouse />);
  await vi.waitFor(() => expect(container.querySelector('.gh.ready')).toBeTruthy());
  await user.click(screen.getAllByRole('button', { name: '家を分解して見る' })[0]);
  expect(container.querySelector('.gh.open')).toBeTruthy();
  expect(screen.getByRole('img', { name: /分けて持ち上げた家/ })).toBeTruthy();
  await user.click(screen.getByRole('radio', { name: '森' }));
  expect(container.querySelector<HTMLElement>('.l-f2 i')?.style.backgroundColor).toBe('rgb(63, 97, 80)');
  await user.click(screen.getByRole('button', { name: '工事の前を見る' }));
  expect(container.querySelector('.gh.before')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: '元に戻す' }));
  expect(container.querySelector('.gh')?.className).toBe('gh ready');
});
