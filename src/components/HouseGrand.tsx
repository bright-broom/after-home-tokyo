import { useEffect, useRef, useState } from 'react';
import { lead, marks, paints } from '../data/content';
import type { House, Part } from '../lib/house3d';

const parts: Part[] = ['roof', 'wall', 'solar', 'garden'];

/** 風景の中に建つ完成した家。分解して中を見る、工事の前と見比べる、外壁の色を変える */
export default function HouseGrand() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), house = useRef<House | null>(null), timers = useRef<number[]>([]);
  const [open, setOpen] = useState(false), [before, setBefore] = useState(false), [ready, setReady] = useState(false), [flat, setFlat] = useState(false), [color, setColor] = useState(0);
  const still = useRef(false);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const split = (on: boolean) => { setOpen(on); house.current?.open(on, still.current); };

  useEffect(() => { root.current!.closest('.grand')?.classList.toggle('open', open); }, [open]);
  useEffect(() => {
    let gone = false;
    const el = root.current!, tall = innerWidth <= 760 || innerWidth < innerHeight;
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 家は、風景の芝の広場に置く。高さは、分解しても上が切れないように決める
    const place = (): [number, number, number] => {
      const w = el.clientWidth, h = el.clientHeight;
      if (tall) { const y = (h - 112) * 0.8; return [w * 0.5, y, Math.min(w / 16.8, (y - 96) / 14.6)]; }
      const y = h * 0.775; return [w * 0.5, y, Math.min((y - 92) / 14.9, w / 21)];
    };
    const labels = [...el.querySelectorAll<HTMLElement>('.marks li')];
    import('../lib/house3d').then((m) => m.createHouse(canvas.current!, tall, () => [0, 0], undefined, { yaw: 0.61, tilt: tall ? 0.42 : 0.38, place, marks: marks.map((x) => ({ at: [...x.at] as [number, number, number], up: x.up })) })).then((h) => {
      if (gone) { h.dispose(); return; }
      house.current = h;
      h.onFrame((at) => {
        const w = el.clientWidth, [x0, , unit] = place(), side = tall ? w / 2 - 14 : Math.min(w / 2 - 205, unit * 8.2 + 200), gap = tall ? 34 : 66;
        for (const s of [-1, 1]) {
          let last = -1e9;
          marks.map((m, i) => ({ m, i })).filter((q) => q.m.side === s).sort((a, b) => at[a.i][1] - at[b.i][1]).forEach(({ i }) => {
            const y = Math.max(at[i][1], last + gap), l = labels[i]; last = y;
            l.style.transform = `translate(${(x0 + s * side).toFixed(1)}px, ${y.toFixed(1)}px)`;
            l.style.setProperty('--len', `${Math.max(0, (at[i][0] - (x0 + s * side)) * -s).toFixed(1)}px`);
          });
        }
      });
      for (const k of parts) h.set(k, true, true);
      setReady(true);
      // 触らない人には、一度だけ分解して見せる
      if (!still.current && scrollY < 80) timers.current = [window.setTimeout(() => scrollY < innerHeight * 0.4 && split(true), 2600), window.setTimeout(() => split(false), 10500)];
    }).catch(() => { if (!gone) setFlat(true); });
    return () => { gone = true; stop(); house.current?.dispose(); house.current = null; };
  }, []);

  return (
    <div ref={root} className={`gh${ready ? ' ready' : ''}${open ? ' open' : ''}${before ? ' before' : ''}${flat ? ' isflat' : ''}`}>
      {flat ? <img className="flat" src={open ? '/house-open.webp' : '/house.webp'} width={1600} height={1200} alt="" /> : <canvas ref={canvas} role="img" aria-label="芝の広場に建つ2階建ての家の3D。左右になぞると回ります" onPointerDown={stop} />}
      <ul className="marks" inert={!open}>{marks.map((m) => <li key={m.name} className={m.side < 0 ? 'l' : 'r'}><a href={m.href}><strong>{m.name}</strong><span>{m.text}</span></a></li>)}</ul>
      <div className="t">
        <h1 className="giant">住みたい未来を創る。</h1><p>{lead}</p>
        <div className="act"><a className="btn inv" href="/contact/">無料で相談する</a><button type="button" className="btn ghost" onClick={() => { stop(); split(true); }}>家を分解して見る</button></div>
      </div>
      <div className="ctl" inert={!open && !before}>
        <button type="button" className="btn inv" onClick={() => { stop(); split(!open); }}>{open ? '元に戻す' : '家を分解して見る'}</button>
        {!flat && <button type="button" className="btn ghost" aria-pressed={before} onClick={() => { stop(); const b = !before; setBefore(b); for (const k of parts) house.current?.set(k, !b, still.current); }}>{before ? '工事のあとに戻す' : '工事の前を見る'}</button>}
        {!flat && <div className="cols" role="group" aria-label="外壁の色" inert={before}><p>外壁の色</p>{paints.map(([n, c], i) => <button key={c} type="button" style={{ background: c }} aria-label={n} title={n} aria-pressed={i === color} onClick={() => { stop(); setColor(i); house.current?.paint(c); }} />)}</div>}
      </div>
    </div>
  );
}
