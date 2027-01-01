import { useState } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import { SelectField } from '@/components/ui/SelectField';
import { UiProvider } from '@/components/ui/UiProvider';
import { bills, estimate, maxBill, type Area, type People, type Result } from './calculateSolar';
import { areaOptions, batteryOptions, capacityOptions, peopleOptions, round } from './options';

const yen = (value: number) => `約${round(value, 1000)}円`;
const kwh = (value: number) => `約${round(value, 100)}kWh`;

function Breakdown({ result }: { result: Result }) {
  const rows = [
    ['1年の推定発電量', kwh(result.made)],
    ['家で使う分', kwh(result.used)],
    ['余って売る分', kwh(result.sold)],
    ['売電の収入（1〜4年目）', `1年に${yen(result.sellFirst)}`],
    ['売電の収入（5〜10年目）', `1年に${yen(result.sellLater)}`],
  ];
  return (
    <>
      <p>1年に減る電気代の目安</p>
      <p className="v">{yen(result.saved)}</p>
      <dl>
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** かんたん発電試算 */
export function Estimate() {
  const [area, setArea] = useState<Area>('東京都');
  const [people, setPeople] = useState<People>('3人');
  const [bill, setBill] = useState(String(bills['3人']));
  const [kw, setKw] = useState('4');
  const [battery, setBattery] = useState('0');
  const result = estimate({ area, bill: bill === '' ? NaN : Number(bill), kw: Number(kw), battery: Number(battery) });
  const askBill =
    Number(bill) > maxBill ? `${maxBill.toLocaleString('ja-JP')}円までで入れてください` : '電気代を入れてください';
  const choosePeople = (next: People) => {
    setPeople(next);
    setBill(String(bills[next]));
  };
  return (
    <UiProvider>
      <div className="calc est">
        <div className="in">
          <SelectField label="お住まい" value={area} options={areaOptions} onChange={setArea} />
          <SelectField label="ご家族の人数" value={people} options={peopleOptions} onChange={choosePeople} />
          <NumberInput
            label="1か月の電気代"
            unit="円"
            min={1}
            max={maxBill}
            value={bill}
            onChange={setBill}
            hint="人数を選ぶと平均の金額が入ります。1年の平均に直してください。"
          />
          <SelectField label="太陽光パネルの容量" value={kw} options={capacityOptions} onChange={setKw} />
          <SelectField
            label="蓄電池（実際に使える容量）"
            value={battery}
            options={batteryOptions('付けない')}
            onChange={setBattery}
          />
        </div>
        <div className="out" role="status">
          {result ? <Breakdown result={result} /> : <p className="v">{askBill}</p>}
          <p className="s">
            設備の費用は引いていません。南向きで影がない屋根の推定値で、金額を保証するものではありません。
          </p>
        </div>
      </div>
    </UiProvider>
  );
}
