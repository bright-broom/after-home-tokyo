import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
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
  // jsdom は大きさを持たないので、スクロールの量だけを伝える。1 が画面の高さ1つ分
  let top = 0;
  vi.stubGlobal('scrollTo', (to: { top: number }) => {
    top -= to.top;
    dispatchEvent(new Event('scroll'));
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ top }) as DOMRect);
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
});

afterEach(() => vi.restoreAllMocks());

const show = () =>
  render(
    <section>
      <div className="stage">
        <PhotoHouse />
      </div>
    </section>,
  );
const opened = (container: HTMLElement) => vi.waitFor(() => expect(container.querySelector('.gh.open')).toBeTruthy());

test('最初は閉じた家の1枚だけを出し、読み終えてから分解した写真を足す。工事前の写真は見そうな人にだけ読む', async () => {
  const { container } = show();
  expect([...container.querySelectorAll('img')].map((image) => image.getAttribute('src'))).toEqual([
    '/house/shut.webp',
  ]);
  await vi.waitFor(() => expect(container.querySelector('.gh.ready')).toBeTruthy());
  expect(container.querySelector('.set.old')).toBeNull();
  await userEvent.setup().click(screen.getAllByRole('button', { name: '家を分解して見る' })[0]);
  expect(container.querySelector('.set.old')).toBeTruthy();
});
test('工事前の写真を読んでいる間は、今の家を見せておく', async () => {
  const user = userEvent.setup();
  let finish: () => void = () => {};
  const { container } = show();
  await vi.waitFor(() => expect(container.querySelector('.gh.ready')).toBeTruthy());
  HTMLImageElement.prototype.decode = () => new Promise((resolve) => (finish = resolve));
  await user.click(screen.getAllByRole('button', { name: '家を分解して見る' })[0]);
  HTMLImageElement.prototype.decode = () => Promise.resolve();
  await opened(container);
  await user.click(screen.getByRole('button', { name: '工事の前を見る' }));
  expect(container.querySelector('.gh.before')).toBeNull();
  expect(finish).toBeTypeOf('function');
});
test('分解し、外壁の色と工事の前を切り替え、閉じると工事のあとに戻る', async () => {
  const user = userEvent.setup();
  const { container } = show();
  await vi.waitFor(() => expect(container.querySelector('.gh.ready')).toBeTruthy());
  await user.click(screen.getAllByRole('button', { name: '家を分解して見る' })[0]);
  await opened(container);
  expect(screen.getByRole('img', { name: /分けて持ち上げた家/ })).toBeTruthy();
  await user.click(screen.getByRole('radio', { name: '森' }));
  expect(container.querySelector<HTMLElement>('.l-f2 i')?.style.backgroundColor).toBe('rgb(63, 97, 80)');
  await user.click(screen.getByRole('button', { name: '工事の前を見る' }));
  expect(container.querySelector('.gh.before')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: '元に戻す' }));
  await vi.waitFor(() => expect(container.querySelector('.gh')?.className).toBe('gh shut ready'));
});
test('キーボードで分解しても、押す場所を見失わない', async () => {
  const user = userEvent.setup();
  const { container } = show();
  await vi.waitFor(() => expect(container.querySelector('.gh.ready')).toBeTruthy());
  const opener = container.querySelector<HTMLElement>('.act button')!;
  opener.focus();
  await user.keyboard('{Enter}');
  await opened(container);
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '元に戻す' }));
  await user.keyboard('{Enter}');
  await vi.waitFor(() => expect(document.activeElement).toBe(opener));
});
