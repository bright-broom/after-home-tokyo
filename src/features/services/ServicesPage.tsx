import { Fragment, type ReactNode } from 'react';
import { Photo } from '@/components/Photo';
import { alts, services } from '@/data/services';
import { classes } from '@/lib/classes';

type Service = (typeof services)[number];

function ServiceSection({ service, flipped, first }: { service: Service; flipped: boolean; first: boolean }) {
  return (
    <section className={classes('svc', flipped && 'alt')} id={service.id}>
      <div className="ph">
        <Photo
          name={service.image}
          alt={alts[service.image]}
          widths={[640, 1000, 1500]}
          sizes="(max-width: 1000px) 100vw, 50vw"
          eager={first}
        />
        <p className="tag">イメージ写真</p>
      </div>
      <div className="tx">
        <div>
          <h2 className="big">
            {service.name.map((part) => (
              <span key={part} className="nb">
                {part}
              </span>
            ))}
          </h2>
          <p>{service.text}</p>
        </div>
        <div>
          <ul>
            {service.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="small">{service.note}</p>
          {service.id === 'solar' && (
            <a className="text" href="/solar/">
              太陽光・蓄電池のページへ
            </a>
          )}
          {(service.id === 'wall' || service.id === 'roof') && (
            <a className="text" href="/check/">
              傷みの見分け方を見る
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/** wallColor は、外壁の説明のすぐ下に置く色選び */
export function ServicesPage({ wallColor }: { wallColor?: ReactNode }) {
  return (
    <>
      <section className="title">
        <h1 className="giant">サービス</h1>
        <p>一か所の修理から、外まわりと部屋の中をまとめたリフォームまで承ります。</p>
      </section>
      {services.map((service, i) => (
        <Fragment key={service.id}>
          <ServiceSection service={service} flipped={i % 2 === 1} first={i === 0} />
          {service.id === 'wall' && wallColor}
        </Fragment>
      ))}
    </>
  );
}
