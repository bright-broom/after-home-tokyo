import type { ReactNode } from 'react';
import { FormSection } from '@/features/contact/FormSection';
import { recruiting } from '@shared/status';

export function EntryPage({ form }: { form?: ReactNode }) {
  return (
    <div className="contact">
      <section className="info">
        <h1 className="giant">
          <span className="nb">応募</span>
          <span className="nb">フォーム</span>
        </h1>
        <div>
          <p>
            {recruiting
              ? '担当者から、メールでご連絡します。'
              : '募集の開始は準備中です。始まり次第、このページから送信いただけます。'}
          </p>
          <p style={{ marginTop: 14 }}>
            <a href="/recruit/">採用情報に戻る</a>
          </p>
        </div>
      </section>
      <FormSection label="応募フォーム">{form}</FormSection>
    </div>
  );
}
