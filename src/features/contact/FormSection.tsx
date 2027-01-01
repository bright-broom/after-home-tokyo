import type { ReactNode } from 'react';

/** フォームを置く区画。JavaScript が動かないときは、その旨を出す */
export function FormSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="form" aria-label={label}>
      <noscript>
        <p>フォームの送信にはJavaScriptが必要です。</p>
      </noscript>
      {children}
    </section>
  );
}
