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
    <section className="grand">
      <PhotoHouse />
    </section>,
  );
const house = (container: HTMLElement) => container.querySelector<HTMLElement>('.stage')!;
const ready = (container: HTMLElement) =>
  vi.waitFor(() => expect(house(container).classList.contains('ready')).toBe(true));
const isAt = (container: HTMLElement, phase: string) =>
  vi.waitFor(() => expect(house(container).classList.contains(phase)).toBe(true));

test('最初は朝と夜明け前の写真だけを読み、そろってから、開いた家と停電の写真を足す', async () => {
  const { container } = show();
  expect([...container.querySelectorAll('img')].map((image) => image.getAttribute('src'))).toEqual([
    expect.stringContaining('house/day.webp'),
    expect.stringContaining('house/night.webp'),
  ]);
  await ready(container);
  expect(container.querySelector('.floor.roof img')).toBeTruthy();
  expect(container.querySelector('.v-out')).toBeTruthy();
});
test('家を開いて外壁の色を変え、閉じる', async () => {
  const user = userEvent.setup();
  const { container } = show();
  await ready(container);
  await user.click(screen.getByRole('button', { name: '家の中を見る' }));
  await isAt(container, 'open');
  expect(screen.getByRole('img', { name: /分けて持ち上げた家/ })).toBeTruthy();
  await user.click(screen.getByRole('radio', { name: '森' }));
  expect(container.querySelector<HTMLElement>('.p-f2')?.style.backgroundColor).toBe('rgb(63, 97, 80)');
  await user.click(screen.getByRole('button', { name: '閉じる' }));
  await isAt(container, 'shut');
});
test('キーボードで開け閉めしても、押す場所を見失わない', async () => {
  const user = userEvent.setup();
  const { container } = show();
  await ready(container);
  const opener = screen.getByRole('button', { name: '家の中を見る' });
  opener.focus();
  await user.keyboard('{Enter}');
  await isAt(container, 'open');
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '閉じる' }));
  await user.keyboard('{Enter}');
  await vi.waitFor(() => expect(document.activeElement).toBe(opener));
});
