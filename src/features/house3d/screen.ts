/** スマホや縦長の画面。写真と3Dの置き方を変える */
export const isTallScreen = () => innerWidth <= 760 || innerWidth < innerHeight;
/** 動きを減らす設定にしている人には、途中の動きを見せない */
export const prefersStillness = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
