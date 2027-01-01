import type { CSSProperties } from 'react';
import { optimize, optimizeAvif } from '@/lib/images';

interface Props {
  photo: string;
  /** スマホで使う縦長の写真 */
  tall?: string;
  alt: string;
  name: string;
  text: string;
  links: readonly (readonly [label: string, href: string])[];
  /** スマホで写真のどこを中心に見せるか */
  at?: string;
  zoom?: number;
}

const portrait = '(max-width: 760px), (max-aspect-ratio: 1/1)';
const sizes = '(max-aspect-ratio: 1/1) 180vh, 100vw';

/** 画面いっぱいの写真1枚に、短い言葉とボタン2つだけを載せる区画 */
export async function Pane({ photo, tall, alt, name, text, links, at = '50% 60%', zoom = 1 }: Props) {
  const wide = await optimize(photo, { widths: [1000, 1600, 2400], width: 2400, quality: 76 });
  const wideAvif = await optimizeAvif(photo, { widths: [1000, 1600, 2400], width: 2400 });
  const narrowAvif = tall ? await optimizeAvif(tall, { width: 1100 }) : null;
  const narrow = tall ? await optimize(tall, { width: 1100, quality: 74 }) : null;
  return (
    <section className="pane">
      <picture>
        {narrowAvif && <source media={portrait} type="image/avif" srcSet={narrowAvif.src} />}
        {narrow && <source media={portrait} srcSet={narrow.src} />}
        <source type="image/avif" srcSet={wideAvif.srcSet} sizes={sizes} />
        <img
          src={wide.src}
          srcSet={wide.srcSet}
          sizes={sizes}
          width="2400"
          height="1350"
          alt={alt}
          loading="lazy"
          style={{ '--at': at, '--zoom': zoom } as CSSProperties}
        />
      </picture>
      <div>
        <h2>{name}</h2>
        <p>{text}</p>
      </div>
      <p className="go">
        {links.map(([label, href], i) => (
          <a key={href} className={i ? 'btn inv' : 'btn'} href={href}>
            {label}
          </a>
        ))}
      </p>
    </section>
  );
}
