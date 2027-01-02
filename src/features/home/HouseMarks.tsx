import type { CSSProperties } from 'react';
import { marks } from '@/data/home';
import shape from '@/components/house/houseShape.json';

/** 開いた家の部分ごとの名札。階と一緒に上がる分（rise）は、家の寸法から取る */
export function HouseMarks({ shown }: { shown: boolean }) {
  return (
    <ul className="marks" inert={!shown}>
      {marks.map(({ name, text, href, x, y, floor }) => (
        <li key={name} style={{ '--to': x, '--y': y, '--rise': floor ? shape.floors[floor].rise : 0 } as CSSProperties}>
          <a href={href}>
            <strong>{name}</strong>
            <span>{text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
