import { CardGrid } from '@/components/CardGrid';
import { business, services } from '@/data/services';

/** 工事の一覧。くわしい内容は、それぞれの詳細ページに置く */
export function ServicesPage() {
  return (
    <>
      <section className="title">
        <h1 className="giant">サービス</h1>
        <p>一か所の修理から、外まわりと部屋の中をまとめたリフォームまで承ります。</p>
      </section>
      <section className="jobs" aria-label="工事の一覧">
        <CardGrid cards={services} heading="h2" />
        <p className="small">写真はイメージです。</p>
      </section>
      <section className="jobs" aria-labelledby="business">
        <div>
          <h2 className="big" id="business">
            法人の方、土地をお持ちの方へ
          </h2>
          <p>受付は準備中です。</p>
        </div>
        <CardGrid cards={business} />
      </section>
    </>
  );
}
