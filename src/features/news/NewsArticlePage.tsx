import type { NewsItem } from '@/data/news';
import { jpDate } from '@/lib/format';

export function NewsArticlePage({ item }: { item: NewsItem }) {
  return (
    <article>
      <header className="title">
        <p className="when">
          <time dateTime={item.date}>{jpDate(item.date)}</time>
          {`　${item.kind}`}
        </p>
        <h1 className="big">{item.title}</h1>
      </header>
      <div className="doc">
        {item.body.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <p style={{ marginTop: 40 }}>
          <a className="text" href="/news/">
            お知らせの一覧へ
          </a>
        </p>
      </div>
    </article>
  );
}
