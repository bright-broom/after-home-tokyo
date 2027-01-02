import type { Card } from './types';

// トップの、大きな写真で1枚ずつ見せる事業の紹介
export const slidesHead = {
  label: 'OUR BUSINESS',
  /** 幅が足りないときは、この区切りで折り返す */
  title: ['暮らしから、', 'エネルギーの未来へ'],
  note: '住宅リフォーム・エネルギー事業',
};

/** note は写真の上に付ける札。まだ実績のない事業だと分かるようにする */
export const slides: (Card & { href: string; note?: string })[] = [
  {
    photo: 's-solar',
    alt: '夕暮れの、屋根に太陽光パネル、外壁の横に蓄電池がある住宅',
    name: '太陽光・蓄電池',
    text: '自宅で電気をつくり、蓄え、使う。',
    href: '/solar/',
  },
  {
    photo: 's-wall',
    alt: '木の軒裏と黒い雨どい、灰色の外壁に木漏れ日が当たる住宅',
    name: '外壁・屋根',
    text: '大切な住まいを、長く、美しく。',
    href: '/services/exterior/',
  },
  {
    photo: 's-interior',
    alt: '木の天井と石のカウンターがあるキッチンとダイニング',
    name: '内装・水まわり',
    text: '毎日を、もっと心地よく。',
    href: '/services/interior/',
  },
  {
    photo: 's-garden',
    alt: '石のアプローチと植栽に明かりがともる玄関まわり',
    name: '外構・お庭',
    text: '住まいと外の空間を、豊かにつなぐ。',
    href: '/services/garden/',
  },
  {
    photo: 's-industrial',
    alt: '屋根一面に太陽光パネルを載せた物流倉庫',
    name: '産業用太陽光事業',
    text: '企業のエネルギー活用を、次のステージへ。',
    href: '/business/industrial-solar/',
    note: '今後の事業構想 · イメージ',
  },
  {
    photo: 's-grid',
    alt: '山あいの土地に並ぶ、コンテナ型の系統用蓄電池',
    name: '系統用蓄電池開発事業',
    text: '再生可能エネルギーを支える、新たな基盤へ。',
    href: '/business/energy-storage/',
    note: '今後の事業構想 · イメージ',
  },
];
