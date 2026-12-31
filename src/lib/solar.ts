// かんたん発電試算。数字の出どころは画面の「計算の前提」に書く。変えるときは画面の文と tests/solar.test.ts も合わせる
/** 1kWあたりの年間発電量（kWh）。環境省 令和元年度再エネ導入ポテンシャル調査の県庁所在地の値（南向き、損失を見込んだもの） */
export const areas = { 東京都: 1134, 神奈川県: 1208, 埼玉県: 1198, 千葉県: 1188, 群馬県: 1240, 栃木県: 1188, 茨城県: 1192 } as const;
/** 1か月の電気代の平均（円）。総務省 家計調査 2025年 */
export const bills = { '1人': 7337, '2人': 12144, '3人': 13915, '4人': 13928, '5人': 15665, '6人以上': 17322 } as const;
export type Area = keyof typeof areas;
export type People = keyof typeof bills;
/** 電気の目安単価（全国家庭電気製品公正取引協議会、税込）と、2026年度の住宅用の売電価格 */
export const price = { buy: 31, sellFirst: 24, sellLater: 8.3 } as const;

export interface Input { area: Area; bill: number; kw: number; battery: number }
export interface Result { made: number; used: number; sold: number; saved: number; sellFirst: number; sellLater: number }

export function estimate({ area, bill, kw, battery }: Input): Result | null {
  if (![bill, kw, battery].every(Number.isFinite) || bill <= 0 || bill > 200_000 || kw <= 0 || battery < 0) return null;
  const need = (bill * 12) / price.buy, made = areas[area] * kw;
  // 昼にそのまま使うのは発電の3割。ただし家で使う電気の4割を超えない
  const day = Math.min(made * 0.3, need * 0.4);
  // 蓄電池は年300回分を夜に使う。家で使う電気の9割を超えない
  const night = Math.max(0, Math.min(made - day, battery * 300, need * 0.9 - day));
  const used = day + night, sold = made - used;
  return { made, used, sold, saved: used * price.buy, sellFirst: sold * price.sellFirst, sellLater: sold * price.sellLater };
}

/** クーリング・オフの最終日。書面を受け取った日を1日目として8日目 */
export function lastDay(received: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(received);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCMonth() !== +m[2] - 1) return null;
  d.setUTCDate(d.getUTCDate() + 7);
  return d;
}
