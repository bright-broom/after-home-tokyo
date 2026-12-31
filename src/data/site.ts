/**
 * 暫定公開中は true。未定の項目を「準備中」と表示し、検索に載せず、お問い合わせの送信を止める。
 * false にすると本公開になり、未定の項目や見本の写真が残っているとビルドが止まる。
 */
export const provisional = true;
/** お問い合わせの受付。受け取るアドレスの確認が済んだら true にする（手順は README）。採用の応募は provisional に従う */
export const accepting = false;

/** 3Dシミュレーションの見本（架空の家）。from を付けると、開いた先の戻るリンクがこのサイトになる */
export const demoUrl = 'https://energy-scenario.bright-broom.com/demo?from=after-home';

// 会社の情報。null は未定
export const site = {
  name: 'アフターホーム',
  nameNote: '（仮称）' as string | null,
  description: '太陽光・蓄電池、外壁、屋根、外構、内装、水まわり。東京を中心に、住まいの工事と点検を承ります。現地調査とお見積もりは無料です。',
  hours: '平日9:00〜18:00',
};

const pending = {
  phone: [null, '東京の電話番号'],
  address: [null, '池袋オフィスの住所'],
  representative: [null, '代表者名'],
  founded: [null, '設立年月'],
  capital: [null, '資本金'],
  licenses: [null, '建設業許可、電気工事業登録などの番号'],
  area: [null, '対応する市区町村'],
  batteryWarranty: [null, '保証年数'],
  repairLimit: [null, '上限額'],
  privacyContact: ['お問い合わせフォーム', '個人情報の問い合わせ先'],
  privacyDate: [null, '制定日'],
} satisfies Record<string, [string | null, string]>;

export type PendingKey = keyof typeof pending;
export const has = (key: PendingKey) => pending[key][0] !== null;
/** 決まっていればその値、未定なら「準備中」 */
export const info = (key: PendingKey): string => pending[key][0] ?? '準備中';
export const fullAddress = () => (has('address') ? `東京都豊島区${info('address')}` : '東京都豊島区（番地は準備中）');
export const missing = () => (Object.keys(pending) as PendingKey[]).filter((k) => !has(k)).map((k) => pending[k][1]);
export const telHref = () => (has('phone') ? `tel:${info('phone').replace(/[^\d+]/g, '')}` : null);
