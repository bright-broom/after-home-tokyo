// 工事の一覧と、それぞれの詳細ページ
import type { Card, Range } from './types';

/** 承っている工事の種類。会社案内の数にも使う */
export const kinds = [
  '太陽光・蓄電池',
  'エコキュート・オール電化',
  'オール浄水・UFB',
  '外壁リフォーム',
  '屋根の修繕',
  '外構・お庭',
  '内装',
  '水まわり',
] as const;

/** トップとサービスのページに、同じ並びで出す */
export const services: Card[] = [
  {
    photo: 'i-wsolar',
    alt: '屋根に太陽光パネルを載せた白い住宅',
    name: '太陽光・蓄電池',
    text: '電気をつくって、ためて、停電にも備えます。',
    href: '/solar/',
  },
  {
    photo: 'i-paint',
    alt: '足場の上で外壁を白く塗り替える職人',
    name: '外壁・屋根',
    text: '塗り替え、張り替え、ふき替え、雨どいの修理。',
    href: '/services/exterior/',
  },
  {
    photo: 'i-living',
    alt: '木の柱と白い壁の、庭の緑が見えるリビングダイニング',
    name: '内装・水まわり',
    text: '壁紙、床、間取り、キッチン、お風呂、トイレ。',
    href: '/services/interior/',
  },
  {
    photo: 'n-turf',
    alt: '人工芝と木のデッキがある住宅の庭',
    name: '外構・お庭',
    text: 'カーポート、フェンス、人工芝、砂利敷き。',
    href: '/services/garden/',
  },
  {
    photo: 'i-heat',
    alt: '外壁の横に並ぶ蓄電池とエコキュート',
    name: '給湯・電化',
    text: 'エコキュート、IH、オール電化への切り替え。',
    href: '/services/energy/',
  },
  {
    photo: 'i-tap',
    alt: '台所の水栓からコップに水をくむ手元',
    name: '浄水・UFB',
    text: '家じゅうで使う水の残留塩素を減らします。',
    href: '/services/energy/#water',
  },
];

export const business: Card[] = [
  {
    photo: 'i-factory',
    alt: '屋根に太陽光パネルを並べた工場',
    name: '法人のご相談',
    text: '産業用太陽光、系統用蓄電池、電力契約の見直し。',
    href: '/business/',
  },
  {
    photo: 'i-land',
    alt: '山あいの土地に並ぶ太陽光パネル',
    name: '土地の活用',
    text: '使っていない土地の太陽光、蓄電所としての活用。',
    href: '/land/',
  },
];

export interface ServiceDetail {
  name: string;
  /** いちばん上の写真。position は、切り抜くときに残す位置 */
  hero: { photo: string; alt: string; position?: string };
  lead: string;
  groups: { id?: string; name: string; text: string; cards: Card[] }[];
  /** 図にする目安。max は目盛りの右端 */
  ranges: { name: string; note: string; unit: string; max: number; items: Range[] }[];
}

export const exterior: ServiceDetail = {
  name: '外壁・屋根',
  hero: {
    photo: 'g-home',
    alt: '高台に建つ、白い塗り壁と木の家。手前に木のデッキと庭、奥に街並みが見える',
    position: '80% 60%',
  },
  lead: '塗り替えから張り替え、ふき替えまで。材料の種類と傷み具合に合わせてご提案します。',
  groups: [
    {
      name: '外壁の工事',
      text: '小さなひび割れの補修だけでも承ります。',
      cards: [
        {
          photo: 'i-paint',
          alt: '足場の上で外壁を白く塗り替える職人',
          name: '塗り替え',
          text: '洗浄と乾燥のあと、3回塗ります。',
        },
        {
          photo: 'n-crack',
          alt: '白い外壁のひび割れを、ヘラで埋める手元',
          name: '目地とひび割れの補修',
          text: '雨水が入る前に、すき間を埋めます。',
        },
        {
          photo: 'n-siding',
          alt: '足場の上で、濃いグレーの金属の外壁材を張る職人',
          name: 'サイディングの張り替え',
          text: '窯業系と金属系から選べます。',
        },
      ],
    },
    {
      id: 'roof',
      name: '屋根の工事',
      text: '工事前後の写真を報告書にしてお渡しします。台風や地震のあとの緊急点検も承ります。',
      cards: [
        {
          photo: 'n-tile',
          alt: '屋根の上で、ずれた瓦を直す職人の手元',
          name: '瓦のズレ・割れの補修',
          text: '傷んだところだけを直します。',
        },
        {
          photo: 'i-newroof',
          alt: 'ふき替えた濃いグレーの金属屋根と雨どい',
          name: '塗装、カバー工法、ふき替え',
          text: '屋根材と下地の状態で選びます。',
        },
        {
          photo: 'n-gutter',
          alt: '新しい黒い雨どいと、木の軒裏を見上げたところ',
          name: '雨どいの修理',
          text: '傾き、外れ、割れを直します。',
        },
      ],
    },
  ],
  ranges: [
    {
      name: '塗り替えの目安',
      note: '外壁材によって変わります。',
      unit: '年',
      max: 12,
      items: [
        { name: '窯業系サイディング', min: 5, max: 8, label: '5〜8年' },
        { name: 'モルタル', min: 6, max: 10, label: '6〜10年' },
        { name: '木板', min: 5, max: 10, label: '5〜10年' },
      ],
    },
    {
      name: '工事の日数の目安',
      note: '一般的な戸建ての場合です。天候と家の状態で変わります。',
      unit: '日',
      max: 21,
      items: [
        { name: '外壁の塗り替え', min: 10, max: 21, label: '10日〜3週間' },
        { name: '目地とひび割れの補修', min: 1, max: 7, label: '1日〜1週間' },
        { name: '屋根の塗装', min: 7, max: 14, label: '1〜2週間' },
        { name: '屋根のカバー工法、ふき替え', min: 7, max: 21, label: '1〜3週間' },
      ],
    },
  ],
};

export const interior: ServiceDetail = {
  name: '内装・水まわり',
  hero: { photo: 'p-room', alt: '大きな窓から庭の緑が見える、白と木のキッチンとダイニング' },
  lead: '1部屋の壁紙の張り替えから、間取りの変更まで。1か所だけでも、まとめてでも構いません。',
  groups: [
    {
      name: '部屋の工事',
      text: '間取りの変更は、柱と壁の役割を調べ、動かせる範囲を確かめてからご提案します。',
      cards: [
        {
          photo: 'i-paper',
          alt: '部屋の壁に白い壁紙を張る職人',
          name: '壁紙の張り替え',
          text: '1部屋から承ります。',
        },
        {
          photo: 'n-floor',
          alt: '淡い木の床板を張り替えている途中の部屋',
          name: '床の張り替え、重ね張り',
          text: '今の床の状態を見て選びます。',
        },
        {
          photo: 'i-living',
          alt: '木の柱と白い壁の、庭の緑が見えるリビングダイニング',
          name: '間取りの変更',
          text: '部屋をつなげる、分ける。',
        },
        {
          photo: 'n-closet',
          alt: '淡い木の扉が壁いっぱいに並ぶ収納',
          name: '建具、収納の交換',
          text: '使い方と広さに合わせます。',
        },
      ],
    },
    {
      id: 'bath',
      name: '水まわりの工事',
      text: '見えないところの配管の傷みも、交換のときに一緒に確かめます。',
      cards: [
        {
          photo: 'i-kitchen',
          alt: '白い扉とステンレスの天板のキッチン',
          name: 'キッチンの交換',
          text: 'IHへの切り替えも一緒にできます。',
        },
        {
          photo: 'i-bath',
          alt: '白い浴槽と淡い木目の壁の浴室',
          name: 'お風呂の交換',
          text: '手すりの位置もご相談ください。',
        },
        {
          photo: 'n-wash',
          alt: '白い洗面台と丸い鏡、淡い木の棚がある洗面所',
          name: '洗面所の交換',
          text: '収納も合わせて見直せます。',
        },
        {
          photo: 'n-toilet',
          alt: '白い壁と淡い木の、明るいトイレ',
          name: 'トイレの交換',
          text: '床と壁紙の張り替えも一緒にできます。',
        },
      ],
    },
  ],
  ranges: [],
};

export const garden: ServiceDetail = {
  name: '外構・お庭',
  hero: {
    photo: 'p-yard',
    alt: '石のアプローチが木の玄関ドアへ続き、両側に緑が茂る玄関まわり',
    position: '60% 60%',
  },
  lead: '駐車場、庭、敷地の境界まわりを整えます。外壁や設備の工事と同時にご相談いただけます。',
  groups: [
    {
      name: '外構の工事',
      text: 'ご予算に合わせて、複数の案をお出しします。',
      cards: [
        {
          photo: 'i-carport',
          alt: '駐車場に設置したカーポートと横格子のフェンス',
          name: 'カーポートの設置',
          text: '車の台数と敷地に合わせます。',
        },
        {
          photo: 'n-fence',
          alt: '敷地の境に立つ、木目の横格子のフェンスと植栽',
          name: 'フェンスの設置',
          text: '目隠しと境界を整えます。',
        },
        {
          photo: 'n-turf',
          alt: '人工芝と木のデッキがある住宅の庭',
          name: '人工芝',
          text: '草むしりと水やりの手間を減らします。',
        },
        {
          photo: 'n-gravel',
          alt: '住宅の脇に敷いた灰色の砂利と飛び石',
          name: '砂利敷き、整地',
          text: '家のまわりを歩きやすくします。',
        },
      ],
    },
  ],
  ranges: [],
};

export const energy: ServiceDetail = {
  name: '給湯・浄水',
  hero: { photo: 'i-heat', alt: '外壁の横に並ぶ蓄電池とエコキュート', position: '50% 55%' },
  lead: '給湯とキッチンの熱源を電気に切り替える工事と、家じゅうの水を浄水する工事です。',
  groups: [
    {
      name: '給湯・電化の工事',
      text: 'オール電化に切り替えると、ガスの基本料金がなくなります。電気の容量が足りない場合は、別途工事が必要です。',
      cards: [
        {
          photo: 'i-heat',
          alt: '外壁の横に並ぶ蓄電池とエコキュート',
          name: 'エコキュートの設置・交換',
          text: '点検と水抜きは、半年から1年に一度です。',
        },
        {
          photo: 'n-ih',
          alt: '白いキッチンに組み込んだ黒いIHクッキングヒーター',
          name: 'IHクッキングヒーターの設置・交換',
          text: '直火を使わなくなります。',
        },
      ],
    },
    {
      id: 'water',
      name: '浄水の工事',
      text: '給水の元に装置を取り付け、台所、洗面、浴室、洗濯で使う水の残留塩素を減らします。',
      cards: [
        {
          photo: 'i-wwater',
          alt: '住宅の外壁の脇に取り付けた浄水の装置',
          name: 'オール浄水システム「Living Plus」',
          text: 'フィルターの交換は2年に一度です。',
        },
        {
          photo: 'i-tap',
          alt: '台所の水栓からコップに水をくむ手元',
          name: 'UFB（ウルトラファインバブル）装置',
          text: '設置後と交換後に水質を検査します。',
        },
      ],
    },
  ],
  ranges: [
    {
      name: '工事の日数の目安',
      note: '家の状態で変わります。',
      unit: '日',
      max: 3,
      items: [
        { name: 'エコキュート、IH', min: 1, max: 2, label: '1〜2日' },
        { name: 'オール浄水', min: 0, max: 1, label: '1日ほど' },
      ],
    },
  ],
};
