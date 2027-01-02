import { optimize, optimizeAvif, preview } from '@/lib/images';

interface Props {
  name: string;
  alt: string;
  widths: number[];
  sizes: string;
  quality?: number;
  eager?: boolean;
  /** より軽い AVIF も用意する。img が picture に包まれるので、直下の img を指す CSS に注意 */
  avif?: boolean;
}

/** ビルドのときに軽い形式へ変換して出す写真。ブラウザで動く部品の中では使わない */
export async function Photo({ name, alt, widths, sizes, quality, eager = false, avif = false }: Props) {
  const picture = await optimize(name, { widths, sizes, quality });
  const img = (
    <img
      style={{ backgroundImage: await preview(name) }}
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
  if (!avif) return img;
  const modern = await optimizeAvif(name, { widths, sizes });
  return (
    <picture>
      <source type="image/avif" srcSet={modern.srcSet} sizes={sizes} />
      {img}
    </picture>
  );
}
