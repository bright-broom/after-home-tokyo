import { useEffect, useRef, useState } from 'react';
import { lead, marks, paints } from '../data/content';

// 写真は 1456×1604。階ごとに切り分けてあり、閉じるときは下の変形で元の位置へ下ろす（a b c d と、移動の画素）
const W = 1456, H = 1604;
const down: Record<string, number[]> = { pv: [0.92353, 0.06527, -0.01038, 0.92428, 65.19, 428.8], roof: [0.94968, 0.02059, -0.01659, 0.96176, 44.72, 359.18], f2: [0.96911, 0.00128, 0.00542, 1.00338, 17.43, 206.47] };
const place = (k: string) => { const m = down[k]; return m && { '--down': `translate(${((m[4] / W) * 100).toFixed(3)}%, ${((m[5] / H) * 100).toFixed(3)}%) matrix(${m.slice(0, 4).join()}, 0, 0)` } as React.CSSProperties; };
const url = (n: string) => `/house/${n}.webp`;

/** 風景の中に建つ、写真の家。分解して中を見る、工事の前と見比べる、外壁の色を変える */
export default function HouseGrand() {
  const root = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]);
  const [open, setOpen] = useState(false), [before, setBefore] = useState(false), [more, setMore] = useState(false), [ready, setReady] = useState(false), [color, setColor] = useState(0);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => { root.current!.closest('.grand')?.classList.toggle('open', open); }, [open]);
  // 分解した絵と工事前の絵は、最初の1枚が出てから読む
  useEffect(() => {
    const el = root.current!, first = el.querySelector<HTMLImageElement>('.new .l-shut img')!;
    first.decode().catch(() => {}).then(() => setMore(true));
    const size = () => {
      const w = el.clientWidth, tall = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)').matches, box = el.querySelector<HTMLElement>('.hp')!, s = box.offsetWidth / W, left = box.getBoundingClientRect().left - el.getBoundingClientRect().left;
      const side = tall ? w / 2 - 14 : Math.min(w / 2 - 205, 610 * s + 190), gap = tall ? 34 : 66, list = [...el.querySelectorAll<HTMLElement>('.marks li')];
      for (const d of [-1, 1]) {
        let last = -1e9;
        marks.map((m, i) => ({ m, i })).filter((q) => q.m.side === d).sort((a, b) => a.m.at[1] - b.m.at[1]).forEach(({ m, i }) => {
          const y = Math.max(box.offsetTop + m.at[1] * s, last + gap), x = w / 2 + d * side; last = y;
          list[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
          list[i].style.setProperty('--len', `${Math.max(0, (left + m.at[0] * s - x) * -d).toFixed(1)}px`);
        });
      }
    };
    const ro = new ResizeObserver(size); ro.observe(el);
    return () => { stop(); ro.disconnect(); };
  }, []);
  useEffect(() => {
    if (!more) return; let gone = false;
    Promise.all([...root.current!.querySelectorAll<HTMLImageElement>('.new img')].map((i) => i.decode().catch(() => {}))).then(() => {
      if (gone) return; setReady(true);
      // 触らない人には、一度だけ分解して見せる
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && scrollY < 80) timers.current = [window.setTimeout(() => scrollY < innerHeight * 0.4 && setOpen(true), 2200), window.setTimeout(() => setOpen(false), 10000)];
    });
    return () => { gone = true; };
  }, [more]);

  const layer = (n: string, k: string, tint?: string) => <div key={n} className={`ly l-${k}`} style={place(k)}><img src={url(n)} width={W} height={H} alt="" />{tint && color > 0 && <i style={{ backgroundColor: paints[color][1], maskImage: `url(${url(tint)})`, WebkitMaskImage: `url(${url(tint)})` }} />}</div>;
  return (
    <div ref={root} className={`gh${ready ? ' ready' : ''}${open ? ' open' : ''}${before ? ' before' : ''}`}>
      <div className="hp" role="img" aria-label={before ? '工事の前の、屋根がさび外壁が傷んだ2階建ての家' : open ? '太陽光パネル、屋根、2階、1階に分けて持ち上げた家。室内と庭も見える' : '太陽光パネルを載せた、白い外壁と木の玄関の2階建ての家'}>
        <div className="set new">{more && [layer('f1', 'f1', 'm-f1'), layer('f2', 'f2', 'm-f2'), layer('roof', 'roof', 'm-roof'), layer('pv', 'pv')]}{layer('shut', 'shut', 'm-shut')}</div>
        {ready && <div className="set old">{[layer('of1', 'f1'), layer('of2', 'f2'), layer('oroof', 'roof'), layer('oshut', 'shut')]}</div>}
      </div>
      <ul className="marks" inert={!open}>{marks.map((m) => <li key={m.name} className={m.side < 0 ? 'l' : 'r'}><a href={m.href}><strong>{m.name}</strong><span>{m.text}</span></a></li>)}</ul>
      <div className="t">
        <h1 className="giant">住みたい未来を創る。</h1><p>{lead}</p>
        <div className="act"><a className="btn inv" href="/contact/">無料で相談する</a><button type="button" className="btn ghost" onClick={() => { stop(); setOpen(true); }}>家を分解して見る</button></div>
      </div>
      <div className="ctl" inert={!open && !before}>
        <button type="button" className="btn inv" onClick={() => { stop(); setOpen(!open); if (open) setBefore(false); }}>{open ? '元に戻す' : '家を分解して見る'}</button>
        <button type="button" className="btn ghost" aria-pressed={before} onClick={() => { stop(); setBefore(!before); }}>{before ? '工事のあとに戻す' : '工事の前を見る'}</button>
        <div className="cols" role="group" aria-label="外壁の色" inert={before}><p>外壁の色</p>{paints.map(([n, c], i) => <button key={c} type="button" style={{ background: c }} aria-label={n} title={n} aria-pressed={i === color} onClick={() => { stop(); setColor(i); }} />)}</div>
      </div>
    </div>
  );
}
