import type { CSSProperties, ReactNode } from 'react';
import { ExternalLink } from '@/components/ExternalLink';
import { Photo } from '@/components/Photo';
import { flow } from '@/data/flow';
import { strengths, troubles } from '@/data/home';
import { news } from '@/data/news';
import { NewsList } from '@/features/news/NewsList';
import { LENGTH } from './journey';

/** 入口。家（house）を短い間だけ画面に留め、スクロールで開く */
function GrandEntrance({ house }: { house: ReactNode }) {
  return (
    <section className="grand" aria-label="アフターホーム" style={{ '--length': LENGTH } as CSSProperties}>
      {house}
    </section>
  );
}

/** 何の会社で、何が強みなのか。3つを横に並べ、縦に長くしない */
function About() {
  return (
    <section className="about">
      <div>
        <h2 className="big">
          <span className="nb">アフターホームは、</span>
          <span className="nb">住宅のリフォームと</span>
          <span className="nb">メンテナンスの会社です</span>
        </h2>
        <p>
          東京を中心に、住まいの工事と点検を承ります。工事の内容と金額、できないことを、契約の前にお伝えします。現地調査とお見積もりは無料です。
        </p>
      </div>
      <ul>
        {strengths.map(({ photo, alt, name, text, link: [label, href] }) => (
          <li key={name}>
            <div>
              <h3>{name}</h3>
              <p>{text}</p>
              {href.startsWith('/') ? (
                <a className="text" href={href}>
                  {label}
                </a>
              ) : (
                <ExternalLink className="text" href={href}>
                  {label}
                </ExternalLink>
              )}
            </div>
            <Photo name={photo} alt={alt} widths={[700, 1100]} sizes="(max-width: 760px) 78vw, 31vw" avif />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Troubles() {
  return (
    <section className="ask">
      <h2 className="big">どんなことでお困りですか</h2>
      <div>
        <ul>
          {troubles.map((trouble) => (
            <li key={trouble.q}>
              <a href={trouble.href}>
                {/* 隣の言葉と同じ内容なので、読み上げでは飛ばす */}
                <Photo name={trouble.photo} alt="" widths={[260, 560]} sizes="(max-width: 760px) 88px, 17vw" />
                <span>
                  {/* 読点で折り返す */}
                  {trouble.q.split(/(?<=、)/).map((part) => (
                    <b key={part}>{part}</b>
                  ))}
                </span>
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
    <section className="flow-summary">
      <div>
        <Photo
          name="n-siding"
          alt="足場の上で、外壁の板を張る職人"
          widths={[900, 1672]}
          sizes="(max-width: 760px) 100vw, 46vw"
          avif
        />
        <h2 className="big">工事の流れ</h2>
      </div>
      <div>
        <ol className="steps" aria-label="工事の流れ">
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
        <a className="text" href="/flow/">
          流れと保証をくわしく見る
        </a>
      </div>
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
        <Photo
          name="n-sales"
          alt="屋根の太陽光パネルを指しながら、家の前でご夫婦に説明する営業の担当者"
          widths={[700, 1300]}
          sizes="(max-width: 760px) 90vw, 40vw"
          avif
        />
        <p>
          太陽光・蓄電池の営業を中心に、施工・現場管理、事務の仕事があります。東京の新しい拠点で、はじめから一緒に働く人を探します。募集の開始は準備中です。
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

/** house は入口の家、services は横に流れる工事の一覧 */
export function HomePage({ house, services }: { house?: ReactNode; services?: ReactNode }) {
  return (
    <>
      <GrandEntrance house={house} />
      {services}
      <About />
      <Troubles />
      <FlowSummary />
      <NewsAndRecruit />
    </>
  );
}
