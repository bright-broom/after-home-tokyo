import { useState } from 'react';
import { troubles } from '../data/content';

export default function TroubleFinder() {
  const [i, set] = useState(0), a = troubles[i];
  return (
    <section className="ask">
      <h2 className="label"><label htmlFor="ask">お困りのことを選んでください</label></h2>
      <div className="sel">
        <select id="ask" value={i} onChange={(e) => set(Number(e.target.value))}>{troubles.map((t, n) => <option key={t.q} value={n}>{t.q}</option>)}</select>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="1.2"><path d="M4 8l8 8 8-8" /></svg>
      </div>
      <div className="ans" aria-live="polite"><p><strong style={{ fontWeight: 600 }}>{a.name}</strong><br />{a.text}</p><a className="btn inv" href={a.href}>この工事を見る</a></div>
    </section>
  );
}
