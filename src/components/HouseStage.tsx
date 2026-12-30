import { useEffect, useRef, useState } from 'react';
import { lead, parts } from '../data/content';

const LAST = 25;
const src = (n: number, small: boolean) => `/frames/${small ? 'm/' : ''}s${String(n).padStart(2, '0')}.webp`;

/** スクロールに合わせて家が分解される、トップの場面 */
export default function HouseStage() {
  const root = useRef<HTMLElement>(null), inner = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [far, setFar] = useState(false), [open, setOpen] = useState(false);

  useEffect(() => {
    const el = root.current!, box = inner.current!, cv = canvas.current!, ctx = cv.getContext('2d');
    const small = window.innerWidth * window.devicePixelRatio < 900;
    const frames: (HTMLImageElement | undefined)[] = [];
    let raf = 0, want = 0, drawn = -1, stop = false;
    cv.width = small ? 720 : 1080; cv.height = small ? 900 : 1350;

    // 目的のコマがまだ届いていなければ、届いている中で一番近いコマを出す
    const draw = () => {
      let best = -1;
      for (let i = 0; i <= LAST; i++) if (frames[i] && (best < 0 || Math.abs(i - want) < Math.abs(best - want))) best = i;
      if (best < 0 || best === drawn || !ctx) return;
      ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(frames[best]!, 0, 0, cv.width, cv.height);
      drawn = best; box.classList.add('live');
    };
    const sync = () => {
      raf = 0;
      const t = Math.max(0, Math.min(1, -el.getBoundingClientRect().top / (box.offsetHeight * 1.35)));
      el.style.setProperty('--t', t.toFixed(3)); want = Math.round(t * LAST);
      setFar(t > 0.55); setOpen(t > 0.5); draw();
    };
    const on = () => { raf ||= requestAnimationFrame(sync); };
    // 粗い間隔から先に読み、早い段階でひと通り動くようにする
    const order = [...new Set([0, 25, 12, 6, 18, 3, 9, 15, 21, ...Array.from({ length: LAST + 1 }, (_, i) => i)])];
    const load = async () => {
      const q = [...order];
      await Promise.all(Array.from({ length: 4 }, async () => {
        for (let n = q.shift(); n !== undefined && !stop; n = q.shift()) {
          const im = new Image(); im.src = src(n, small);
          try { await im.decode(); frames[n] = im; draw(); } catch { /* 読めないコマは飛ばす */ }
        }
      }));
    };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); sync(); void load();
    return () => { stop = true; cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);

  const play = () => {
    const el = root.current!, top = scrollY + el.getBoundingClientRect().top;
    scrollTo({ top: top + (open ? 0 : inner.current!.offsetHeight * 1.4), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <section ref={root} className={`stage${far ? ' far' : ''}`} aria-label="分解して見る住宅模型">
      <div ref={inner} className="stage-in">
        <h1><span>住みたい</span><span>未来を</span><span>創る。</span></h1>
        <div className="house">
          <div role="img" aria-label="太陽光パネル、屋根、2階、1階、設備に分かれる2階建て住宅の模型">
            <img className="first" src={src(0, false)} srcSet={`${src(0, true)} 720w, ${src(0, false)} 1080w`} sizes="(max-width: 760px) 104vw, 80vh" width={1080} height={1350} alt="" fetchPriority="high" />
            <canvas ref={canvas} aria-hidden="true" />
          </div>
          <div className="parts">
            {parts.map((p, n) => (
              <div key={p.key} className={`part${p.right ? ' r' : ''}`} style={{ '--px': `${p.x}%`, '--y': `${p.y}%`, '--n': n } as React.CSSProperties}>
                <i aria-hidden="true" /><b aria-hidden="true" /><a href={p.href}><strong>{p.name}</strong><small>{p.note}</small></a>
              </div>
            ))}
          </div>
        </div>
        <div className="intro"><p>{lead}</p><a className="btn" href="/contact/">無料で相談する</a></div>
        <button type="button" className="btn line play" onClick={play}>{open ? '組み立てる' : '家を分解して見る'}</button>
      </div>
    </section>
  );
}
