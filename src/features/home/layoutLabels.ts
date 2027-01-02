import { marks } from '@/data/home';
import { isTallScreen } from '@/lib/screen';
import { photoSize } from './photoSize';

/** 部品の名札を家の左右に並べ、重ならないように下へずらす */
export function layoutLabels(element: HTMLElement) {
  const house = element.querySelector<HTMLElement>('.hp')!;
  const labels = [...element.querySelectorAll<HTMLElement>('.marks li')];
  const tall = isTallScreen();
  const width = element.clientWidth;
  const scale = house.offsetWidth / photoSize.width;
  // 家は動かしたり拡大したりするので、画面上の位置ではなく、開いて止まったときの位置から数える
  const left = house.offsetLeft - house.offsetWidth * 0.466;
  const offset = tall ? width / 2 - 14 : Math.min(width / 2 - 205, 610 * scale + 190);
  const gap = tall ? 34 : 66;
  for (const side of [-1, 1]) {
    const x = width / 2 + side * offset;
    const onSide = marks
      .map((mark, i) => ({ at: mark.at, side: mark.side, label: labels[i] }))
      .filter((mark) => mark.side === side)
      .toSorted((a, b) => a.at[1] - b.at[1]);
    let previous = -1e9;
    for (const { at, label } of onSide) {
      const y = Math.max(house.offsetTop + at[1] * scale, previous + gap);
      previous = y;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      label.style.setProperty('--len', `${Math.max(0, (left + at[0] * scale - x) * -side).toFixed(1)}px`);
    }
  }
}
