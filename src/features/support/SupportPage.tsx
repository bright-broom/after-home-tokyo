import { Hero } from '@/components/Hero';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { supportItems, supportTerms } from '@/data/support';

export function SupportPage() {
  return (
    <>
      <Hero
        image="roof"
        alt="金属屋根の端と軒の木を見せた住宅模型"
        lead="屋根と太陽光設備を定期的に確認し、異常があったときに伺う会員向けのサポートです。"
        soon="会員の受付は準備中です。"
      >
        <span className="nb">点検</span>
        <span className="nb">サポート</span>
      </Hero>
      <section className="sec">
        <h2 className="big">サポートの内容</h2>
        <Points items={supportItems} />
      </section>
      <section className="split pale">
        <h2 className="big">会費と規約</h2>
        <div>
          <Rows rows={supportTerms} />
        </div>
      </section>
      <section className="more">
        <h2>工事をしたお客様の保証と点検</h2>
        <a className="text" href="/flow/">
          工事の流れと保証を見る
        </a>
      </section>
    </>
  );
}
