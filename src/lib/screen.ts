/** スマホや縦長の画面の条件。写真の置き方と、渡す写真の大きさを変える。CSS の @media にも同じ条件を書いている */
export const portrait = '(max-width: 760px), (max-aspect-ratio: 1/1)';
/** portrait に当てはまらない、横長の画面 */
export const landscape = '(min-width: 761px) and (min-aspect-ratio: 1/1)';

/** 動きを減らす設定にしている人には、途中の動きを見せない */
export const prefersStillness = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
