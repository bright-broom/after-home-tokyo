/** 家を開いてから停電の夜までに、画面の高さの何倍スクロールするか */
export const LENGTH = 2.8;
/** 家がすっかり開いて、名札を読める位置（画面の高さの何倍か） */
export const OPEN_AT = 0.85;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const part = (at: number, from: number, to: number) => clamp((at - from) / (to - from));
const ease = (value: number) => value * value * (3 - 2 * value);

export type Phase = 'shut' | 'open' | 'film';

/** スクロールした量（画面の高さの何倍か）から、各場面の進み具合を 0〜1 で出す */
export function sceneAt(at: number) {
  const house = ease(part(at, 0.04, 0.68));
  const gate = ease(part(at, 1.02, 1.62));
  const phase: Phase = gate > 0 ? 'film' : house > 0.9 ? 'open' : 'shut';
  return {
    phase,
    /** 家の開き具合 */
    house,
    /** 2階の窓が、画面いっぱいに広がる具合 */
    gate,
    /** 昼の電気が、屋根から蓄電池へ届くまで */
    charge: part(at, 1.5, 1.88),
    night: ease(part(at, 1.92, 2.12)),
    outage: part(at, 2.2, 2.23),
    /** 蓄電池の電気が、家へ上っていくまで */
    supply: part(at, 2.38, 2.52),
    light: ease(part(at, 2.5, 2.6)),
    /** いま出す言葉（昼、停電、明かりが戻る） */
    caption: at < 1.98 ? 0 : at < 2.38 ? 1 : 2,
  };
}

/** 動きを減らす設定の人には、途中を見せず、場面だけを切り替える */
export const stillAt = (at: number) =>
  sceneAt([0, OPEN_AT, 1.9, 2.3, LENGTH][[0.4, 1.3, 2.1, 2.45].filter((edge) => at >= edge).length]);

type Point = readonly [x: number, y: number];

/** 窓の四隅から画面の四隅まで、gate の割合だけ広げた形（clip-path） */
export function gateShape(corners: readonly Point[], width: number, height: number, gate: number) {
  const ends: Point[] = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ];
  const points = corners.map(([x, y], i) => {
    const [endX, endY] = ends[i];
    return `${(x + (endX - x) * gate).toFixed(1)}px ${(y + (endY - y) * gate).toFixed(1)}px`;
  });
  return `polygon(${points.join(', ')})`;
}
