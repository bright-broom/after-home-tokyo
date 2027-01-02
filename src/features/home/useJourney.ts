import { useEffect, useRef, useState, type RefObject } from 'react';
import { LENGTH, OPEN_AT, sceneAt, type Phase } from './journey';

// マウスの車輪の段差をならす時間（ミリ秒）
const SMOOTH = 45;

/**
 * スクロールの位置を、家の動きに変える。値は CSS の変数で渡し、React は場面が変わったときだけ描き直す。
 * 動きを減らす設定の人にも、同じように動かす。自分の指に合わせてしか動かず、途中を省くと、絵が急に飛んで故障に見えるため
 */
export function useJourney(root: RefObject<HTMLDivElement | null>) {
  const [phase, setPhase] = useState<Phase>('shut');
  const goTo = useRef<(at: number) => void>(() => {});

  useEffect(() => {
    const stage = root.current!;
    const track = stage.closest<HTMLElement>('.grand');
    if (!track) return;
    const unit = () => (track.offsetHeight - stage.offsetHeight) / LENGTH || 1;
    const target = () => Math.min(LENGTH, Math.max(0, -track.getBoundingClientRect().top / unit()));
    let now = target();
    let last = 0;
    let frame = 0;

    const draw = () => {
      const { phase: current, ...values } = sceneAt(now);
      for (const [name, value] of Object.entries(values)) stage.style.setProperty(`--${name}`, value.toFixed(4));
      setPhase(current);
    };
    const step = (time: number) => {
      const end = target();
      const passed = last ? Math.min(64, time - last) : 16;
      last = time;
      now = Math.abs(end - now) < 0.0006 ? end : now + (end - now) * (1 - Math.exp(-passed / SMOOTH));
      draw();
      frame = now === end ? 0 : requestAnimationFrame(step);
      if (!frame) last = 0;
    };
    const wake = () => {
      frame ||= requestAnimationFrame(step);
    };
    draw();
    goTo.current = (at) =>
      scrollTo({
        top: scrollY + track.getBoundingClientRect().top + at * unit(),
        behavior: 'smooth',
      });
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', wake);
      removeEventListener('resize', wake);
    };
  }, [root]);

  return { phase, open: () => goTo.current(OPEN_AT), close: () => goTo.current(0) };
}
