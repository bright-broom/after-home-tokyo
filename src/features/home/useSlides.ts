import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersStillness } from '@/lib/screen';

/** 1枚を見せておく時間（ミリ秒） */
const DWELL = 5000;
/** 自動で次へ移る時間。ゆったり動かす */
const AUTO = 1500;
/** 人が押したときに移る時間。待たせないよう、自動より短くする */
const MANUAL = 700;
/** 動きを減らす設定の人が、自分で送ったときの時間。急に飛ばず、長くも動かない */
const CALM = 300;
/** 指で払ったとみなす幅（px） */
const SWIPE = 45;

const wrap = (i: number, count: number) => ((i % count) + count) % count;

/**
 * 横に並んだ count 枚を、1枚ずつ中央へ送る。
 * at は止まらずに増減する通し番号。最後の次に最初が続くよう、
 * 枚数を増やさずに、画面の外にある写真を進む側の端へ置き直す（place）
 */
export function useSlides(stage: RefObject<HTMLElement | null>, count: number, playing: boolean) {
  const [view, setView] = useState({ at: 0, low: -1, time: 0 });
  const busyUntil = useRef(0);
  // 人が動かしたら、次に自動で送るまでの時間を数え直す
  const restart = useRef(() => {});

  const move = (step: number, time = MANUAL) => {
    // 動いている途中に置き直すと、見えている写真が消える
    if (!step || performance.now() < busyUntil.current) return;
    const ms = prefersStillness() ? CALM : time;
    busyUntil.current = performance.now() + ms;
    setView(({ at }) => ({ at: at + step, low: step > 0 ? at - 1 : at - count + 2, time: ms }));
    restart.current();
  };
  const latest = useRef(move);
  useEffect(() => {
    latest.current = move;
  });

  useEffect(() => {
    const element = stage.current!;
    if (!playing) return;
    let timer = 0;
    let seen = false;
    let held = false;
    const wait = () => {
      clearTimeout(timer);
      if (seen && !held) timer = window.setTimeout(() => latest.current(1, AUTO), DWELL);
    };
    restart.current = wait;
    const observer = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        wait();
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    const hold = (on: boolean) => () => {
      held = on;
      wait();
    };
    const mouse = (on: boolean) => (event: PointerEvent) => event.pointerType === 'mouse' && hold(on)();
    const listeners = [
      ['pointerenter', mouse(true)],
      ['pointerleave', mouse(false)],
      ['focusin', hold(true)],
      ['focusout', hold(false)],
      ['touchstart', hold(true)],
      ['touchend', hold(false)],
      ['touchcancel', hold(false)],
    ] as [string, EventListener][];
    for (const [type, listener] of listeners) element.addEventListener(type, listener, { passive: true });
    return () => {
      clearTimeout(timer);
      restart.current = () => {};
      observer.disconnect();
      for (const [type, listener] of listeners) element.removeEventListener(type, listener);
    };
  }, [stage, playing]);

  // 指の動きに写真を付いていかせ、離したときに隣へ送るか戻す
  useEffect(() => {
    const element = stage.current!;
    let from: Touch | undefined;
    const shift = (event: TouchEvent) => event.changedTouches[0].clientX - from!.clientX;
    const start = (event: TouchEvent) => {
      from = event.touches.length === 1 && performance.now() >= busyUntil.current ? event.touches[0] : undefined;
    };
    const drag = (event: TouchEvent) => {
      if (!from) return;
      element.dataset.dragging = '';
      element.style.setProperty('--drag', `${shift(event)}px`);
    };
    const end = (event: TouchEvent) => {
      if (!from) return;
      const x = event.type === 'touchend' ? shift(event) : 0;
      from = undefined;
      delete element.dataset.dragging;
      element.style.removeProperty('--drag');
      if (Math.abs(x) > SWIPE) latest.current(x < 0 ? 1 : -1);
    };
    const options = { passive: true };
    element.addEventListener('touchstart', start, options);
    element.addEventListener('touchmove', drag, options);
    element.addEventListener('touchend', end, options);
    element.addEventListener('touchcancel', end, options);
    return () => {
      element.removeEventListener('touchstart', start);
      element.removeEventListener('touchmove', drag);
      element.removeEventListener('touchend', end);
      element.removeEventListener('touchcancel', end);
    };
  }, [stage]);

  const current = wrap(view.at, count);
  return {
    at: view.at,
    time: view.time,
    current,
    /** i 枚目を置く位置 */
    place: (i: number) => view.low + wrap(i - view.low, count),
    move,
    /** 近いほうへ回って、i 枚目を中央に出す */
    show: (i: number) => {
      const ahead = wrap(i - current, count);
      move(ahead > count / 2 ? ahead - count : ahead);
    },
  };
}
