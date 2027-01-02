/** 見出しと説明の組。一覧、表、よくある質問で使う */
export type Pair = [string, string];

/** 写真と言葉の組。CardGrid で同じ大きさに並べる */
export interface Card {
  /** src/assets/ の写真の名前 */
  photo: string;
  alt: string;
  name: string;
  text: string;
  href?: string;
}
/** 幅のある目安。min と max は unit で数える */
export interface Range {
  name: string;
  min: number;
  max: number;
  label: string;
}
