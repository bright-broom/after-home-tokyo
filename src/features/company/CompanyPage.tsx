import { Photo } from '@/components/Photo';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { flow } from '@/data/flow';
import { kinds } from '@/data/services';
import { company, fullAddress, has, info, site } from '@/data/site';
import type { Pair } from '@/data/types';

const tokyo = has('area') ? `東京都 ${info('area')}、群馬県など関東` : '東京都、群馬県など関東';
const profile: Pair[] = [
  ['会社名', company.name],
  ['代表者', info('representative')],
  ['本社', company.headOffice],
  ['東京の拠点', fullAddress()],
  ...company.branches,
  ['お客様窓口', info('phone')],
  ['本社の電話番号', company.headOfficePhone],
  ['受付時間', site.hours],
  ['設立', info('founded')],
  ['資本金', info('capital')],
  ['事業内容', company.business],
  ['許可・登録', info('licenses')],
  ['対応エリア', `${company.area}、${tokyo}`],
  ['応援している団体', company.supports],
];
const numbers = [
  { value: kinds.length, unit: '種類', text: '承っている工事' },
  { value: flow.length, unit: '段階', text: 'ご相談から定期点検まで' },
  { value: 69, unit: '色', text: '外壁の色の見本' },
  { value: 0, unit: '円', text: '住まいの現地調査とお見積もり' },
];
const promises: Pair[] = [
  ['先に説明する', '工事の内容と金額、できないことを、契約の前にお伝えします。'],
  ['必要な工事だけをすすめる', '点検の結果、使い続けられるものは使い続ける案をお出しします。'],
  ['工事の後も伺う', 'お引き渡しの後も定期的に点検し、不具合のご連絡も承ります。'],
];
const teams: Pair[] = [
  ['営業', '訪問、現地調査、お見積もり、契約のご説明'],
  ['事務', '書類と申請、日程の調整、点検のご案内'],
  ['施工・現場管理', '工程の管理、品質と安全の確認、報告書'],
  ['協力会社', '電気、屋根、外壁、給排水、外構の専門の工事'],
];
/** 決まっていないため、まだ載せていない情報 */
const later = ['施工の件数', '社員数', 'グループ会社', '主要取引先', '主要取引銀行', '認証', '公式SNS', '動画'];

export function CompanyPage() {
  return (
    <>
      <section className="co-h">
        <h1 className="giant">
          住みやすさの、
          <br />
          その先へ。
        </h1>
        <Photo name="t07" alt="朝の光が当たる2階建て住宅の模型" widths={[640, 1000, 1700]} sizes="82vw" eager />
      </section>
      <section className="co">
        <p className="big">アフターホームは、住宅のリフォームとメンテナンスの会社です。</p>
        <div className="g">
          <p>
            在宅で過ごす時間が増え、自然災害や電気代の上昇への備えも必要になりました。家に求められる役割は、以前より増えています。私たちは設備と建物の両方から、お客様の大切な資産である住まいを守るお手伝いをします。
          </p>
          <div>
            <p>
              工事は、終わってからのお付き合いのほうが長くなります。「アフターホームでリフォームをしてよかった」と思っていただけるよう、引き渡し後の点検まで責任を持って対応いたします。
            </p>
            <p>代表者のごあいさつと写真は準備中です。</p>
          </div>
        </div>
      </section>
      <section className="sec" id="philosophy">
        <h2 className="big">大切にしていること</h2>
        <Points items={promises} />
      </section>
      <section className="nums" aria-label="数字で見るアフターホーム">
        {numbers.map(({ value, unit, text }) => (
          <div key={text}>
            <p className="v">
              {value}
              <span>{unit}</span>
            </p>
            <p>{text}</p>
          </div>
        ))}
      </section>
      <section className="split">
        <h2 className="big">会社概要</h2>
        <div>
          <Rows rows={profile} />
        </div>
      </section>
      <section className="split pale" id="organization">
        <h2 className="big">組織</h2>
        <div>
          <Rows rows={teams} />
        </div>
      </section>
      <section className="split">
        <h2 className="big">
          掲載を準備
          <br />
          している情報
        </h2>
        <div>
          <p className="lead">{later.join('、')}。決まったものから、このページに掲載します。</p>
        </div>
      </section>
      <section className="more">
        <h2>会社の取り組みと募集</h2>
        <p>
          <a className="text" href="/sustainability/">
            サステナビリティ
          </a>
          <a className="text" href="/recruit/">
            採用情報
          </a>
          <a className="text" href="/partners/">
            代理店・協力会社の募集
          </a>
        </p>
      </section>
    </>
  );
}
