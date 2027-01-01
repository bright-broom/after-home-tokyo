import type { ReactNode } from 'react';
import { Faq } from '@/components/Faq';
import { Hero } from '@/components/Hero';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { businesses, type Business } from '@/data/business';

/** savings は、減る電気代の計算。計算できる事業（calc）のときだけ出す */
export function BusinessPage({ business, savings }: { business: Business; savings?: ReactNode }) {
  const others = businesses.filter((other) => other.id !== business.id);
  return (
    <>
      <Hero image={business.image} alt={business.alt} lead={business.lead} soon="この事業の受付は準備中です。">
        <span className="nb">{business.name}</span>
      </Hero>
      <section className="split">
        <h2 className="big">どんな仕組みか</h2>
        <div>
          <p className="lead">{business.what}</p>
        </div>
      </section>
      <section className="sec pale">
        <h2 className="big">できること</h2>
        <Points items={business.points} />
      </section>
      <section className="split">
        <h2 className="big">合う場面</h2>
        <div>
          <Rows rows={business.scenes} />
        </div>
      </section>
      <section className="split ink">
        <h2 className="big">{business.calc ? '導入の方法' : '先に確かめること'}</h2>
        <div>
          <Rows rows={business.checks} />
        </div>
      </section>
      {business.calc && (
        <section className="split pale">
          <h2 className="big">
            減る電気代を
            <br />
            計算する
          </h2>
          <div>{savings}</div>
        </section>
      )}
      <Faq items={business.faq} />
      <section className="more">
        <h2>ほかの法人・土地のご相談</h2>
        <p>
          {others.map((other) => (
            <a key={other.id} className="text" href={`/business/${other.id}/`}>
              {other.name}
            </a>
          ))}
          <a className="text" href="/land/">
            土地の活用
          </a>
        </p>
        <a className="btn" href="/contact/?kind=business">
          法人のお問い合わせ
        </a>
      </section>
    </>
  );
}
