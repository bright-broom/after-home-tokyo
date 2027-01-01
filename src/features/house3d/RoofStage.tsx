import { useEffect, useRef, useState } from 'react';
import { classes } from '@/lib/classes';
import { isTallScreen, prefersStillness } from './screen';
import type { CloseUp, House } from './types';

const closeUps: Record<'tall' | 'wide', CloseUp> = {
  tall: { view: [0.5, 0.44, 0.74, 6.3], at: [0.5, 1], time: 6 },
  wide: { view: [0.5, 0.4, 0.6, 6.5], at: [-3.1, 2.6], time: 6 },
};

/** 屋根に寄って、パネルが1枚ずつ載るところを見せる入口 */
export function RoofStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    let gone = false;
    let timer = 0;
    let house: House | null = null;

    async function start() {
      const small = isTallScreen();
      const { createHouse } = await import('./createHouse');
      const created = await createHouse(canvas.current!, { small, closeUp: closeUps[small ? 'tall' : 'wide'] });
      if (gone) return created.dispose();
      house = created;
      for (const part of ['roof', 'wall', 'garden'] as const) created.set(part, true, true);
      setReady(true);
      if (prefersStillness()) created.set('solar', true, true);
      else timer = window.setTimeout(() => created.set('solar', true), 900);
    }
    start().catch(() => {
      if (!gone) setUnsupported(true);
    });

    return () => {
      gone = true;
      clearTimeout(timer);
      house?.dispose();
    };
  }, []);

  return (
    <section className={classes('roof', ready && 'ready')}>
      <h1>
        太陽光・
        <br />
        蓄電池
      </h1>
      {unsupported ? (
        <img
          className="flat"
          src="/renew/rwsg.webp"
          width={1360}
          height={1020}
          alt="屋根に太陽光パネルを載せた家の模型"
        />
      ) : (
        <canvas
          ref={canvas}
          role="img"
          aria-label="屋根に太陽光パネルが1枚ずつ載っていく3Dの家。左右になぞると回ります"
        />
      )}
    </section>
  );
}
