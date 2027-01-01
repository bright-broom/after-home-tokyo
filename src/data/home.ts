// トップの文言
export const lead = '太陽光・蓄電池、外壁、屋根、外構、内装、水まわり。住まいの工事と点検を承ります。';

/** 分解した家に付ける名前。at は家の中の位置（m）、up はいっしょに持ち上がる階（1=2階、2=屋根、3=太陽光） */
export const marks = [
  { name: '太陽光・蓄電池', text: '発電と停電への備え', href: '/solar/', side: 1, at: [3.2, 6.9, 1.2], up: 3 },
  { name: '屋根', text: '補修、塗装、雨どい', href: '/services/#roof', side: -1, at: [-4.0, 6.2, 2.2], up: 2 },
  { name: '外壁', text: '塗り替え、張り替え', href: '/services/#wall', side: -1, at: [-3.6, 4.3, 2.7], up: 1 },
  { name: '内装', text: '壁紙、床、間取り', href: '/services/#room', side: 1, at: [2.6, 3.5, -0.6], up: 1 },
  { name: '水まわり', text: 'キッチン、お風呂、浄水', href: '/services/#bath', side: 1, at: [2.9, 1.3, -0.8], up: 0 },
  { name: '給湯・電化', text: 'エコキュート、IH', href: '/services/#heat', side: 1, at: [4.4, 1.0, -1.9], up: 0 },
  { name: '外構・お庭', text: 'カーポート、砂利敷き', href: '/services/#yard', side: -1, at: [-6.9, 2.5, 1.5], up: 0 },
] as const;

/** トップの家で試せる外壁の色 */
export const paints = [
  ['白', '#f0efeb'],
  ['砂', '#d8c39d'],
  ['土', '#a9694a'],
  ['草', '#8c9a63'],
  ['森', '#3f6150'],
  ['空', '#7fabc6'],
  ['藍', '#2f4668'],
  ['炭', '#4a4f54'],
] as const;

/** トップに大きく載せる工事。写真1枚に、言葉は1行だけ */
export const panes = [
  {
    photo: 'p-solar',
    tall: 'p-solar-m',
    alt: '緑に囲まれた白い塗り壁と木の家。黒い屋根に太陽光パネルが並ぶ',
    name: '太陽光・蓄電池',
    text: '屋根で電気をつくり、ためて、家で使います。',
    links: [
      ['くわしく見る', '/solar/'],
      ['発電を試算する', '/solar/estimate/'],
    ],
  },
  {
    photo: 'p-room',
    tall: 'p-room-m',
    alt: '大きな窓から庭の緑が見える、白と木のキッチンとダイニング',
    name: '内装・水まわり',
    text: 'キッチン、お風呂、洗面所、トイレ、壁紙、床、間取り。',
    links: [
      ['くわしく見る', '/services/#room'],
      ['相談する', '/contact/'],
    ],
  },
  {
    photo: 'g-home',
    at: '90% 60%',
    alt: '高台に建つ、白い塗り壁と木の家。手前に木のデッキと庭、奥に街並みが見える',
    name: '外壁・屋根',
    text: '塗り替え、張り替え、ふき替え、雨どいの修理。',
    links: [
      ['くわしく見る', '/services/#wall'],
      ['傷みを見分ける', '/check/'],
    ],
  },
  {
    photo: 'p-yard',
    tall: 'p-yard-m',
    zoom: 1.18,
    alt: '石のアプローチが木の玄関ドアへ続き、両側に緑が茂る玄関まわり',
    name: '外構・お庭',
    text: 'カーポート、フェンス、人工芝、砂利敷き。',
    links: [
      ['くわしく見る', '/services/#yard'],
      ['相談する', '/contact/'],
    ],
  },
] as const;

/** 大きく載せる工事のほかに、小さく並べる案内 */
export const others = [
  { image: 'i-heat', name: '給湯・電化', text: 'エコキュート、IH', href: '/services/#heat' },
  { image: 'i-tap', name: '浄水・UFB', text: '家じゅうの水を浄水', href: '/services/#water' },
  { image: 'i-factory', name: '法人のご相談', text: '受付は準備中です', href: '/business/' },
  { image: 'i-land', name: '土地の活用', text: '受付は準備中です', href: '/land/' },
] as const;

export const troubles = [
  {
    q: '電気代が上がって困っている',
    name: '太陽光・蓄電池',
    href: '/solar/',
    text: '昼につくった電気を家で使い、買う電気を減らします。昼と夜の使用量を伺って、容量をご提案します。',
  },
  {
    q: '蓄電池やパワコンが10年近くたつ',
    name: '蓄電池の入れ替え',
    href: '/solar/',
    text: '蓄電池は約10年、パワーコンディショナーは10〜15年が交換の目安です。点検のうえ、使い続ける案も含めてご提案します。',
  },
  {
    q: 'お湯の出が悪い、給湯器が古い',
    name: 'エコキュート',
    href: '/services/#heat',
    text: 'エコキュートの設置と交換を行います。工事は1〜2日です。',
  },
  {
    q: '火を使わないキッチンにしたい',
    name: 'オール電化・IH',
    href: '/services/#heat',
    text: 'IHクッキングヒーターへの交換と、オール電化への切り替えを承ります。',
  },
  {
    q: '水のにおいや味が気になる',
    name: 'オール浄水',
    href: '/services/#water',
    text: '給水の元に浄水装置を付け、家じゅうの水の残留塩素を減らします。設置は1日ほどで終わります。',
  },
  { q: 'お風呂や台所を新しくしたい', name: '水まわり', href: '/services/#bath', text: '1か所だけの交換も承ります。' },
  {
    q: '壁紙や床が傷んできた、部屋を広げたい',
    name: '内装',
    href: '/services/#room',
    text: '1部屋の張り替えから承ります。',
  },
  {
    q: '外壁を触ると白い粉がつく',
    name: '外壁リフォーム',
    href: '/services/#wall',
    text: '塗装の傷みのサインです。壁の種類と傷み具合を見て、塗り替えか補修かをご提案します。',
  },
  {
    q: '瓦のズレや雨どいが心配',
    name: '屋根の修繕',
    href: '/services/#roof',
    text: 'ズレや割れの補修、雨どいの修理を行います。工事前後の写真を報告書にしてお渡しします。',
  },
  {
    q: '駐車場や庭を使いやすくしたい',
    name: '外構・お庭',
    href: '/services/#yard',
    text: 'カーポート、フェンス、人工芝、砂利敷きなどを、ご予算に合わせてご提案します。',
  },
];
