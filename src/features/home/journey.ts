/** 家を開いてから、停電の夜に明かりが戻るまでに、画面の高さの何倍スクロールするか */
export const LENGTH = 3.3;
/** 家がすっかり開いて、名札を読める位置（画面の高さの何倍か） */
export const OPEN_AT = 0.9;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const part = (at: number, from: number, to: number) => clamp((at - from) / (to - from));
const ease = (value: number) => value * value * (3 - 2 * value);

/** shut は閉じた朝の家、open は開いた家、day〜back は太陽光の場面 */
export type Phase = 'shut' | 'open' | 'day' | 'night' | 'outage' | 'back';

const phaseAt = (at: number, lift: number): Phase => {
  if (at >= 2.78) return 'back';
  if (at >= 2.45) return 'outage';
  if (at >= 2.08) return 'night';
  if (at >= 1.5) return 'day';
  return lift > 0.85 ? 'open' : 'shut';
};

/** スクロールした量（画面の高さの何倍か）から、各場面の進み具合を 0〜1 で出す */
export function sceneAt(at: number) {
  const lift = ease(part(at, 0.04, 0.72)) - ease(part(at, 1.12, 1.58));
  return {
    phase: phaseAt(at, lift),
    /** 家の開き具合 */
    lift,
    /** 最初の言葉が消えるまで */
    leave: part(at, 0.02, 0.26),
    /** 昼の電気が、屋根から蓄電池へ届くまで */
    charge: part(at, 1.55, 1.98),
    night: ease(part(at, 1.98, 2.3)),
    /** 町ごと明かりが消える。停電なので、一瞬で切り替える */
    outage: part(at, 2.45, 2.47),
    /** 蓄電池の電気が、家へ上っていくまで */
    supply: part(at, 2.64, 2.8),
    /** この家だけに明かりが戻る */
    back: ease(part(at, 2.78, 2.9)),
    /** 太陽光の場面の中での位置。目盛りに使う */
    clock: part(at, 1.5, 2.95),
  };
}

/** 動きを減らす設定の人には、途中を見せず、場面だけを切り替える */
export const stillAt = (at: number) => {
  const stops = [0, OPEN_AT, 1.98, 2.4, 2.55, LENGTH];
  return sceneAt(stops[[0.4, 1.35, 2.1, 2.47, 2.75].filter((edge) => at >= edge).length]);
};
