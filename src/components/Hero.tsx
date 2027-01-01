import type { ReactNode } from 'react';
import { Photo } from './Photo';
import { classes } from '@/lib/classes';

interface Props {
  image: string;
  alt: string;
  lead: string;
  soon?: string;
  children: ReactNode;
}

/** 遠くから写した模型は、見出しの下に重ねて大きく見せる */
const distant = ['factory', 'land', 'storage'];

/** 下層ページの入口。children は見出しの文字 */
export function Hero({ image, alt, lead, soon, children }: Props) {
  return (
    <section className={classes('hero', !distant.includes(image) && 'near')}>
      <div className="t">
        <h1 className="giant">{children}</h1>
        <p>{lead}</p>
        {soon && <p className="wait">{soon}</p>}
      </div>
      <Photo name={image} alt={alt} widths={[640, 1000, 1500]} sizes="(max-width: 760px) 100vw, 74vw" eager />
    </section>
  );
}
