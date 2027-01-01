import type { ReactNode } from 'react';
import { ExternalLink } from '@/components/ExternalLink';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { solarCautions, solarMerits, subsidyLinks } from '@/data/solar';
import type { Pair } from '@/data/types';

const contents = [
  ['#how', '仕組み'],
  ['#battery', '蓄電池は必要か'],
  ['#save', 'どのくらい減るか'],
  ['#merit', 'よい点'],
  ['#care', '注意する点'],
  ['#subsidy', '補助金'],
  ['#check', '確認すること'],
];
const batteryNeeds: Pair[] = [
  ['あると役立つ家', '夕方から夜に電気を多く使う、売電の期間が終わる、停電が長引いたときに備えたい、という場合です。'],
  ['なくてもよい家', '昼に在宅していて、発電した電気をその場で使いきれる場合です。後から足すこともできます。'],
  ['費用の考え方', '電気代の節約だけで費用を回収できるとは限りません。停電への備えとしての価値も含めて判断します。'],
];

/** savings は見積書の数字での計算、checklist は契約の前の確認表 */
export function GuidePage({ savings, checklist }: { savings?: ReactNode; checklist?: ReactNode }) {
  return (
    <>
      <section className="title">
        <h1 className="giant">
          <span className="nb">太陽光の</span>
          <span className="nb">検討ガイド</span>
        </h1>
        <p>契約の前に知っておきたいことを、よい点と注意する点の両方からまとめました。</p>
        <nav className="jumpto" aria-label="このページの内容">
          {contents.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </section>
      <section className="split" id="how">
        <h2 className="big">
          太陽光発電の
          <br />
          仕組み
        </h2>
        <div>
          <p className="lead">
            屋根のパネルが光を直流の電気に変え、パワーコンディショナーが家で使える交流に変えます。電気はまず家で使われ、余った分は蓄電池にためるか、電力会社などに売ります。足りない分は、これまでどおり買います。
          </p>
        </div>
      </section>
      <section className="split pale" id="battery">
        <h2 className="big">
          蓄電池は
          <br />
          必要か
        </h2>
        <div>
          <Rows rows={batteryNeeds} />
        </div>
      </section>
      <section className="split" id="save">
        <h2 className="big">
          どのくらい
          <br />
          減るか
        </h2>
        <div>
          <p className="lead" style={{ marginBottom: 28 }}>
            お手元の見積書の数字を入れると、減る電気代と回収までの年数の目安が出ます。見積書がまだない方は、
            <a href="/solar/estimate/">かんたん発電試算</a>をお使いください。
          </p>
          {savings}
        </div>
      </section>
      <section className="sec pale" id="merit">
        <h2 className="big">よい点</h2>
        <Points items={solarMerits} />
      </section>
      <section className="sec ink" id="care">
        <h2 className="big">注意する点</h2>
        <Points items={solarCautions} />
      </section>
      <section className="split" id="subsidy">
        <h2 className="big">補助金</h2>
        <div>
          <p className="lead">
            国、都県、市区町村がそれぞれ行っています。金額と条件は年度ごとに変わり、予算がなくなると終わります。契約の前に申し込みが必要な制度が多いため、契約の日を決める前に確認してください。
          </p>
          <ul className="ext">
            {subsidyLinks.map((link) => (
              <li key={link.href}>
                <ExternalLink href={link.href}>{link.name}</ExternalLink>
                <p>{link.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="sec pale" id="check">
        <h2 className="big">契約の前に確認すること</h2>
        <p className="lead">
          確認できたものに印を付けられます。印はこのページを閉じると消えます。紙に残す場合は印刷してください。
        </p>
        {checklist}
      </section>
      <section className="more">
        <h2>取り扱いメーカーと、設置の進め方</h2>
        <a className="text" href="/solar/">
          太陽光・蓄電池のページへ
        </a>
      </section>
    </>
  );
}
