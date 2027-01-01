import { useState } from 'react';
import { SelectField } from '@/components/ui/SelectField';
import { UiProvider } from '@/components/ui/UiProvider';
import { bills, estimate, price, type Area, type People } from './calculateSolar';
import { areaOptions, batteryOptions, capacityOptions, peopleOptions, round } from './options';

/** 文の中の下線を選び直すと、金額が変わる */
export function SolarSentence() {
  const [area, setArea] = useState<Area>('東京都');
  const [people, setPeople] = useState<People>('3人');
  const [kw, setKw] = useState('4');
  const [battery, setBattery] = useState('0');
  // 選択肢の値だけを渡すので、計算できない（null になる）ことはない
  const result = estimate({ area, bill: bills[people], kw: Number(kw), battery: Number(battery) })!;
  return (
    <UiProvider>
      <section className="sentence" aria-label="電気代の目安">
        <div className="say">
          <SelectField label="お住まい" labelHidden value={area} options={areaOptions} onChange={setArea} />の
          <SelectField label="家族の人数" labelHidden value={people} options={peopleOptions} onChange={setPeople} />
          暮らし。
          <br />
          太陽光を
          <SelectField label="太陽光の容量" labelHidden value={kw} options={capacityOptions} onChange={setKw} />
          、蓄電池は
          <SelectField
            label="蓄電池"
            labelHidden
            value={battery}
            options={batteryOptions('なし')}
            onChange={setBattery}
          />
          。<br />
          1年の電気代は、およそ
          <output>
            {round(result.saved, 1000)}
            <small>円減</small>
          </output>
        </div>
        <div className="fine">
          <p>
            余った電気は約{round(result.sold, 100)}kWh。売ると、はじめの4年は1年に約{round(result.sellFirst, 1000)}
            円です（{price.sellFirst}
            円/kWh、2026年度に認定を受けた場合）。人数ごとの平均の電気代と、南向きで影のない屋根から計算した推定値で、設備の費用は引いていません。
          </p>
          <a className="btn" href="/solar/estimate/">
            自分の電気代で計算する
          </a>
        </div>
      </section>
    </UiProvider>
  );
}
