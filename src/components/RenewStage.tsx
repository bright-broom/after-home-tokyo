import { useEffect, useRef, useState } from 'react';
import { lead, renew } from '../data/content';

type Key = (typeof renew)[number]['key'];
const order: Key[] = ['g', 'w', 'r', 's'];
// 太陽光は屋根を直してから載せるので、組み合わせは12通り。画像の名前は r・w・s・g の順
const file = (on: Key[]) => (['r', 'w', 's', 'g'] as Key[]).filter((k) => on.includes(k)).join('') || '0';
const src = (f: string, small: boolean) => `/renew/${small ? 'm/' : ''}${f}.webp`;
const set = (f: string) => `${src(f, true)} 800w, ${src(f, false)} 1360w`;
const sizes = '(max-width: 760px) 104vw, 64vw';

/** 古い家を、押したところから直していくトップの場面 */
export default function RenewStage() {
  const [on, setOn] = useState<Key[]>([]), [last, setLast] = useState<Key | null>(null), [shown, setShown] = useState({ now: '0', before: '0' });
  const auto = useRef(true), root = useRef<HTMLElement>(null), turn = useRef(0);

  // 次の絵を読み終えてから切り替える。続けて押されたら、最後の状態だけを出す
  const go = async (next: Key[], key: Key | null) => {
    const f = file(next), id = ++turn.current;
    setOn(next); setLast(key);
    const im = new Image(); im.sizes = sizes; im.srcset = set(f);
    try { await im.decode(); } catch { /* 読めないときも状態は進める */ }
    if (id === turn.current) setShown((s) => (s.now === f ? s : { now: f, before: s.now }));
  };
  const press = (k: Key) => {
    auto.current = false;
    let next = on.includes(k) ? on.filter((x) => x !== k) : [...on, k];
    if (k === 's' && next.includes('s') && !next.includes('r')) next = [...next, 'r'];
    if (k === 'r' && !next.includes('r')) next = next.filter((x) => x !== 's');
    void go(next, next.includes(k) ? k : null);
  };

  // 触らない人には、見えている間だけ1か所ずつ直して見せる。1回で終わる
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let n = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(root.current!);
    const t = setInterval(() => {
      if (!auto.current || n >= order.length) { clearInterval(t); return; }
      if (visible && !document.hidden) { n++; void go(order.slice(0, n), order[n - 1]); }
    }, 2600);
    return () => { clearInterval(t); io.disconnect(); };
  }, []);

  const item = renew.find((r) => r.key === last), all = on.length === renew.length;
  return (
    <section ref={root} className="stage" aria-label="古い家を直していく模型">
      <h1><span>住みたい</span><span>未来を</span><span>創る。</span></h1>
      <div className="house">
        <img src={src(shown.before, false)} srcSet={set(shown.before)} sizes={sizes} width={1360} height={1020} alt="" />
        <img key={shown.now} className="top" src={src(shown.now, false)} srcSet={set(shown.now)} sizes={sizes} width={1360} height={1020} fetchPriority="high" alt={on.length ? `${renew.filter((r) => on.includes(r.key)).map((r) => r.name).join('、')}を直した家の模型` : '屋根がさび、外壁にひびが入り、庭に草が伸びた古い家の模型'} />
        {renew.map((r) => <button key={r.key} type="button" tabIndex={-1} aria-hidden="true" className={`pin${on.includes(r.key) ? ' on' : ''}`} style={{ left: `${r.x}%`, top: `${r.y}%` }} onClick={() => press(r.key)} />)}
      </div>
      <div className="intro"><p>{lead}</p><a className="btn" href="/contact/">無料で相談する</a></div>
      <div className="fix">
        <p className="lab">直したいところを押してください</p>
        <div className="keys">{renew.map((r) => <button key={r.key} type="button" aria-pressed={on.includes(r.key)} onClick={() => press(r.key)}>{r.name}</button>)}</div>
        <p className="say">{item ? <>{item.work}<a href={item.href}>くわしく見る<span className="sr">（{item.name}）</span></a></> : '築年数のたった家です。'}</p>
        <button type="button" className="again" onClick={() => { auto.current = false; void go(all ? [] : renew.map((r) => r.key), null); }}>{all ? '古い家に戻す' : '全部直す'}</button>
      </div>
    </section>
  );
}
