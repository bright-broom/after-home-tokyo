import { useState } from 'react';
import { areas, bills, estimate, type Area, type People } from '../lib/solar';

const yen = (n: number) => `約${(Math.round(n / 1000) * 1000).toLocaleString('ja-JP')}円`;
const kwh = (n: number) => `約${(Math.round(n / 100) * 100).toLocaleString('ja-JP')}kWh`;

export default function Estimate() {
  const [area, setArea] = useState<Area>('東京都'), [people, setPeople] = useState<People>('3人'), [bill, setBill] = useState(String(bills['3人']));
  const [kw, setKw] = useState('4'), [battery, setBattery] = useState('0');
  const r = estimate({ area, bill: bill === '' ? NaN : Number(bill), kw: Number(kw), battery: Number(battery) });
  return (
    <div className="calc est">
      <div className="in">
        <label>お住まい<select value={area} onChange={(e) => setArea(e.target.value as Area)}>{Object.keys(areas).map((a) => <option key={a}>{a}</option>)}</select></label>
        <label>ご家族の人数<select value={people} onChange={(e) => { const p = e.target.value as People; setPeople(p); setBill(String(bills[p])); }}>{Object.keys(bills).map((p) => <option key={p}>{p}</option>)}</select></label>
        <label>1か月の電気代<span><input type="number" inputMode="numeric" min={1} max={200000} value={bill} onChange={(e) => setBill(e.target.value)} />円</span><small>人数を選ぶと平均の金額が入ります。1年の平均に直してください。</small></label>
        <label>太陽光パネルの容量<select value={kw} onChange={(e) => setKw(e.target.value)}>{['3', '4', '5', '6', '8'].map((k) => <option key={k} value={k}>{k}kW</option>)}</select></label>
        <label>蓄電池（実際に使える容量）<select value={battery} onChange={(e) => setBattery(e.target.value)}><option value="0">付けない</option><option value="5">5kWh</option><option value="10">10kWh</option></select></label>
      </div>
      <div className="out" role="status">
        {r ? <>
          <p>1年に減る電気代の目安</p><p className="v">{yen(r.saved)}</p>
          <dl><div><dt>1年の推定発電量</dt><dd>{kwh(r.made)}</dd></div><div><dt>家で使う分</dt><dd>{kwh(r.used)}</dd></div><div><dt>余って売る分</dt><dd>{kwh(r.sold)}</dd></div><div><dt>売電の収入（1〜4年目）</dt><dd>1年に{yen(r.sellFirst)}</dd></div><div><dt>売電の収入（5〜10年目）</dt><dd>1年に{yen(r.sellLater)}</dd></div></dl>
        </> : <p className="v">電気代を入れてください</p>}
        <p className="s">設備の費用は引いていません。南向きで影がない屋根の推定値で、金額を保証するものではありません。</p>
      </div>
    </div>
  );
}
