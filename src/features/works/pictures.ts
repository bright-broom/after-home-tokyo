import { works } from '@/data/works';
import { optimize, type Picture } from '@/lib/images';

export type WorkPictures = Record<string, Picture>;

/** 施工例の写真を、ビルドのときにまとめて変換する */
export async function workPictures(): Promise<WorkPictures> {
  const entries = works.map(
    async (work) => [work.image, await optimize(work.image, { widths: [640, 1235], sizes: '100vw' })] as const,
  );
  return Object.fromEntries(await Promise.all(entries));
}
