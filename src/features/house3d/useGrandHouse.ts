import { useEffect, useRef, useState, type RefObject } from 'react';
import { marks, paints } from '@/data/home';
import { layoutLabels, placeHouse } from './grandLayout';
import { isTallScreen, prefersStillness } from './screen';
import type { House, Part } from './types';

const parts: Part[] = ['roof', 'wall', 'solar', 'garden'];

const clearTimers = (timers: RefObject<number[]>) => {
  timers.current.forEach(clearTimeout);
  timers.current = [];
};

/** トップの3Dの家の状態と操作。触られたら、自動で分解して見せる動きを止める */
export function useGrandHouse() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const house = useRef<House | null>(null);
  const timers = useRef<number[]>([]);
  const [open, setOpen] = useState(false);
  const [before, setBefore] = useState(false);
  const [color, setColor] = useState(0);
  const [ready, setReady] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  const stopDemo = () => clearTimers(timers);

  useEffect(() => {
    root.current!.closest('.grand')?.classList.toggle('open', open);
  }, [open]);
  useEffect(() => {
    let gone = false;
    const element = root.current!;
    const split = (on: boolean) => {
      setOpen(on);
      house.current?.open(on, false);
    };

    async function start() {
      const tall = isTallScreen();
      const { createHouse } = await import('./createHouse');
      const created = await createHouse(canvas.current!, {
        small: tall,
        grand: {
          yaw: 0.61,
          tilt: tall ? 0.42 : 0.38,
          place: () => placeHouse(element, tall),
          marks: marks.map(({ at, up }) => ({ at: [...at], up })),
        },
      });
      if (gone) return created.dispose();
      house.current = created;
      const labels = [...element.querySelectorAll<HTMLElement>('.marks li')];
      created.onFrame((points) => layoutLabels(element, labels, points, tall));
      for (const part of parts) created.set(part, true, true);
      setReady(true);
      // 触らない人には、一度だけ分解して見せる
      if (!prefersStillness() && scrollY < 80)
        timers.current = [
          window.setTimeout(() => {
            if (scrollY < innerHeight * 0.4) split(true);
          }, 2600),
          window.setTimeout(() => split(false), 10500),
        ];
    }
    start().catch(() => {
      if (!gone) setUnsupported(true);
    });

    return () => {
      gone = true;
      clearTimers(timers);
      house.current?.dispose();
      house.current = null;
    };
  }, []);

  return {
    root,
    canvas,
    open,
    before,
    color,
    ready,
    unsupported,
    stopDemo,
    /** 階ごとに持ち上げて中を見せる */
    split(on: boolean) {
      stopDemo();
      setOpen(on);
      house.current?.open(on, prefersStillness());
    },
    /** 工事の前の姿と切り替える */
    showBefore(on: boolean) {
      stopDemo();
      setBefore(on);
      for (const part of parts) house.current?.set(part, !on, prefersStillness());
    },
    paint(index: number) {
      stopDemo();
      setColor(index);
      house.current?.paint(paints[index][1]);
    },
  };
}
