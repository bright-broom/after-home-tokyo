import { useState } from 'react';
import { KindFilter } from '@/components/ui/KindFilter';
import { UiProvider } from '@/components/ui/UiProvider';
import { workKinds, works } from '@/data/works';
import type { Picture } from '@/lib/images';
import type { WorkPictures } from './pictures';

type Work = (typeof works)[number];
type Filter = (typeof workKinds)[number][0];

function WorkCard({ work, picture, hidden }: { work: Work; picture: Picture; hidden: boolean }) {
  return (
    <article className="work" hidden={hidden}>
      <div className="shot">
        <img {...picture} sizes="100vw" alt={work.alt} loading="lazy" decoding="async" />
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
  const [kind, setKind] = useState<Filter>('all');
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
      <div>
        {works.map((work) => (
          <WorkCard key={work.image} work={work} picture={pictures[work.image]} hidden={!matches(work)} />
        ))}
      </div>
    </UiProvider>
  );
}
