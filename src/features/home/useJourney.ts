import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersStillness } from '@/lib/screen';
import { gateShape, LENGTH, OPEN_AT, sceneAt, stillAt, type Phase } from './journey';
import { photoSize } from './photoSize';

// 家の写真の中の、2階の窓の四隅（左上、右上、右下、左下）。ここが次の場面の入口になる
const pane = [
  [606, 670],
  [753, 714],
  [753, 827],
  [606, 778],
] as const;
const middle = [680, 747] as const;
// 窓へ近づくときに、家と景色を大きくする割合
const ZOOM = 0.7;
// マウスの車輪の段差をならす時間（ミリ秒）
const SMOOTH = 90;

/** スクロールの位置を、家と太陽光の場面の動きに変える。値は CSS の変数で渡し、React は場面が変わったときだけ描き直す */
export function useJourney(root: RefObject<HTMLDivElement | null>) {
  const [phase, setPhase] = useState<Phase>('shut');
  const [lifted, setLifted] = useState(false);
  const [caption, setCaption] = useState(0);
  const goTo = useRef<(at: number) => void>(() => {});

  useEffect(() => {
    const stage = root.current!.closest<HTMLElement>('.stage');
    if (!stage) return;
    const track = stage.parentElement!;
    const house = stage.querySelector<HTMLElement>('.hp')!;
    const film = stage.querySelector<HTMLElement>('.sunlit')!;
    const still = prefersStillness();
    const unit = () => (track.offsetHeight - stage.offsetHeight) / LENGTH || 1;
    const target = () => Math.min(LENGTH, Math.max(0, -track.getBoundingClientRect().top / unit()));
    let now = target();
    let last = 0;
    let frame = 0;

    const draw = () => {
      const scene = still ? stillAt(now) : sceneAt(now);
      const { clientWidth: width, clientHeight: height } = stage;
      const scale = house.offsetWidth / photoSize.width;
      const left = house.offsetLeft - house.offsetWidth * 0.466;
      const place = ([x, y]: readonly [number, number]) => [left + x * scale, house.offsetTop + y * scale] as const;
      const center = place(middle);
      const zoom = 1 + ZOOM * scene.gate;
      const corners = pane.map((corner) => {
        const [x, y] = place(corner);
        return [center[0] + (x - center[0]) * zoom, center[1] + (y - center[1]) * zoom] as const;
      });
      const values = { ...scene, zoom, ox: `${center[0]}px`, oy: `${center[1]}px` };
      for (const name of ['house', 'gate', 'charge', 'night', 'outage', 'supply', 'light', 'zoom', 'ox', 'oy'] as const)
        stage.style.setProperty(`--${name}`, String(values[name]));
      film.style.clipPath = scene.gate < 1 ? gateShape(corners, width, height, scene.gate) : 'none';
      setPhase(scene.phase);
      setLifted(scene.house > 0);
      setCaption(scene.caption);
    };
    const step = (time: number) => {
      const end = target();
      const passed = last ? Math.min(64, time - last) : 16;
      last = time;
      now = still || Math.abs(end - now) < 0.0008 ? end : now + (end - now) * (1 - Math.exp(-passed / SMOOTH));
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
        behavior: still ? 'auto' : 'smooth',
      });
    const observer = new ResizeObserver(wake);
    observer.observe(stage);
    addEventListener('scroll', wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener('scroll', wake);
    };
  }, [root]);

  return { phase, lifted, caption, open: () => goTo.current(OPEN_AT), close: () => goTo.current(0) };
}
