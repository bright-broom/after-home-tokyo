export type Point3 = [x: number, y: number, z: number];
export type Part = 'roof' | 'wall' | 'solar' | 'garden';
export interface House {
  set(p: Part, on: boolean, now?: boolean): void;
  paint(hex: string): void;
  open(on: boolean, now?: boolean): void;
  onFrame(f: (at: [number, number][], open: number) => void): void;
  dispose(): void;
}
/** 広い風景の中に置くときの指定。place は、敷地の中心を置く画面上の位置と、1mあたりの大きさ（px） */
export interface Grand {
  yaw: number;
  tilt: number;
  place: () => [number, number, number];
  marks: { at: [number, number, number]; up: number }[];
}
/** 屋根だけに寄った場面の指定。view は横の角度、高さの角度、近さ、見る高さ。time はパネルを載せる秒数 */
export interface CloseUp {
  view: [number, number, number, number];
  at: [number, number];
  time: number;
}
/** small は、スマホなど縦長の画面のとき。closeUp と grand は、どちらか片方を渡す */
export interface HouseOptions {
  small: boolean;
  closeUp?: CloseUp;
  grand?: Grand;
}
