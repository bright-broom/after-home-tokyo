import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { SceneVideo } from '@/features/solar/SceneVideo';

let show: (visible: boolean) => void;
const play = vi.fn(() => Promise.resolve());
const pause = vi.fn();

const setup = (still: boolean) => {
  vi.stubGlobal('matchMedia', () => ({ matches: still, addEventListener() {}, removeEventListener() {} }));
  return render(<SceneVideo name="sunny" label="晴れの日の家" />);
};

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(HTMLMediaElement.prototype, { play, pause });
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        show = (isIntersecting) => act(() => callback([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    },
  );
});

test('画面に入ると動き、止めるボタンで止まる', async () => {
  setup(false);
  expect(play).not.toHaveBeenCalled();
  show(true);
  expect(play).toHaveBeenCalledOnce();
  await userEvent.setup().click(screen.getByRole('button', { name: '動画を止める' }));
  expect(pause).toHaveBeenCalled();
  expect(screen.getByRole('button', { name: '動画を見る' })).toBeTruthy();
});
test('動きを減らす設定の人には、押すまで動かさない', async () => {
  setup(true);
  show(true);
  expect(play).not.toHaveBeenCalled();
  await userEvent.setup().click(screen.getByRole('button', { name: '動画を見る' }));
  expect(play).toHaveBeenCalledOnce();
});

test('読み込み中に画面の外へ出ても、戻ればまた動く', async () => {
  // 再生が始まる前に止めると、ブラウザは AbortError で断る
  let abort: () => void = () => {};
  play.mockImplementationOnce(
    () => new Promise((_, reject) => (abort = () => reject(new DOMException('', 'AbortError')))),
  );
  setup(false);
  show(true);
  show(false);
  await act(async () => abort());
  show(true);
  expect(play).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('button', { name: '動画を止める' })).toBeTruthy();
});
test('自動再生を断られたら、見るボタンを出す', async () => {
  play.mockImplementationOnce(() => Promise.reject(new DOMException('', 'NotAllowedError')));
  setup(false);
  show(true);
  expect(await screen.findByRole('button', { name: '動画を見る' })).toBeTruthy();
});
