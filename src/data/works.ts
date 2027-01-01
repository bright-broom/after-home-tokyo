// 施工例
import type { Pair } from './types';

export const workKinds = [
  ['all', 'すべて'],
  ['solar', '太陽光・蓄電池'],
  ['heat', 'エコキュート・IH'],
  ['water', '浄水'],
  ['wall', '外壁・屋根'],
  ['yard', '外構'],
  ['business', '法人・産業用'],
] as const;
export type WorkFilter = (typeof workKinds)[number][0];

export interface Work {
  kind: Exclude<WorkFilter, 'all'>;
  /** src/assets/ の写真の名前 */
  image: string;
  sample: boolean;
  alt: string;
  name: string;
  text: string;
  facts: Pair[];
}

/** 施工例。sample: true は生成画像で「イメージ写真」と表示する。本物の事例に替えたら false にし、facts に地域や工期を入れる */
export const works: Work[] = [
  {
    kind: 'solar',
    image: 'i-wsolar',
    sample: true,
    alt: '屋根に太陽光パネル、外壁の横に蓄電池がある白い住宅',
    name: '太陽光・蓄電池の設置',
    text: '屋根に太陽光パネル、屋外に蓄電池を設置する工事です。',
    facts: [],
  },
  {
    kind: 'water',
    image: 'i-wwater',
    sample: true,
    alt: '外壁の横に設置した全館用の浄水装置',
    name: 'オール浄水装置の設置',
    text: '給水の元に浄水装置を設置する工事です。',
    facts: [['設備', 'Living Plus']],
  },
  {
    kind: 'yard',
    image: 'i-wyard',
    sample: true,
    alt: '砂利を敷いて整地した駐車スペース',
    name: 'ガレージの砂利敷き整地',
    text: 'ガレージの地面を整え、砂利を敷く工事です。',
    facts: [],
  },
];
