import type { CSSProperties } from 'react';
import type { ServiceDetail } from '@/data/services';

/** 年数や日数の目安を、目盛りの上の帯で見せる */
export function RangeChart({ name, note, unit, max, items }: ServiceDetail['ranges'][number]) {
  const step = max > 15 ? 7 : max > 5 ? 2 : 1;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  return (
    <section className="range">
      <h2 className="big">{name}</h2>
      <div style={{ '--max': max } as CSSProperties}>
        <dl>
          {items.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd style={{ '--from': item.min, '--to': item.max } as CSSProperties}>
                <i />
                <span>{item.label}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="ticks" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ '--at': tick } as CSSProperties}>
              {tick}
              {tick === ticks.at(-1) && unit}
            </span>
          ))}
        </p>
        <p className="small">{note}</p>
      </div>
    </section>
  );
}
