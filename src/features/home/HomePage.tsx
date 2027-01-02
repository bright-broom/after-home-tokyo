import type { CSSProperties, ReactNode } from 'react';
import { ExternalLink } from '@/components/ExternalLink';
import { Photo } from '@/components/Photo';
import { flow } from '@/data/flow';
import { others, reforms, troubles } from '@/data/home';
import { news } from '@/data/news';
import { alts } from '@/data/services';
import { demoUrl } from '@/data/site';
import { NewsList } from '@/features/news/NewsList';
import { LENGTH } from './journey';

/** 入口。家（house）を画面に留めたまま、スクロールで場面を進める */
function GrandEntrance({ house }: { house: ReactNode }) {
  return (
    <section className="grand" aria-label="アフターホーム" style={{ '--length': LENGTH } as CSSProperties}>
      {house}
    </section>
  );
}

function Compare({ children }: { children: ReactNode }) {
  return (
    <section className="compare-section">
      <div>
        <h2>工事の前と後</h2>
        <p>
          外壁、屋根、玄関、外構をまとめて直した場合のイメージです。
          <a className="text" href="/works/">
            施工例を見る
          </a>
        </p>
      </div>
      {children}
    </section>
  );
}

/** 太陽光のほかの大きな工事。写真の外に余白を取り、言葉は写真の下に小さく置く */
function Reforms() {
  return (
    <section className="reforms" aria-label="リフォーム">
      {reforms.map((reform, i) => (
        <article key={reform.photo}>
          <Photo
            name={reform.photo}
            alt={reform.alt}
            widths={[700, 1200, 2000]}
            sizes={i ? '(max-width: 760px) 100vw, 50vw' : '100vw'}
            avif
          />
          <div>
            <h2>{reform.name}</h2>
            <p>{reform.text}</p>
            <p className="links">
              {reform.links.map(([label, href]) => (
                <a key={href} className="text" href={href}>
                  {label}
                </a>
              ))}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}

function OtherServices() {
  return (
    <section className="others" aria-label="そのほかの工事とご相談">
      <ul>
        {others.map((item) => (
          <li key={item.href}>
            <a href={item.href}>
              <Photo
                name={item.image}
                alt={alts[item.image] ?? ''}
                widths={[500, 900, 1300]}
                sizes="(max-width: 760px) 50vw, 25vw"
                avif
              />
              <h2>{item.name}</h2>
              <p>{item.text}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SimulatorGuide() {
  return (
    <section className="tool">
      <h2 className="home-title">
        ご自宅を3Dにして
        <br />
        お見せします
      </h2>
      <div className="row">
        <div>
          <p className="lead">
            図面や写真をもとに、ご自宅の3Dを作成します。季節や時刻ごとの日当たり、パネルの置き方、カーポートの位置、外壁の色を、契約の前にご覧いただけます。
          </p>
          <p className="small">発電量は推定値です。計算の根拠は書面でお渡しします。画面はサンプルの家（架空）です。</p>
          <ExternalLink className="btn" href={demoUrl}>
            3Dを動かしてみる
          </ExternalLink>
        </div>
        <a className="shotlink" href={demoUrl} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
          <Photo
            name="p-tool"
            alt="家の3Dに太陽光パネルと外構を配置し、13時の日当たりを表示した画面"
            widths={[640, 1000, 1600]}
            sizes="(max-width: 760px) 100vw, 70vw"
            avif
          />
        </a>
      </div>
    </section>
  );
}

function Troubles() {
  return (
    <section className="ask">
      <h2 className="home-title">どんなことでお困りですか</h2>
      <div>
        <ul>
          {troubles.map((trouble) => (
            <li key={trouble.q}>
              <a href={trouble.href}>
                <span>{trouble.q}</span>
                <span>{trouble.name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p>
          ご自分で調べたい方へ　
          <a className="text" href="/solar/estimate/">
            発電の試算
          </a>
          <a className="text" href="/check/">
            傷みの見分け方
          </a>
          <a className="text" href="/visit/">
            訪問を受けた方へ
          </a>
        </p>
      </div>
    </section>
  );
}

function FlowSummary() {
  return (
    <section className="pt">
      <div className="hrow">
        <h2 className="home-title">工事の流れ</h2>
        <a className="text" href="/flow/">
          流れと保証をくわしく見る
        </a>
      </div>
      <ol className="steps flat7" aria-label="工事の流れ">
        {flow.map((step, i) => (
          <li key={step.name}>
            <h3>
              <span>{i + 1}</span>
              {step.name}
            </h3>
            <p>{step.short}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function NewsAndRecruit() {
  return (
    <section className="last">
      <div>
        <h2 className="home-title">お知らせ</h2>
        <NewsList items={news.slice(0, 3)} />
        <a className="text" href="/news/">
          すべて見る
        </a>
      </div>
      <div>
        <h2 className="home-title">採用情報</h2>
        <p>
          営業、施工・現場管理、事務。東京の新しい拠点で、はじめから一緒に働く人を探します。募集の開始は準備中です。
        </p>
        <p className="links">
          <a className="text" href="/recruit/">
            仕事の内容
          </a>
          <a className="text" href="/partners/">
            代理店・協力会社の募集
          </a>
        </p>
      </div>
    </section>
  );
}

/** house は入口の家、compare は工事の前と後を見比べる部品 */
export function HomePage({ house, compare }: { house?: ReactNode; compare?: ReactNode }) {
  return (
    <>
      <GrandEntrance house={house} />
      <Compare>{compare}</Compare>
      <Reforms />
      <OtherServices />
      <SimulatorGuide />
      <Troubles />
      <FlowSummary />
      <NewsAndRecruit />
    </>
  );
}
