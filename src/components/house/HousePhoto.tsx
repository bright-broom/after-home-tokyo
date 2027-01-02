import { portrait } from '@/lib/screen';
import { houseUrl } from './houseUrl';

/** src/assets/house/ の写真。スマホ用の小さい写真（-m）も用意してあるもの。wide- は、家が画面の中ほどに来るよう、右の景色を長くしたもの */
type Scenery = 'wide-day' | 'wide-clean' | 'day' | 'night' | 'out' | 'home' | 'new' | 'old';
/** 家の一部だけを切り抜いた写真。大きさは1つだけ */
export type FloorName = 'pv' | 'roof' | 'f2';

const isFloor = (name: string): name is FloorName => name === 'pv' || name === 'roof' || name === 'f2';

/** src/assets/house/ の写真1枚。軽い AVIF を先に、古いブラウザには WebP を渡す */
export function HousePhoto({
  name,
  className,
  alt = '',
}: {
  name: Scenery | FloorName;
  className?: string;
  alt?: string;
}) {
  return (
    <picture>
      {!isFloor(name) && (
        <>
          <source media={portrait} type="image/avif" srcSet={houseUrl(`${name}-m.avif`)} />
          <source media={portrait} srcSet={houseUrl(`${name}-m.webp`)} />
        </>
      )}
      <source type="image/avif" srcSet={houseUrl(`${name}.avif`)} />
      <img className={className} src={houseUrl(`${name}.webp`)} alt={alt} />
    </picture>
  );
}
