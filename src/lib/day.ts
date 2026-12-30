const c = (x: number) => Math.max(0, Math.min(1, x));
type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as RGB;
export const jumps = [['朝', 7, false], ['昼', 12, false], ['夕方', 17, false], ['夜', 21, false], ['停電', 20, true]] as const;

/** 時刻 t（6〜24）と停電かどうかから、画面に出すものを決める */
export function dayAt(t: number, out: boolean) {
  const morning = c((10 - t) / 2.6), evening = c((t - 14.5) / 2.3), night = c((t - 17.4) / 2), sun = t < 17.5;
  const h = Math.floor(t) % 24, m = Math.round((t % 1) * 60);
  let bg: RGB = mix([244, 245, 246], [236, 232, 228], morning);
  bg = mix(bg, [220, 202, 198], evening); bg = mix(bg, [18, 27, 51], night);
  const say = out
    ? (sun ? '停電しても、発電した電気と蓄電池の電気を使えます。使える範囲は機種によって異なります。' : '停電しても、昼にためた電気で冷蔵庫や照明を使えます。使える範囲は機種によって異なります。')
    : t < 9 ? '日が昇ると発電が始まり、まず家で使う電気に回ります。' : t < 15.5 ? '使いきれない電気を蓄電池にためます。さらに余った分は売電します。' : t < 21 ? '日が傾いたら、昼にためた電気を使い始めます。' : 'ためた電気で足りない分は、電力会社から買います。';
  return {
    clock: `${h}:${String(m).padStart(2, '0')}`, say, bg: `rgb(${bg.join(' ')})`, ink: night > 0.42 ? '#ffffff' : '#14171a',
    layers: { noon: morning >= 1 || evening >= 1 ? 0 : 1, morning, evening: night >= 1 ? 0 : evening, night },
    flows: [
      ['発電中', sun], ['蓄電中', t >= 9 && t < 15.5], ['蓄電池を使用中', t >= 15.5 || (out && t < 9)],
      ['売電中', !out && t >= 10.5 && t < 15], ['買電中', !out && (t < 8 || t >= 21)],
    ] as [string, boolean][],
  };
}
