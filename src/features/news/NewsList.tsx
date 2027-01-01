import type { NewsItem } from '@/data/news';
import { jpDate } from '@/lib/format';

export function NewsList({ items }: { items: readonly NewsItem[] }) {
  return (
    <ul className="news">
      {items.map((item) => (
        <li key={item.slug}>
          <a href={`/news/${item.slug}/`}>
            <time dateTime={item.date}>{jpDate(item.date)}</time>
            <span className="k">{item.kind}</span>
            <span className="h">{item.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
