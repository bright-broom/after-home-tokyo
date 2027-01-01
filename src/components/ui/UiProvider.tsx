import type { ReactNode } from 'react';
import { I18nProvider } from 'react-aria-components';

/** React Aria の読み上げと日付を日本語にそろえる。client:* で動かす部品のいちばん外側に置く */
export const UiProvider = ({ children }: { children: ReactNode }) => (
  <I18nProvider locale="ja-JP">{children}</I18nProvider>
);
