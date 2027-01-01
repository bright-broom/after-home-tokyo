import { useState } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import { UiProvider } from '@/components/ui/UiProvider';
import { payback, type Quote } from './calculatePayback';

const inputs: { key: keyof Quote; label: string; unit: string; max?: number }[] = [
  { key: 'kwh', label: '1年の推定発電量', unit: 'kWh' },
  { key: 'use', label: 'そのうち自分で使う割合', unit: '%', max: 100 },
  { key: 'yen', label: '買っている電気の単価', unit: '円/kWh' },
  { key: 'cost', label: '設置にかかる費用', unit: '万円' },
];
const showYears = (years: number) => (years > 99 ? '99年以上' : `約${years.toFixed(1)}年`);

/** 見積書の数字を入れて、減る電気代と回収の目安を計算する。売電の収入と維持費は含めない */
export function Savings({ start }: { start: Quote }) {
  const [quote, setQuote] = useState(start);
  const { saved, years } = payback(quote);
  return (
    <UiProvider>
      <div className="calc">
        <div className="in">
          {inputs.map(({ key, label, unit, max }) => (
            <NumberInput
              key={key}
              label={label}
              unit={unit}
              min={0}
              max={max}
              decimal
              value={quote[key]}
              onChange={(value) => setQuote({ ...quote, [key]: value })}
            />
          ))}
        </div>
        <div className="out" role="status">
          <p>1年に減る電気代の目安</p>
          <p className="v">
            {saved === null ? '数字を入れてください' : `${Math.round(saved).toLocaleString('ja-JP')}円`}
          </p>
          <p>費用を回収するまで</p>
          <p className="v">{years === null ? '計算できません' : showYears(years)}</p>
          <p className="s">
            発電量 × 自分で使う割合 ×
            単価で計算しています。売電の収入、補助金、機器の交換や点検の費用は含みません。はじめに入っている数字は入力例で、実際のお見積もりではありません。
          </p>
        </div>
      </div>
    </UiProvider>
  );
}
