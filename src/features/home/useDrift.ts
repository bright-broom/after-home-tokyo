import { useEffect, useRef, type RefObject } from 'react';
import { prefersStillness } from '@/lib/screen';

/** 1秒に流れる幅（px）。読みながら目で追える速さにする */
const SPEED = 42;
/** 人が動かしたあと、また流れ始めるまでの時間（ミリ秒） */
const REST = 3000;

/**
 * 横に並んだ列（同じ並びを2回続けたもの）を、右から左へ流し続ける。
 * 普通の横スクロールを少しずつ進めるだけなので、指やトラックパッドでもそのまま動かせる。
 * 触っている間、マウスを載せている間、画面の外にある間は止まる
 */
export function useDrift(row: RefObject<HTMLElement | null>, playing: boolean) {
  const rest = useRef(0);

  useEffect(() => {
    const element = row.current!;
    if (!playing) return;
    let frame = 0;
    let before = 0;
    // scrollLeft は端数を捨てるブラウザがあるので、位置は自分で持つ
    let at = element.scrollLeft;
    let held = false;

    const tick = (now: number) => {
      const passed = Math.min(now - before, 50);
      before = now;
      if (Math.abs(element.scrollLeft - at) > 2) {
        at = element.scrollLeft;
        rest.current = now + REST;
      }
      if (!held && now > rest.current) {
        const half = element.scrollWidth / 2;
        at += (SPEED * passed) / 1000;
        if (at >= half) at -= half;
        element.scrollLeft = at;
      }
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(element);

    const hold = () => (held = true);
    const release = () => {
      held = false;
      rest.current = performance.now() + REST;
    };
    const leave = () => (held = false);
    const over = (event: PointerEvent) => event.pointerType === 'mouse' && hold();
    const listeners = [
      ['pointerenter', over],
      ['pointerleave', leave],
      ['focusin', hold],
      ['focusout', leave],
      ['touchstart', hold],
      ['touchend', release],
      ['touchcancel', release],
    ] as [string, EventListener][];
    for (const [type, listener] of listeners) element.addEventListener(type, listener, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const [type, listener] of listeners) element.removeEventListener(type, listener);
    };
  }, [row, playing]);

  /** 1枚分、前か次へ動かす */
  return (direction: 1 | -1) => {
    const element = row.current!;
    const [first, second] = element.children as HTMLCollectionOf<HTMLElement>;
    const step = second.offsetLeft - first.offsetLeft;
    const half = element.scrollWidth / 2;
    // 端で止まらないよう、同じ絵が見えているもう一方の並びへ、先に移しておく
    if (direction < 0 && element.scrollLeft < step) element.scrollBy({ left: half, behavior: 'instant' });
    if (direction > 0 && element.scrollLeft >= half) element.scrollBy({ left: -half, behavior: 'instant' });
    rest.current = performance.now() + REST;
    element.scrollBy({ left: step * direction, behavior: prefersStillness() ? 'auto' : 'smooth' });
  };
}
