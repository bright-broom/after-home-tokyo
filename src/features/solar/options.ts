import { sameLabel, type Option } from '@/components/ui/SelectField';
import { areas, bills, type Area, type People } from './calculateSolar';

// 2つの試算（Estimate と SolarSentence）で共通の選択肢

export const areaOptions = sameLabel(Object.keys(areas) as Area[]);
export const peopleOptions = sameLabel(Object.keys(bills) as People[]);
export const capacityOptions: Option<string>[] = ['3', '4', '5', '6', '8'].map((kw) => ({
  value: kw,
  label: `${kw}kW`,
}));
/** none は、蓄電池を付けないときの言い方 */
export const batteryOptions = (none: string): Option<string>[] => [
  { value: '0', label: none },
  { value: '5', label: '5kWh' },
  { value: '10', label: '10kWh' },
];

/** unit の単位で四捨五入して、桁区切りを付ける */
export const round = (value: number, unit: number) => (Math.round(value / unit) * unit).toLocaleString('ja-JP');
