import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

// ビルドのときだけ動く。ブラウザで動く部品からは読み込まず、結果の Picture を渡す

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/*.{webp,jpg}', { eager: true });
const byName = new Map(Object.entries(files).map(([path, file]) => [path.replace(/^.*\/|\.\w+$/g, ''), file.default]));

/** 変換した画像。そのまま img に渡せる */
export interface Picture {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}
export interface PictureOptions {
  widths?: number[];
  sizes?: string;
  width?: number;
  quality?: number;
}

/** src/assets の画像を、画面の幅に合う大きさと軽い形式に変換する。name は拡張子を除いたファイル名 */
export async function optimize(name: string, options: PictureOptions = {}): Promise<Picture> {
  const source = byName.get(name);
  if (!source) throw new Error(`画像がありません: ${name}`);
  const result = await getImage({ src: source, ...options });
  return {
    src: result.src,
    srcSet: result.srcSet.attribute,
    width: Number(result.attributes.width),
    height: Number(result.attributes.height),
  };
}
