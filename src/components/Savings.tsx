import { useState } from 'react';

const parts = [['kwh', '1年の推定発電量', 'kWh'], ['use', 'そのうち自分で使う割合', '%'], ['yen', '買っている電気の単価', '円/kWh'], ['cost', '設置にかかる費用', '万円']] as const;
type Key = (typeof parts)[number][0];

/** 見積書の数字を入れて、減る電気代と回収の目安を計算する。売電の収入と維持費は含めない */
export default function Savings({ start }: { start: Record<Key, string> }) {
  const [v, set] = useState(start);
  const n = (k: Key) => { const x = Number(v[k]); return v[k] !== '' && Number.isFinite(x) && x >= 0 ? x : NaN; };
  const saved = (n('kwh') * Math.min(n('use'), 100) / 100) * n('yen'), years = (n('cost') * 10000) / saved;
  return (
    <div className="calc">
      <div className="in">{parts.map(([k, label, unit]) => <label key={k}>{label}<span><input type="number" inputMode="decimal" min={0} max={k === 'use' ? 100 : undefined} step="any" value={v[k]} onChange={(e) => set({ ...v, [k]: e.target.value })} />{unit}</span></label>)}</div>
      <div className="out" role="status">
        <p>1年に減る電気代の目安</p><p className="v">{Number.isFinite(saved) ? `${Math.round(saved).toLocaleString('ja-JP')}円` : '数字を入れてください'}</p>
        <p>費用を回収するまで</p><p className="v">{Number.isFinite(years) && years > 0 ? (years > 99 ? '99年以上' : `約${years.toFixed(1)}年`) : '計算できません'}</p>
        <p className="s">発電量 × 自分で使う割合 × 単価で計算しています。売電の収入、補助金、機器の交換や点検の費用は含みません。はじめに入っている数字は入力例で、実際のお見積もりではありません。</p>
      </div>
    </div>
  );
}
