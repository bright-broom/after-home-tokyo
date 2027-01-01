import { useState } from 'react';
import { KindFilter } from '@/components/ui/KindFilter';
import { UiProvider } from '@/components/ui/UiProvider';
import { newsKinds, type NewsItem, type NewsKind } from '@/data/news';
import { NewsList } from './NewsList';

type Filter = NewsKind | 'all';
const filters: [Filter, string][] = [['all', 'すべて'], ...newsKinds.map((kind): [Filter, string] => [kind, kind])];

/** お知らせの一覧。種類で絞り込む */
export function NewsPage({ items }: { items: NewsItem[] }) {
  const [kind, setKind] = useState<Filter>('all');
  const shown = items.filter((item) => kind === 'all' || item.kind === kind);
  return (
    <UiProvider>
      <section className="works-h">
        <h1 className="giant">お知らせ</h1>
        <KindFilter label="お知らせの種類" kinds={filters} selected={kind} onChange={setKind} />
      </section>
      <section className="newsbox">
        {shown.length > 0 ? <NewsList items={shown} /> : <p className="none">この種類のお知らせはまだありません。</p>}
      </section>
    </UiProvider>
  );
}
