import { useEffect, useRef, useState } from 'react';
import { lead, paints, renew } from '../data/content';
import type { House, Part } from '../lib/house3d';

type On = Record<Part, boolean>;
const none: On = { roof: false, wall: false, solar: false, garden: false };
const keys = renew.map((r) => r.key as Part);

/** 古い家を、自分の手で直していくトップの場面 */
export default function HouseLive() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), house = useRef<House | null>(null), timers = useRef<number[]>([]), now = useRef<On>(none);
  const [on, setOn] = useState<On>(none), [ready, setReady] = useState(false), [flat, setFlat] = useState(false), [color, setColor] = useState(0), [state, setState] = useState<Partial<Record<Part, 'work' | 'done'>>>({});
  const still = useRef(false);

  const change = (next: On) => { now.current = next; setOn(next); for (const k of keys) house.current?.set(k, next[k], still.current); };
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const press = (k: Part) => {
    stop();
    const next = { ...now.current, [k]: !now.current[k] };
    if (k === 'solar' && next.solar) next.roof = true;
    if (k === 'roof' && !next.roof) next.solar = false;
    change(next);
  };
  const all = keys.every((k) => on[k]);

  useEffect(() => {
    let gone = false;
    const el = root.current!, small = innerWidth <= 760 || innerWidth < innerHeight;
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pad = (): [number, number] => { const c = canvas.current!.getBoundingClientRect(), h = el.querySelector('h1')!.getBoundingClientRect(), d = el.querySelector('.dock')!.getBoundingClientRect(); return [h.bottom - c.top - h.height * (small ? 0.02 : 0.3), c.bottom - d.top + (small ? 44 : 0)]; };
    import('../lib/house3d').then((m) => m.createHouse(canvas.current!, small, pad)).then((h) => {
      if (gone) { h.dispose(); return; }
      house.current = h; setReady(true);
      h.onWork((p, u) => { el.style.setProperty(`--${p}`, u.toFixed(3)); const s = u === 0 ? undefined : u === 1 ? 'done' : 'work'; setState((b) => (b[p] === s ? b : { ...b, [p]: s })); });
      for (const k of keys) h.set(k, now.current[k], still.current);
      // 触らない人には、一度だけ順に工事して見せる
      if (!still.current && !keys.some((k) => now.current[k])) timers.current = keys.map((k, i) => window.setTimeout(() => change({ ...now.current, [k]: true }), 1500 + i * 2700));
    }).catch(() => { if (!gone) setFlat(true); });
    return () => { gone = true; stop(); house.current?.dispose(); house.current = null; };
  }, []);

  const pic = (['roof', 'wall', 'solar', 'garden'] as Part[]).filter((k) => on[k]).map((k) => ({ roof: 'r', wall: 'w', solar: 's', garden: 'g' })[k]).join('') || '0';
  return (
    <section ref={root} className={`stage${ready ? ' ready' : ''}`} style={flat ? ({ '--roof': +on.roof, '--wall': +on.wall, '--solar': +on.solar, '--garden': +on.garden } as React.CSSProperties) : undefined} aria-label="古い家を直していく3Dの模型">
      <div className="sky" aria-hidden="true" />
      <h1><span>住みたい</span><span>未来を</span><span>創る。</span></h1>
      {flat ? <img className="flat" src={`/renew/${pic}.webp`} width={1360} height={1020} alt="" /> : <canvas ref={canvas} role="img" aria-label="2階建ての家の3D。左右になぞると回ります" onPointerDown={stop} />}
      <div className="intro"><p>{lead}</p><a className="btn" href="/contact/">無料で相談する</a></div>
      <div className={`paint${on.wall ? ' show' : ''}`} role="group" aria-label="外壁の色" inert={!on.wall}>
        <p>外壁の色<strong>{paints[color][0]}</strong></p>
        <div>{paints.map(([n, c], i) => <button key={c} type="button" style={{ background: c }} aria-label={n} aria-pressed={i === color} onClick={() => { stop(); setColor(i); house.current?.paint(c); }} />)}</div>
      </div>
      <div className="dock">
        {renew.map((r) => { const k = r.key as Part; return (
          <div key={k} className="job" style={{ '--u': `var(--${k}, 0)` } as React.CSSProperties}>
            <button type="button" aria-pressed={on[k]} onClick={() => press(k)}><strong>{r.name}</strong><span>{!on[k] ? r.todo : flat || state[k] === 'done' ? '完了' : state[k] === 'work' ? '工事中' : k === 'solar' ? '屋根のあとに' : 'まもなく'}</span></button>
            <a href={r.href} tabIndex={on[k] ? 0 : -1}>くわしく<span className="sr">（{r.name}）</span></a>
          </div>); })}
        <button type="button" className="again" onClick={() => { stop(); change(all ? none : { roof: true, wall: true, solar: true, garden: true }); }}>{all ? '工事の前に戻す' : 'まとめて直す'}</button>
      </div>
    </section>
  );
}
