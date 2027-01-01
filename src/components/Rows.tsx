import type { Pair } from '@/data/types';

/** 項目と内容の表 */
export function Rows({ rows }: { rows: readonly Pair[] }) {
  return (
    <dl className="rows">
      {rows.map(([term, text]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
