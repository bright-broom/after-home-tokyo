import { Hero } from '@/components/Hero';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { partnerFlow, partnerRules, partnerTypes } from '@/data/partners';
import { classes } from '@/lib/classes';

export function PartnersPage() {
  return (
    <>
      <Hero
        image="heat"
        alt="外壁の横に蓄電池、エコキュート、浄水装置を並べた住宅模型"
        lead="ご紹介、ご提案、施工。受け持つ範囲を決めて、一緒に工事をお届けする方を探しています。"
        soon="募集の開始は準備中です。"
      >
        <span className="nb">代理店・</span>
        <span className="nb">協力会社</span>
      </Hero>
      {partnerTypes.map((type, i) => (
        <section key={type.id} className={classes('sec', i % 2 === 1 && 'pale')} id={type.id}>
          <h2 className="big">{type.name}</h2>
          <p className="lead">{type.text}</p>
          <Points items={type.points} />
        </section>
      ))}
      <section className="split ink">
        <h2 className="big">
          先にお伝え
          <br />
          すること
        </h2>
        <div>
          <Rows rows={partnerRules} />
        </div>
      </section>
      <section className="sec">
        <h2 className="big">始めるまで</h2>
        <Points items={partnerFlow} numbered />
      </section>
      <section className="more">
        <h2>提携の事例は準備中です</h2>
        <p>
          <a className="text" href="/services/">
            扱う工事を見る
          </a>
          <a className="text" href="/flow/">
            保証と訪問のルールを見る
          </a>
        </p>
        <a className="btn" href="/contact/?kind=partner">
          代理店・協力会社のお問い合わせ
        </a>
      </section>
    </>
  );
}
