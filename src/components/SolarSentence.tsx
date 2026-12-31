import { useState } from 'react';
import { areas, bills, estimate, price, type Area, type People } from '../lib/solar';

const near = (n: number, u: number) => (Math.round(n / u) * u).toLocaleString('ja-JP');

/** 文の中の下線を選び直すと、金額が変わる */
export default function SolarSentence() {
  const [area, setArea] = useState<Area>('東京都'), [people, setPeople] = useState<People>('3人'), [kw, setKw] = useState(4), [battery, setBattery] = useState(0);
  const r = estimate({ area, bill: bills[people], kw, battery })!;
  return (
    <section className="sentence" aria-label="電気代の目安">
      <div className="say">
        <label><span className="sr">お住まい</span><select value={area} onChange={(e) => setArea(e.target.value as Area)}>{Object.keys(areas).map((a) => <option key={a}>{a}</option>)}</select></label>の
        <label><span className="sr">家族の人数</span><select value={people} onChange={(e) => setPeople(e.target.value as People)}>{Object.keys(bills).map((p) => <option key={p}>{p}</option>)}</select></label>暮らし。<br />
        太陽光を<label><span className="sr">太陽光の容量</span><select value={kw} onChange={(e) => setKw(Number(e.target.value))}>{[3, 4, 5, 6, 8].map((k) => <option key={k} value={k}>{k}kW</option>)}</select></label>、蓄電池は
        <label><span className="sr">蓄電池</span><select value={battery} onChange={(e) => setBattery(Number(e.target.value))}><option value={0}>なし</option><option value={5}>5kWh</option><option value={10}>10kWh</option></select></label>。<br />
        1年の電気代は、およそ
        <output>{near(r.saved, 1000)}<small>円減</small></output>
      </div>
      <div className="fine"><p>余った電気は約{near(r.sold, 100)}kWh。売ると、はじめの4年は1年に約{near(r.sellFirst, 1000)}円です（{price.sellFirst}円/kWh、2026年度に認定を受けた場合）。人数ごとの平均の電気代と、南向きで影のない屋根から計算した推定値で、設備の費用は引いていません。</p><a className="btn" href="/solar/estimate/">自分の電気代で計算する</a></div>
    </section>
  );
}
