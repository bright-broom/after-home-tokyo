import { useEffect, useRef, type RefObject } from 'react';
import type { PowerMode } from '@/data/solar';
import { prefersStillness } from '@/lib/screen';
import { createEnergy } from './drawEnergy';

interface State {
  mode: PowerMode;
  lines: boolean;
  playing: boolean;
}

/** 大きな画面でも重くならないよう、canvas の横幅はこの画素数までにする */
const MAX_WIDTH = 1800;

/** canvas に電気の流れを描き続ける。画面の外にある間と、止めている間は描かない */
export function useEnergy(canvas: RefObject<HTMLCanvasElement | null>, state: State) {
  const latest = useRef(state);
  const refresh = useRef(() => {});

  useEffect(() => {
    latest.current = state;
    refresh.current();
  }, [state]);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext('2d');
    if (!context) return;
    const draw = createEnergy(context);
    // 動きを減らす設定でも、流れだけは見せる。向きが分からないと意味がなく、画面全体が動くものでもない。止めるボタンもある
    const calm = prefersStillness();
    let frame = 0;
    let before = 0;
    let seen = false;
    const step = (now: number) => {
      const { mode, lines, playing } = latest.current;
      const seconds = before && playing ? Math.min(now - before, 70) / 1000 : 0;
      draw(mode, seconds, { lines, calm });
      before = now;
      frame = playing && seen ? requestAnimationFrame(step) : 0;
    };
    const start = () => {
      if (frame) return;
      before = 0;
      frame = requestAnimationFrame(step);
    };
    refresh.current = start;

    const size = new ResizeObserver(([{ contentRect }]) => {
      const scale = Math.min(devicePixelRatio, 2, MAX_WIDTH / contentRect.width);
      element.width = Math.round(contentRect.width * scale);
      element.height = Math.round(contentRect.height * scale);
      start();
    });
    size.observe(element);
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    sight.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      refresh.current = () => {};
      size.disconnect();
      sight.disconnect();
    };
  }, [canvas]);
}
