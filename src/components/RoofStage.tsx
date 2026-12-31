import { useEffect, useRef, useState } from 'react';
import type { House } from '../lib/house3d';

/** 屋根に寄って、パネルが1枚ずつ載るところを見せる入口 */
export default function RoofStage() {
  const canvas = useRef<HTMLCanvasElement>(null), [ready, setReady] = useState(false), [flat, setFlat] = useState(false);
  useEffect(() => {
    let gone = false, house: House | null = null, t = 0;
    const tall = innerWidth <= 760 || innerWidth < innerHeight, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../lib/house3d').then((m) => m.createHouse(canvas.current!, tall, () => [0, 0], tall ? { view: [0.5, 0.44, 0.74, 6.3], at: [0.5, 1], time: 6 } : { view: [0.5, 0.4, 0.6, 6.5], at: [-3.1, 2.6], time: 6 })).then((h) => {
      if (gone) { h.dispose(); return; }
      house = h; for (const p of ['roof', 'wall', 'garden'] as const) h.set(p, true, true);
      setReady(true);
      if (still) h.set('solar', true, true); else t = window.setTimeout(() => h.set('solar', true), 900);
    }).catch(() => { if (!gone) setFlat(true); });
    return () => { gone = true; clearTimeout(t); house?.dispose(); };
  }, []);
  return (
    <section className={`roof${ready ? ' ready' : ''}`}>
      <h1>太陽光・<br />蓄電池</h1>
      {flat ? <img className="flat" src="/renew/rwsg.webp" width={1360} height={1020} alt="屋根に太陽光パネルを載せた家の模型" /> : <canvas ref={canvas} role="img" aria-label="屋根に太陽光パネルが1枚ずつ載っていく3Dの家。左右になぞると回ります" />}
    </section>
  );
}
