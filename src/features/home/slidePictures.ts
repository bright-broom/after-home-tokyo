import { slides } from '@/data/slides';
import { optimize, optimizeAvif } from '@/lib/images';
import type { Slide } from './BusinessSlides';

/** スマホでは写真を縦長の枠に切り抜くので、枠の幅より大きい写真が要る */
const sizes = '(max-width: 760px) 215vw, 82vw';

/** 大きく見せる事業の写真を、ビルドのときにまとめて変換する */
export const slidePictures = (): Promise<Slide[]> =>
  Promise.all(
    slides.map(async ({ photo, ...card }) => {
      const options = { widths: [900, 1672], sizes };
      const [picture, modern] = await Promise.all([optimize(photo, options), optimizeAvif(photo, options)]);
      return { ...card, picture: { ...picture, sizes }, avif: modern.srcSet };
    }),
  );
