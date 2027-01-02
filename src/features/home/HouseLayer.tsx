import type { CSSProperties } from 'react';
import { photoSize } from './photoSize';

type Floor = 'f1' | 'f2' | 'roof' | 'pv' | 'shut';

// 写真は、分解した形で階ごとに切り分けてある。閉じるときは、この変形で元の位置へ下ろす（a b c d と、移動の画素）
const down: Partial<Record<Floor, [number, number, number, number, number, number]>> = {
  pv: [0.92353, 0.06527, -0.01038, 0.92428, 65.19, 428.8],
  roof: [0.94968, 0.02059, -0.01659, 0.96176, 44.72, 359.18],
  f2: [0.96911, 0.00128, 0.00542, 1.00338, 17.43, 206.47],
};

const lowered = (floor: Floor) => {
  const matrix = down[floor];
  if (!matrix) return undefined;
  const [a, b, c, d, x, y] = matrix;
  const percent = (value: number, size: number) => `${((value / size) * 100).toFixed(3)}%`;
  // 開き具合（--house）に合わせて、home.css が元の位置と持ち上げた位置のあいだを動かす
  return {
    '--a': a - 1,
    '--b': b,
    '--c': c,
    '--d': d - 1,
    '--dx': percent(x, photoSize.width),
    '--dy': percent(y, photoSize.height),
  } as CSSProperties;
};

/** 家の写真の1階分。mask は外壁だけの形で、paint の色をそこに重ねる */
export function HouseLayer({
  photo,
  floor,
  mask,
  paint,
}: {
  photo: string;
  floor: Floor;
  mask?: string;
  paint?: string;
}) {
  const shape = `url(/house/${mask}.webp)`;
  return (
    <div className={`ly l-${floor}`} style={lowered(floor)}>
      <picture>
        <source type="image/avif" srcSet={`/house/${photo}.avif`} />
        <img src={`/house/${photo}.webp`} width={photoSize.width} height={photoSize.height} alt="" />
      </picture>
      {mask && paint && <i style={{ backgroundColor: paint, maskImage: shape, WebkitMaskImage: shape }} />}
    </div>
  );
}
