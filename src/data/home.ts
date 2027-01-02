// トップの文言
export const lead = '太陽光・蓄電池、外壁、屋根、外構、内装、水まわり。住まいの工事と点検を承ります。';

/** 開いた家に付ける名前。x と y は、閉じた家で線の先が指す位置（写真 1456×998 の中を 0〜100 で数える）。rise は、その階が開いたときに上がる高さ */
export const marks = [
  { name: '太陽光・蓄電池', text: '発電と停電への備え', href: '/solar/', x: 57.6, y: 42.1, rise: 17.6 },
  { name: '屋根', text: '補修、塗装、雨どい', href: '/services/#roof', x: 54, y: 48.6, rise: 14.6 },
  { name: '内装', text: '壁紙、床、間取り', href: '/services/#room', x: 62.5, y: 50.3, rise: 5.8 },
  { name: '外壁', text: '塗り替え、張り替え', href: '/services/#wall', x: 57.2, y: 59.8, rise: 5.8 },
  { name: '水まわり', text: 'キッチン、お風呂、浄水', href: '/services/#bath', x: 65.5, y: 66, rise: 0 },
  { name: '外構・お庭', text: 'カーポート、砂利敷き', href: '/services/#yard', x: 53.5, y: 76, rise: 0 },
  { name: '給湯・電化', text: 'エコキュート、IH', href: '/services/#heat', x: 82, y: 86, rise: 0 },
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

/** 太陽光の場面で、スクロールに合わせて順に出す言葉。phases は、その言葉を出している場面 */
export const filmSteps = [
  { time: '昼', text: '屋根で電気をつくり、余った分を蓄電池にためます。', phases: ['day'] },
  { time: '夜', text: '日が沈んだあとは、ためた電気を使います。', phases: ['night'] },
  { time: '停電', text: '町が停電すると、家の明かりも消えます。', phases: ['outage'] },
  { time: '復帰', text: '蓄電池の電気で、家に明かりが戻ります。', phases: ['back'] },
] as const;
export const filmNote = '使える範囲と時間は、機種と電気の使い方によって異なります。映像はイメージです。';

/** トップに大きく載せる工事。写真1枚に、言葉は1行だけ */
export const panes = [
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

/** お困りごとから、該当する工事へ案内する */
export const troubles = [
  {
    q: '電気代が上がって困っている',
    name: '太陽光・蓄電池',
    href: '/solar/',
  },
  {
    q: '蓄電池やパワコンが10年近くたつ',
    name: '蓄電池の入れ替え',
    href: '/solar/',
  },
  {
    q: 'お湯の出が悪い、給湯器が古い',
    name: 'エコキュート',
    href: '/services/#heat',
  },
  {
    q: '火を使わないキッチンにしたい',
    name: 'オール電化・IH',
    href: '/services/#heat',
  },
  {
    q: '水のにおいや味が気になる',
    name: 'オール浄水',
    href: '/services/#water',
  },
  { q: 'お風呂や台所を新しくしたい', name: '水まわり', href: '/services/#bath' },
  {
    q: '壁紙や床が傷んできた、部屋を広げたい',
    name: '内装',
    href: '/services/#room',
  },
  {
    q: '外壁を触ると白い粉がつく',
    name: '外壁リフォーム',
    href: '/services/#wall',
  },
  {
    q: '瓦のズレや雨どいが心配',
    name: '屋根の修繕',
    href: '/services/#roof',
  },
  {
    q: '駐車場や庭を使いやすくしたい',
    name: '外構・お庭',
    href: '/services/#yard',
  },
];
