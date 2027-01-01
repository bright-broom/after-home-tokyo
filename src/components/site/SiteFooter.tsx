import { Photo } from '@/components/Photo';
import { Tel } from '@/components/Tel';
import { sitemap } from '@/data/navigation';
import { fullAddress, site, telHref } from '@/data/site';

/** ページの最後。お問い合わせの案内、フッター、スマホの下に貼り付くボタン */
export function SiteFooter() {
  const tel = telHref();
  return (
    <>
      <section className="end">
        <Photo name="g-dusk" alt="" widths={[900, 1500, 2400]} sizes="(max-width: 760px) 190vw, 100vw" quality={74} />
        <h2 className="giant">お問い合わせ</h2>
        <p>
          住まいの現地調査とお見積もりは無料です。
          <br />
          資料のご請求だけでも承ります。
        </p>
        <div>
          <Tel />
          <a className="btn inv" href="/contact/">
            お問い合わせフォーム
          </a>
        </div>
      </section>
      <footer className="foot">
        <div>
          <p>
            {site.name}
            <br />
            {fullAddress()}
          </p>
          <nav aria-label="フッターメニュー">
            {sitemap.map((group) => (
              <div key={group.title}>
                <p>{group.title}</p>
                {group.links.map((link) => (
                  <a key={link.label} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <p className="c">画像はイメージです。© After home</p>
      </footer>
      <div className="bar">
        {tel && <a href={tel}>電話する</a>}
        <a href="/contact/">お問い合わせ</a>
      </div>
    </>
  );
}
