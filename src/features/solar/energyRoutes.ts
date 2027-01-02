import type { PowerMode } from '@/data/solar';

/** 道すじを数える座標。断面の写真（s-section）と同じ縦横の比にしている */
export const view = { width: 681, height: 382 };

const always: PowerMode[] = ['day', 'night', 'outage'];
const charge = '#ffd254';
const discharge = '#55f876';
const home = '#42ddff';

export interface Route {
  d: string;
  color: string;
  modes: PowerMode[];
  /** 蓄電池につながる太い流れ。粒を大きく、間を詰めて描く */
  main?: boolean;
}

/** 写真の中の機器と部屋を結ぶ道すじ。向きは電気の流れる向き */
export const routes: Route[] = [
  // 屋根のパネルから、外壁のパワコンへ
  {
    d: 'M392 89 L430 82 L465 124 L548 140 Q557 142 557 151 L557 258 Q557 264 566 264 L572 264',
    color: charge,
    modes: ['day'],
  },
  // パワコンと蓄電池のあいだ。昼はためる向き、夜と停電のときは使う向き
  {
    d: 'M572 264 L572 277 Q572 282 566 282 L500 282 Q494 282 494 288 L494 314',
    color: charge,
    modes: ['day'],
    main: true,
  },
  {
    d: 'M494 314 L494 288 Q494 282 500 282 L566 282 Q572 282 572 277 L572 264',
    color: discharge,
    modes: ['night', 'outage'],
    main: true,
  },
  // パワコンから分電盤、そこから各部屋へ
  { d: 'M572 264 L551 264 L551 234 Q551 226 543 226 L522 226', color: home, modes: always },
  { d: 'M522 226 L522 221 L281 221 Q274 221 274 228 L274 239', color: home, modes: always },
  { d: 'M522 226 L522 154 Q522 149 516 149 L280 149 Q274 149 274 155 L274 167', color: home, modes: always },
  { d: 'M522 154 L496 154 L496 166', color: home, modes: always },
  { d: 'M446 221 L446 241', color: home, modes: always },
  { d: 'M403 221 L403 254 L411 254 L411 276', color: home, modes: always },
  // 2階の台所とエコキュートは、停電のときは止まる想定
  { d: 'M418 149 L418 168', color: home, modes: ['day', 'night'] },
  { d: 'M522 226 L538 226 L538 306 Q538 310 546 310 L566 310', color: home, modes: ['day', 'night'] },
];
