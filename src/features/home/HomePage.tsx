import type { CSSProperties, ReactNode } from 'react';
import { ExternalLink } from '@/components/ExternalLink';
import { Photo } from '@/components/Photo';
import { flow } from '@/data/flow';
import { others, panes, troubles } from '@/data/home';
import { news } from '@/data/news';
import { alts } from '@/data/services';
import { demoUrl } from '@/data/site';
import { NewsList } from '@/features/news/NewsList';
import { LENGTH } from './journey';
import { optimize, optimizeAvif } from '@/lib/images';

/** 入口の風景。スマホには縦長の写真を使い、その上に家（house）を重ねる。画面に留めたまま、スクロールで場面を進める */
async function GrandEntrance({ house }: { house: ReactNode }) {
  const wide = await optimize('g-day', { widths: [1280, 1800, 2400], width: 2400, quality: 74 });
  const wideAvif = await optimizeAvif('g-day', { widths: [1280, 1800, 2400], width: 2400 });
  const tallAvif = await optimizeAvif('g-day-m', { width: 1100 });
  const portrait = '(max-width: 760px), (max-aspect-ratio: 1/1)';
  const tall = await optimize('g-day-m', { width: 1100, quality: 72 });
  return (
    <section className="grand" aria-label="アフターホーム" style={{ '--length': LENGTH } as CSSProperties}>
      <div className="stage">
        <picture>
          <source media={portrait} type="image/avif" srcSet={tallAvif.src} />
          <source media={portrait} srcSet={tall.src} />
          <source type="image/avif" srcSet={wideAvif.srcSet} sizes="100vw" />
          <img
            src={wide.src}
            srcSet={wide.srcSet}
            sizes="100vw"
            width="2400"
            height="1350"
            alt=""
            fetchPriority="high"
          />
        </picture>
        <i className="sun" aria-hidden="true" />
        {house}
        <i className="dawn" aria-hidden="true" />
      </div>
    </section>
  );
}

/** 太陽光のほかの大きな工事。写真の外に余白を取り、言葉は写真の下に小さく置く */
function Reforms() {
  return (
    <section className="reforms" aria-label="リフォーム">
      {panes.map((pane, i) => (
        <article key={pane.photo}>
          <Photo
            name={pane.photo}
            alt={pane.alt}
            widths={[700, 1200, 2000]}
            sizes={i ? '(max-width: 760px) 100vw, 50vw' : '100vw'}
            avif
          />
          <div>
            <h2>{pane.name}</h2>
            <p>{pane.text}</p>
            <p className="links">
              {pane.links.map(([label, href]) => (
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
    <section className="small4" aria-label="そのほかの工事とご相談">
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
      <h2 className="giant s">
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
      <h2 className="giant s">
        どんなことで
        <br />
        お困りですか
      </h2>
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
        <h2 className="giant s">工事の流れ</h2>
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
        <h2 className="big">お知らせ</h2>
        <NewsList items={news.slice(0, 3)} />
        <a className="text" href="/news/">
          すべて見る
        </a>
      </div>
      <div>
        <h2 className="big">採用情報</h2>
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

export function HomePage({ house }: { house?: ReactNode }) {
  return (
    <>
      <GrandEntrance house={house} />
      <Reforms />
      <OtherServices />
      <SimulatorGuide />
      <Troubles />
      <FlowSummary />
      <NewsAndRecruit />
    </>
  );
}
