import { Faq } from '@/components/Faq';
import { Hero } from '@/components/Hero';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { landChecks, landFaq, landFlow, landWorries } from '@/data/land';

export function LandPage() {
  return (
    <>
      <Hero
        image="land"
        alt="芝の土地に太陽光パネルを4列並べた発電所の模型"
        lead="使っていない土地を、太陽光発電所や蓄電所の用地として売る、または貸す方法をご案内します。"
        soon="土地の受付は準備中です。"
      >
        <span className="nb">土地の</span>
        <span className="nb">活用</span>
      </Hero>
      <section className="split">
        <h2 className="big">
          こんな土地の
          <br />
          ご相談
        </h2>
        <div>
          <Rows rows={landWorries} />
        </div>
      </section>
      <section className="sec pale">
        <h2 className="big">調べること</h2>
        <Points items={landChecks} />
      </section>
      <section className="sec">
        <h2 className="big">ご相談からの流れ</h2>
        <Points items={landFlow} numbered />
      </section>
      <Faq items={landFaq} />
      <section className="more">
        <h2>建てる設備について</h2>
        <p>
          <a className="text" href="/business/non-fit/">
            Non-FIT太陽光
          </a>
          <a className="text" href="/business/energy-storage/">
            系統用蓄電池
          </a>
        </p>
        <a className="btn" href="/contact/?kind=land">
          土地のお問い合わせ
        </a>
      </section>
    </>
  );
}
