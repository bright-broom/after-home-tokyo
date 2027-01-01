import type { Pair } from '@/data/types';
import { classes } from '@/lib/classes';

/** 見出しと説明の一覧。numbered にすると番号の付いた手順になる */
export function Points({ items, numbered = false }: { items: readonly Pair[]; numbered?: boolean }) {
  const List = numbered ? 'ol' : 'ul';
  return (
    <List className={classes('pts', numbered && 'n')}>
      {items.map(([title, text], i) => (
        <li key={title}>
          {numbered && <span className="no">{i + 1}</span>}
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </List>
  );
}
