import { useState } from 'react';
import { dayAt, jumps } from '../lib/day';

export interface Pic { src: string; srcSet: string }
type Name = 'noon' | 'morning' | 'evening' | 'night';
const order: Name[] = ['noon', 'morning', 'evening', 'night'];

export default function DayHouse({ pics }: { pics: Record<Name, Pic> }) {
  const [{ t, out }, set] = useState({ t: 12, out: false });
  const d = dayAt(t, out);
  return (
    <section className="day" aria-label="太陽光と蓄電池のある一日" style={{ background: d.bg, color: d.ink, '--dink': d.ink, '--dbg': d.bg } as React.CSSProperties}>
      <div className="l">
        <div><h2 className="label">太陽光と蓄電池のある一日</h2><p className="clock">{d.clock}</p><p className="say" aria-live="polite">{d.say}</p></div>
        <div>
          <ul>{d.flows.map(([n, on]) => <li key={n} className={on ? 'on' : ''}>{n}{!on && <span className="sr">ではない</span>}</li>)}</ul>
          <label>時刻を動かす<input type="range" min={6} max={24} step={0.25} value={t} aria-valuetext={d.clock} onChange={(e) => set({ t: Number(e.target.value), out })} /></label>
          <div className="jump">{jumps.map(([n, v, o]) => <button key={n} type="button" aria-pressed={o ? out : !out && t === v} onClick={() => set({ t: v, out: o })}>{n}</button>)}</div>
          <p className="note">電気の動きは一例です。天候、使用量、機種によって変わります。</p>
        </div>
      </div>
      <div className="r"><div className="pics">
        {order.map((k) => <img key={k} src={pics[k].src} srcSet={pics[k].srcSet} sizes="(max-width: 760px) 128vw, 70vw" width={1700} height={1160} loading="lazy" decoding="async" style={{ opacity: d.layers[k] }}
          alt={k === 'noon' ? '太陽光パネルを載せた2階建て住宅の模型。時刻に合わせて日差しと影、部屋の明かりが変わる' : ''} />)}
      </div></div>
    </section>
  );
}
