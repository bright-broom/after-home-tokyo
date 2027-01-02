/** 3Dシミュレーションの見本（架空の家）。from を付けると、開いた先の戻るリンクがこのサイトになる */
export const demoUrl = 'https://energy-scenario.bright-broom.com/demo?from=after-home';

// 会社の情報。null は未定
export const site = {
  name: 'アフターホーム',
  nameNote: '（仮称）' as string | null,
  description:
    '太陽光・蓄電池、外壁、屋根、外構、内装、水まわり。東京を中心に、住まいの工事と点検を承ります。現地調査とお見積もりは無料です。',
  hours: '平日9:00〜18:00',
};

/** 今のアフターホーム株式会社の情報。after-home.com の会社案内にあるもの */
export const company = {
  name: 'アフターホーム株式会社',
  business: '住宅リフォーム全般、リフォームとメンテナンス、省エネ設備の提案・設置・販売、損害保険の代理店業務',
  headOffice: '〒612-0841 京都府京都市伏見区深草大亀谷東久宝寺町26-8',
  headOfficePhone: '075-600-2775',
  branches: [
    ['岡山営業所', '〒701-0204 岡山県岡山市南区大福528-6'],
    ['高松営業所', '〒760-0080 香川県高松市木太町786-1 2F 201'],
    ['愛媛営業所', '〒790-0035 愛媛県松山市藤原2丁目1番27号'],
  ] as [string, string][],
  area: '関西全域、中国・四国地方',
  supports: '認定NPO法人 児童虐待防止協会',
};

const pending = {
  phone: ['050-8880-4740', 'お客様窓口の電話番号'],
  address: ['池袋本町3-26-12 豊島ビル201', '東京の拠点の住所'],
  representative: [null, '代表者名'],
  founded: [null, '設立年月'],
  capital: ['300万円', '資本金'],
  licenses: [null, '建設業許可、電気工事業登録などの番号'],
  area: [null, '対応する市区町村'],
  batteryWarranty: [null, '保証年数'],
  repairLimit: [null, '上限額'],
  privacyContact: ['お問い合わせフォーム', '個人情報の問い合わせ先'],
  privacyDate: [null, '制定日'],
} satisfies Record<string, [string | null, string]>;

type PendingKey = keyof typeof pending;
export const has = (key: PendingKey) => pending[key][0] !== null;
/** 決まっていればその値、未定なら「準備中」 */
export const info = (key: PendingKey): string => pending[key][0] ?? '準備中';
export const postalCode = '170-0011';
export const fullAddress = () =>
  has('address') ? `〒${postalCode} 東京都豊島区${info('address')}` : '東京都豊島区（番地は準備中）';
export const missing = () => (Object.keys(pending) as PendingKey[]).filter((k) => !has(k)).map((k) => pending[k][1]);
export const telHref = () => (has('phone') ? `tel:${info('phone').replace(/[^\d+]/g, '')}` : null);
