import { Hero } from '@/components/Hero';
import { Photo } from '@/components/Photo';
import { businesses } from '@/data/business';

const cards = [
  ...businesses.map((business) => ({
    href: `/business/${business.id}/`,
    image: business.image,
    alt: business.alt,
    name: business.name,
    text: business.lead,
  })),
  {
    href: '/land/',
    image: 'vacant',
    alt: '柵で囲まれ、草が生えた空き地の模型',
    name: '土地の活用',
    text: '使っていない土地を、太陽光発電所や蓄電所の用地として売る、または貸す方法をご案内します。',
  },
];

export function BusinessListPage() {
  return (
    <>
      <Hero
        image="factory"
        alt="屋根一面に太陽光パネルを載せた工場の模型"
        lead="工場や店舗の電気、使っていない土地についてのご相談です。"
        soon="法人・土地の受付は準備中です。内容を先にご覧いただけます。"
      >
        <span className="nb">法人・土地の</span>
        <span className="nb">ご相談</span>
      </Hero>
      <section className="tiles">
        <div className="tile-list even">
          {cards.map((card) => (
            <a key={card.href} className="tile" href={card.href}>
              <div className="ph">
                <Photo name={card.image} alt={card.alt} widths={[640, 1000]} sizes="(max-width: 760px) 80vw, 46vw" />
              </div>
              <h2>{card.name}</h2>
              <p>{card.text}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
