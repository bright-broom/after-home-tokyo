import { optimize } from '@/lib/images';

interface Props {
  name: string;
  alt: string;
  widths: number[];
  sizes: string;
  quality?: number;
  eager?: boolean;
}

/** ビルドのときに軽い形式へ変換して出す写真。ブラウザで動く部品の中では使わない */
export async function Photo({ name, alt, widths, sizes, quality, eager = false }: Props) {
  const picture = await optimize(name, { widths, sizes, quality });
  return (
    <img
      src={picture.src}
      srcSet={picture.srcSet}
      sizes={sizes}
      width={picture.width}
      height={picture.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      // ページの入口の写真は、ほかの画像より先に読む
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  );
}
