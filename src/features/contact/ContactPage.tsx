import type { ReactNode } from 'react';
import { Tel } from '@/components/Tel';
import { accepting } from '@shared/status';
import { FormSection } from './FormSection';

export function ContactPage({ form }: { form?: ReactNode }) {
  return (
    <div className="contact">
      <section className="info">
        <h1 className="giant">
          お問い
          <br />
          合わせ
        </h1>
        <div>
          <p>
            {accepting
              ? '原則24時間以内にご返信します。休日にいただいた場合は、翌営業日より順次対応いたします。'
              : 'お問い合わせの受付は準備中です。始まり次第、このページから送信いただけます。'}
          </p>
          <Tel />
          <p className="small" style={{ marginTop: 14, color: 'inherit' }}>
            LINEでのご相談窓口は準備中です。
          </p>
        </div>
      </section>
      <FormSection label="お問い合わせフォーム">{form}</FormSection>
    </div>
  );
}
