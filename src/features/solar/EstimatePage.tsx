import type { ReactNode } from 'react';
import { ExternalLink } from '@/components/ExternalLink';
import { Rows } from '@/components/Rows';
import { demoUrl } from '@/data/site';
import type { Pair } from '@/data/types';
import { areas, price } from './calculateSolar';

const number = (value: number) => value.toLocaleString('ja-JP');

/** 計算の前提。発電量、単価、価格は calculateSolar.ts から入る。割合や年度を変えたら、ここの文も直す */
const basis: Pair[] = [
  [
    '発電量',
    `1kWあたりの年間発電量に容量を掛けます。県庁所在地の値を使い、東京都は${number(areas.東京都)}kWh、群馬県は${number(areas.群馬県)}kWhです（環境省、南向きの場合）。`,
  ],
  [
    '使っている電気',
    `電気代を1kWhあたり${price.buy}円で割って求めます（全国家庭電気製品公正取引協議会の目安単価、税込）。電気代の平均は、総務省の家計調査（2025年）です。`,
  ],
  [
    '家で使う分',
    '昼にそのまま使うのは発電の3割で、使っている電気の4割までとします。蓄電池は、容量の年300回分を夜に使うとして足します。合わせて、使っている電気の9割までです。割合は当サイトの仮定で、昼に家にいる時間が長いと増えます。',
  ],
  [
    '売電の価格',
    `2026年度に国の認定を受けた住宅用（10kW未満）の価格です。1〜4年目は1kWhあたり${price.sellFirst}円、5〜10年目は${price.sellLater}円です。11年目からは契約先によって変わります。`,
  ],
  [
    '含めていないもの',
    '設備と工事の費用、補助金、パワーコンディショナーの交換、点検、税金、電気の単価の変化、パネルの経年による低下です。',
  ],
];

export function EstimatePage({ calculator }: { calculator?: ReactNode }) {
  return (
    <>
      <section className="title">
        <h1 className="giant">
          <span className="nb">かんたん</span>
          <span className="nb">発電試算</span>
        </h1>
        <p>お住まい、人数、電気代で、減る電気代の目安が出ます。お名前や連絡先はいりません。</p>
      </section>
      <section className="sec">{calculator}</section>
      <section className="split pale">
        <h2 className="big">計算の前提</h2>
        <div>
          <Rows rows={basis} />
        </div>
      </section>
      <section className="more">
        <h2>もう少しくわしく調べる</h2>
        <p>
          <a className="text" href="/solar/guide/#save">
            見積書の数字で回収の年数を計算する
          </a>
          <a className="text" href="/solar/guide/#care">
            太陽光の注意する点
          </a>
          <ExternalLink className="text" href={demoUrl}>
            影のかかり方を3Dで見る
          </ExternalLink>
        </p>
        <a className="btn" href="/contact/">
          現地調査を相談する
        </a>
      </section>
    </>
  );
}
