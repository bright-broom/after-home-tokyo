import { useState } from 'react';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { UiProvider } from '@/components/ui/UiProvider';
import { wallColors } from '@/data/wall-colors';
import type { Picture } from '@/lib/images';

/** はじめに選んでおく色（空） */
const initial = 17;

/** 外壁の色を選ぶと、壁が透けた写真の後ろの色が変わる */
export function WallColor({ picture }: { picture: Picture }) {
  const [index, setIndex] = useState(initial);
  const [name, hex] = wallColors[index];
  return (
    <UiProvider>
      <section className="wall" aria-label="外壁の色を選ぶ">
        <div className="p" style={{ background: hex }}>
          <img
            src={picture.src}
            srcSet={picture.srcSet}
            sizes="(max-width: 760px) 100vw, 58vw"
            width={1500}
            height={1200}
            loading="lazy"
            decoding="async"
            alt={`外壁を「${name}」にした住宅模型`}
          />
        </div>
        <div className="c">
          <div>
            <h2 className="label">外壁の色を選ぶ</h2>
            <p className="name" aria-live="polite">
              {name}
            </p>
          </div>
          <div>
            <ColorSwatches label="外壁の色" colors={wallColors} selected={index} onChange={setIndex} />
            <p className="note">
              実際のご提案では、ご自宅の画像に69色を当てはめてご確認いただけます。この画面の色は見本です。
            </p>
          </div>
        </div>
      </section>
    </UiProvider>
  );
}
