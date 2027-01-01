import type { Pair } from '@/data/types';

/** よくある質問。開け閉めはブラウザの機能だけで動く */
export function Faq({ items }: { items: Pair[] }) {
  return (
    <section className="split">
      <h2 className="big">よくある質問</h2>
      <div className="faq">
        {items.map(([question, answer]) => (
          <details key={question} open>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
