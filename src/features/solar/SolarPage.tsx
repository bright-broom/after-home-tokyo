import type { ReactNode } from 'react';
import { CardGrid } from '@/components/CardGrid';
import { ExternalLink } from '@/components/ExternalLink';
import { Faq } from '@/components/Faq';
import { Photo } from '@/components/Photo';
import { demoUrl } from '@/data/site';
import { solarFaq, solarPlans } from '@/data/solar';

/** sunny は晴れの日の動画、power は昼から停電のあとまでを切り替えて見る部品。sentence は文の中で選べる試算 */
export function SolarPage({ sunny, power, sentence }: { sunny?: ReactNode; power?: ReactNode; sentence?: ReactNode }) {
  return (
    <>
      <section className="scene">
        {sunny}
        <h1>太陽光・蓄電池</h1>
        <div className="foot-text">
          <p>晴れた日は、電気をつくって、ためる。</p>
          <p className="links">
            <a className="btn inv" href="/contact/">
              無料で相談する
            </a>
            <a className="btn ghost" href="/solar/estimate/">
              発電を試算する
            </a>
          </p>
        </div>
      </section>
      {sentence}
      <section className="power-section">
        <div>
          <h2 className="big">昼も、夜も、停電のときも</h2>
          <p>場面を押すと、電気の流れが変わります。停電のときに残したい場所は、あらかじめ決めておけます。</p>
        </div>
        {power}
      </section>
      <section className="jobs">
        <div>
          <h2 className="big">ご検討の状況に合わせて</h2>
        </div>
        <CardGrid cards={solarPlans} />
      </section>
      <section className="shade">
        <Photo
          name="p-shade"
          alt="屋根のパネルのうち、影がかかる部分を色で示した3D画面"
          widths={[640, 1000, 1600]}
          sizes="(max-width: 1000px) 100vw, 57vw"
        />
        <div>
          <h2 className="big">
            影のかかり方を
            <br />
            事前に確認
          </h2>
          <p>
            隣の家や電柱の影が、どの季節のどの時間にパネルへかかるかを3Dで確かめ、枚数と配置を決めます。発電量は推定値で、天候や屋根の条件によって変わります。
          </p>
          <p className="small">緑が日なた、青が日陰です。サンプルの家（架空）の画面です。</p>
          <ExternalLink className="btn inv" href={demoUrl}>
            3Dを動かしてみる
          </ExternalLink>
        </div>
      </section>
      <section className="maker">
        <h2>取り扱いメーカー</h2>
        <p className="big">
          DMM、長州産業、シャープ、<span className="nb">カナディアン・ソーラー</span>
        </p>
        <p>
          蓄電池の容量は6.5kWhから15kWh前後まで取り扱っています。機種ごとの容量、保証、価格は、お見積もりのときに並べてご説明します。
        </p>
      </section>
      <section className="more">
        <h2>契約の前に知っておきたいこと</h2>
        <p>よい点と注意する点、補助金、見積書の見方をまとめています。</p>
        <a className="btn" href="/solar/guide/">
          太陽光の検討ガイドを読む
        </a>
      </section>
      <Faq items={solarFaq} />
    </>
  );
}
