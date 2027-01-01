import { marks } from '@/data/home';

/** 家を、風景の芝の広場に置く。返すのは敷地の中心の位置と、1mあたりの大きさ（px）。高さは、分解しても上が切れないように決める */
export function placeHouse(element: HTMLElement, tall: boolean): [x: number, y: number, unit: number] {
  const { clientWidth: width, clientHeight: height } = element;
  if (tall) {
    const y = (height - 112) * 0.8;
    return [width * 0.5, y, Math.min(width / 16.8, (y - 96) / 14.6)];
  }
  const y = height * 0.775;
  return [width * 0.5, y, Math.min((y - 92) / 14.9, width / 21)];
}

/** 部品の名札を家の左右に並べ、重ならないように下へずらす。points は、家の中の位置を画面上に直したもの */
export function layoutLabels(element: HTMLElement, labels: HTMLElement[], points: [number, number][], tall: boolean) {
  const width = element.clientWidth;
  const [center, , unit] = placeHouse(element, tall);
  const offset = tall ? width / 2 - 14 : Math.min(width / 2 - 205, unit * 8.2 + 200);
  const gap = tall ? 34 : 66;
  for (const side of [-1, 1]) {
    const x = center + side * offset;
    const onSide = marks
      .map((mark, i) => ({ mark, i }))
      .filter(({ mark }) => mark.side === side)
      .toSorted((a, b) => points[a.i][1] - points[b.i][1]);
    let previous = -1e9;
    for (const { i } of onSide) {
      const y = Math.max(points[i][1], previous + gap);
      previous = y;
      labels[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      labels[i].style.setProperty('--len', `${Math.max(0, (points[i][0] - x) * -side).toFixed(1)}px`);
    }
  }
}
