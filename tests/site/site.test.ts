import { describe, expect, test } from 'vitest';
import { assertReadyForRelease, assertReadyToAccept } from '@/lib/release-check';
import { breadcrumbs, structuredData } from '@/lib/seo';

describe('本公開の前の確認', () => {
  test('未定の項目が残っていれば、項目の名前を出して止める', () =>
    expect(() => assertReadyForRelease({ live: true, left: ['代表者名'] })).toThrow('代表者名'));
  test('残っていなければ通す', () => expect(() => assertReadyForRelease({ live: true, left: [] })).not.toThrow());
  test('暫定公開中は止めない', () =>
    expect(() => assertReadyForRelease({ live: false, left: ['代表者名'] })).not.toThrow());
});

test('方針の制定日が決まるまで、問い合わせの受付は始められない', () => {
  expect(() => assertReadyToAccept({ accepting: true, privacyDated: false })).toThrow('privacyDate');
  expect(() => assertReadyToAccept({ accepting: true, privacyDated: true })).not.toThrow();
  expect(() => assertReadyToAccept({ accepting: false, privacyDated: false })).not.toThrow();
});

describe('パンくず', () => {
  test('2階層目のページは、親のページを通る', () =>
    expect(breadcrumbs('/solar/guide/', '検討ガイド')).toEqual([
      { name: 'トップ', path: '/' },
      { name: '太陽光・蓄電池', path: '/solar/' },
      { name: '検討ガイド', path: '/solar/guide/' },
    ]));
  test('トップは自分だけ', () => expect(breadcrumbs('/')).toEqual([{ name: 'トップ', path: '/' }]));
});

test('構造化データに script を閉じる文字を残さない', () =>
  expect(structuredData(new URL('https://example.com'), '/x/', '</script>')).not.toContain('<'));
