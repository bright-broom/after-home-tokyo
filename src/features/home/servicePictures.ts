import { services } from '@/data/services';
import { optimize, optimizeAvif } from '@/lib/images';
import type { Slide } from './ServiceFlow';

/** 横に流す工事の写真を、ビルドのときにまとめて変換する */
export const serviceSlides = (): Promise<Slide[]> =>
  Promise.all(
    services.map(async ({ photo, ...card }) => {
      const options = { widths: [700, 1100], sizes: '(max-width: 760px) 78vw, 36vw' };
      const [picture, modern] = await Promise.all([optimize(photo, options), optimizeAvif(photo, options)]);
      return { ...card, picture, avif: modern.srcSet };
    }),
  );
