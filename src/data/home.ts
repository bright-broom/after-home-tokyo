import { demoUrl } from './site';

// トップの文言
export const lead = '太陽光・蓄電池、外壁、屋根、外構、内装、水まわり。住まいの工事と点検を承ります。';

/**
 * 開いた家に付ける名前。x と y は、閉じた家で線の先が指す位置（写真の幅と高さを 0〜100 で数える）。
 * floor は、その部分が一緒に持ち上がる階。動かない部分は null
 */
export const marks = [
  { name: '太陽光・蓄電池', text: '発電と停電への備え', href: '/solar/', x: 57.6, y: 42.1, floor: 'pv' },
  { name: '屋根', text: '補修、塗装、雨どい', href: '/services/exterior/#roof', x: 54, y: 48.6, floor: 'roof' },
  { name: '内装', text: '壁紙、床、間取り', href: '/services/interior/', x: 62.5, y: 50.3, floor: 'f2' },
  { name: '外壁', text: '塗り替え、張り替え', href: '/services/exterior/', x: 57.2, y: 59.8, floor: 'f2' },
  { name: '水まわり', text: 'キッチン、お風呂、浄水', href: '/services/interior/#bath', x: 65.5, y: 66, floor: null },
  { name: '外構・お庭', text: 'カーポート、砂利敷き', href: '/services/garden/', x: 53.5, y: 76, floor: null },
  { name: '給湯・電化', text: 'エコキュート、IH', href: '/services/energy/', x: 82, y: 86, floor: null },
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

/** 会社の強み。写真と言葉を同じ大きさで並べる。内容は会社案内の「大切にしていること」と工事の流れにもとづく */
export const strengths = [
  {
    photo: 'p-tool',
    alt: '家の3Dに太陽光パネルと外構を配置し、13時の日当たりを表示した画面',
    name: '契約の前に、3Dで確かめられます',
    text: '図面や写真からご自宅の3Dを作り、日当たり、パネルの置き方、外壁の色をご覧いただきます。画面はサンプルの家（架空）です。',
    link: ['3Dを動かしてみる', demoUrl],
  },
  {
    photo: 'g-home',
    alt: '高台に建つ、白い塗り壁と木の家。手前に木のデッキと庭がある',
    name: '外も中も、まとめて頼めます',
    text: '屋根、外壁、庭、内装、水まわり、太陽光まで承ります。一か所の修理だけでも構いません。',
    link: ['工事の一覧を見る', '/services/'],
  },
  {
    photo: 'n-tile',
    alt: '屋根の上で、ずれた瓦を直す職人の手元',
    name: '必要な工事だけを、おすすめします',
    text: '点検の結果、使い続けられるものは使い続ける案をお出しします。お引き渡しの後も、定期的に伺います。',
    link: ['工事の流れと保証', '/flow/'],
  },
] as const;

/** お困りごとから、該当する工事へ案内する。photo は、その工事の様子が分かるもの */
export const troubles = [
  {
    q: '電気代が上がって困っている',
    photo: 'i-panel',
    name: '太陽光・蓄電池',
    href: '/solar/',
  },
  {
    q: '蓄電池やパワコンが10年近くたつ',
    photo: 's-solar',
    name: '蓄電池の入れ替え',
    href: '/solar/',
  },
  {
    q: 'お湯の出が悪い、給湯器が古い',
    photo: 'i-heat',
    name: 'エコキュート',
    href: '/services/energy/',
  },
  {
    q: '火を使わないキッチンにしたい',
    photo: 'n-ih',
    name: 'オール電化・IH',
    href: '/services/energy/',
  },
  {
    q: '水のにおいや味が気になる',
    photo: 'i-tap',
    name: 'オール浄水',
    href: '/services/energy/#water',
  },
  { q: 'お風呂や台所を新しくしたい', photo: 'n-wash', name: '水まわり', href: '/services/interior/#bath' },
  {
    q: '壁紙や床が傷んできた、部屋を広げたい',
    photo: 'n-floor',
    name: '内装',
    href: '/services/interior/',
  },
  {
    q: '外壁を触ると白い粉がつく',
    photo: 'i-paint',
    name: '外壁リフォーム',
    href: '/services/exterior/',
  },
  {
    q: '瓦のズレや雨どいが心配',
    photo: 'n-gutter',
    name: '屋根の修繕',
    href: '/services/exterior/#roof',
  },
  {
    q: '駐車場や庭を使いやすくしたい',
    photo: 'i-carport',
    name: '外構・お庭',
    href: '/services/garden/',
  },
];
