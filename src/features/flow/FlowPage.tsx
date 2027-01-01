import { Faq } from '@/components/Faq';
import { Rows } from '@/components/Rows';
import { flow, flowFaq, visitRules } from '@/data/flow';
import { has, info } from '@/data/site';
import type { Pair } from '@/data/types';

const care: Pair[] = [
  [
    '蓄電池の延長保証',
    `メーカー保証に延長保証を組み合わせます。${has('batteryWarranty') ? `保証期間は合計 ${info('batteryWarranty')} です。` : ''}機種ごとの期間と条件は、契約前に書面でお渡しします。`,
  ],
  [
    '会員保証',
    `エコキュートの修理費用を${has('repairLimit') ? `1回 ${info('repairLimit')} まで` : '、定めた上限額まで'}負担します。${has('repairLimit') ? '' : '上限額は準備中です。'}エコキュートやIHの買い替えは会員価格でご案内します。`,
  ],
  ['浄水のフィルター交換', '2年に一度ご案内し、交換後に水質検査を行います。'],
];
const frame = (n: number) => `/frames/m/s${String(n).padStart(2, '0')}.webp`;

export function FlowPage() {
  return (
    <>
      <section className="title">
        <h1 className="giant">
          <span className="nb">工事の流れと</span>
          <span className="nb">保証</span>
        </h1>
        <p>現地調査とお見積もりまでは無料です。</p>
      </section>
      <section className="long">
        <ol>
          {flow.map((step, i) => (
            <li key={step.name}>
              <span className="n">{i + 1}</span>
              <h2 className="big">{step.name}</h2>
              <p>{step.text}</p>
              <img src={frame(step.frame)} alt="" width="720" height="900" loading="lazy" decoding="async" />
            </li>
          ))}
        </ol>
      </section>
      <section className="split ink">
        <h2 className="big">保証と点検</h2>
        <div>
          <Rows rows={care} />
        </div>
      </section>
      <section className="split">
        <h2 className="big">訪問販売について</h2>
        <div>
          <Rows rows={visitRules} />
          <p style={{ marginTop: 24 }}>
            <a className="text" href="/visit/">
              確認の仕方、断り方、解除の方法を見る
            </a>
          </p>
        </div>
      </section>
      <section className="more">
        <h2>会員向けの点検</h2>
        <a className="text" href="/support/">
          点検サポートの内容を見る
        </a>
      </section>
      <Faq items={flowFaq} />
    </>
  );
}
