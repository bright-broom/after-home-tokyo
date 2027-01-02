import { useState } from 'react';
import { KindFilter } from '@/components/ui/KindFilter';
import { UiProvider } from '@/components/ui/UiProvider';
import { workKinds, works, type Work, type WorkFilter } from '@/data/works';
import type { Picture } from '@/lib/images';
import type { WorkPictures } from './pictures';

interface CardProps {
  work: Work;
  picture: Picture;
  hidden: boolean;
  /** 最初の画面に入る1枚は、後回しにせずに読む */
  first: boolean;
}

function WorkCard({ work, picture, hidden, first }: CardProps) {
  return (
    <article className="work" hidden={hidden}>
      <div className="shot">
        <img
          {...picture}
          sizes="(max-width: 760px) 100vw, 50vw"
          alt={work.alt}
          loading={first ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : undefined}
          decoding="async"
        />
        {work.sample && <span className="tag">イメージ写真</span>}
      </div>
      <div className="tx">
        <div>
          <h2 className="big">{work.name}</h2>
          <p>{work.text}</p>
        </div>
        {work.facts.length > 0 && (
          <dl>
            {work.facts.map(([term, text]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
}

/** 施工例の一覧。種類で絞り込む */
export function WorksPage({ pictures }: { pictures: WorkPictures }) {
  const [kind, setKind] = useState<WorkFilter>('all');
  const matches = (work: Work) => kind === 'all' || work.kind === kind;
  return (
    <UiProvider>
      <section className="works-h">
        <h1 className="giant">施工例</h1>
        {works.some((work) => work.sample) && (
          <p className="lead" style={{ marginTop: 16 }}>
            「イメージ写真」は工事のイメージで、実際に施工したお宅ではありません。実際の事例は準備中です。
          </p>
        )}
        <KindFilter label="工事の種類" kinds={workKinds} selected={kind} onChange={setKind} />
      </section>
      {!works.some(matches) && <p className="none">この種類の施工例は準備中です。</p>}
      <div className="work-list">
        {works.map((work, i) => (
          <WorkCard
            first={i === 0}
            key={work.image}
            work={work}
            picture={pictures[work.image]}
            hidden={!matches(work)}
          />
        ))}
      </div>
    </UiProvider>
  );
}
