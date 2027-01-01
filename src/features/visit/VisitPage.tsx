import type { ReactNode } from 'react';
import { ExternalLink } from '@/components/ExternalLink';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { Tel } from '@/components/Tel';
import { visitRules } from '@/data/flow';
import { has, site } from '@/data/site';
import { askThem, cooling, refuse, warnings } from '@/data/visit';

/** coolingOff は、クーリング・オフの期限の計算 */
export function VisitPage({ coolingOff }: { coolingOff?: ReactNode }) {
  return (
    <>
      <section className="title">
        <h1 className="giant">
          <span className="nb">訪問を</span>
          <span className="nb">受けた方へ</span>
        </h1>
        <p>{site.name}を名乗る訪問でも、ほかの会社の訪問でもお使いいただけます。その場で決める必要はありません。</p>
        <nav className="jumpto" aria-label="このページの内容">
          <a href="#ask">確認すること</a>
          <a href="#refuse">断り方</a>
          <a href="#cooling">契約を解除する</a>
          <a href="#consult">相談窓口</a>
        </nav>
      </section>
      <section className="split" id="real">
        <h2 className="big">
          当社の訪問か
          <br />
          確かめる
        </h2>
        <div>
          <p className="lead">
            {has('phone')
              ? '担当者の名前を控え、下の番号にお電話ください。訪問の予定があるかをお答えします。'
              : '確認用の電話番号は準備中です。番号を掲載するまでは、その場で契約せず、書類を預かってご家族などにご相談ください。'}
          </p>
          <Tel />
          <h3 className="mid" style={{ margin: '36px 0 12px' }}>
            当社の約束
          </h3>
          <Rows rows={visitRules} />
        </div>
      </section>
      <section className="sec pale" id="ask">
        <h2 className="big">その場で確認すること</h2>
        <Points items={askThem} />
      </section>
      <section className="split" id="refuse">
        <h2 className="big">断り方</h2>
        <div>
          <Rows rows={refuse} />
        </div>
      </section>
      <section className="split ink">
        <h2 className="big">
          こう言われたら
          <br />
          一度止まる
        </h2>
        <div>
          <Rows rows={warnings} />
        </div>
      </section>
      <section className="split pale" id="cooling">
        <h2 className="big">
          契約を
          <br />
          解除する
        </h2>
        <div>
          <p className="lead" style={{ marginBottom: 28 }}>
            訪問販売の契約は、期間内なら理由を問わず解除できます（クーリング・オフ）。
          </p>
          {coolingOff}
          <div style={{ marginTop: 40 }}>
            <Rows rows={cooling} />
          </div>
        </div>
      </section>
      <section className="split" id="consult">
        <h2 className="big">相談窓口</h2>
        <div>
          <ul className="ext">
            <li>
              <a href="tel:188">消費者ホットライン 188</a>
              <p>お近くの消費生活センターにつながります。契約の前でも後でも相談できます。</p>
            </li>
            <li>
              <a href="tel:%239110">警察相談専用電話 #9110</a>
              <p>急ぎではない相談の窓口です。居座られているなど、危険を感じるときは110番に電話してください。</p>
            </li>
            <li>
              <ExternalLink href="https://www.no-trouble.caa.go.jp/what/doortodoorsales/">
                特定商取引法ガイド（消費者庁）
              </ExternalLink>
              <p>訪問販売のルールとクーリング・オフの説明です。このページの内容もここを元にしています。</p>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
