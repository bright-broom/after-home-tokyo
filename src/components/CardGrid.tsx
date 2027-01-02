import type { Card } from '@/data/types';
import { classes } from '@/lib/classes';
import { Photo } from './Photo';

/** 写真と言葉の組を、同じ大きさ、同じ位置で並べる。href があるものは全体がリンクになる */
export function CardGrid({ cards, heading: Heading = 'h3' }: { cards: readonly Card[]; heading?: 'h2' | 'h3' }) {
  const columns = cards.length % 3 === 0 ? 3 : cards.length % 4 === 0 ? 4 : 2;
  return (
    <ul className={classes('cards', `of-${columns}`)}>
      {cards.map(({ photo, alt, name, text, href }) => {
        const body = (
          <>
            <Photo
              name={photo}
              alt={alt}
              widths={[500, 800, 1200]}
              sizes={`(max-width: 760px) ${columns === 3 ? 100 : 50}vw, ${Math.round(100 / columns)}vw`}
              avif
            />
            <Heading>{name}</Heading>
            <p>{text}</p>
          </>
        );
        return <li key={name}>{href ? <a href={href}>{body}</a> : body}</li>;
      })}
    </ul>
  );
}
