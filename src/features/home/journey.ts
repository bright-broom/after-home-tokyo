/** 家を画面に留めておく長さ（画面の高さの何倍スクロールするか）。長いと、次へ進めないと感じさせるので、1回の操作で抜けられる長さにする */
export const LENGTH = 0.6;
/** 家がすっかり開いて、名札を読める位置 */
export const OPEN_AT = 0.5;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const part = (at: number, from: number, to: number) => clamp((at - from) / (to - from));
const ease = (value: number) => value * value * (3 - 2 * value);

/** shut は閉じた朝の家、open は開いた家 */
export type Phase = 'shut' | 'open';

/** スクロールした量（画面の高さの何倍か）から、家の開き具合（lift）と、最初の言葉の消え具合（leave）を 0〜1 で出す */
export function sceneAt(at: number) {
  const lift = ease(part(at, 0, 0.46));
  const phase: Phase = lift > 0.85 ? 'open' : 'shut';
  return { phase, lift, leave: part(at, 0, 0.16) };
}

/** 動きを減らす設定の人には、途中を見せず、場面だけを切り替える */
export const stillAt = (at: number) => sceneAt(at < 0.25 ? 0 : OPEN_AT);
