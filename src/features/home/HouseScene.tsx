import type { CSSProperties } from 'react';
import { HousePhoto, type FloorName } from '@/components/house/HousePhoto';
import { houseUrl } from '@/components/house/houseUrl';
import type { Phase } from './journey';
import shape from '@/components/house/houseShape.json';

const descriptions: Record<Phase, string> = {
  shut: '朝日が差す山あいに建つ、太陽光パネルを載せた白い2階建ての家',
  open: '太陽光パネル、屋根、2階、1階に分けて持ち上げた家。室内も見える',
};

/** 外壁だけの形に、選んだ色を重ねる */
function Paint({ name, color }: { name: 'f1' | 'f2' | 'roof' | 'day'; color?: string }) {
  if (!color) return null;
  const mask = `url(${houseUrl(`m-${name}.webp`)})`;
  return <i className={`paint p-${name}`} style={{ backgroundColor: color, maskImage: mask, WebkitMaskImage: mask }} />;
}

/** 持ち上がる階。写真から切り抜いた部分だけの画像を、元の位置に重ねる */
function Floor({ name, color }: { name: FloorName; color?: string }) {
  const { left, top, width, rise } = shape.floors[name];
  return (
    <div
      className={`floor ${name}`}
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, '--rise': rise } as CSSProperties}
    >
      <HousePhoto name={name} />
      {name !== 'pv' && <Paint name={name} color={color} />}
    </div>
  );
}

/** 家と景色の写真の重なり。下に開いた家、上に閉じた朝の家。濃さは stage.css が場面の進み具合で決める */
export function HouseScene({ phase, loaded, color }: { phase: Phase; loaded: boolean; color?: string }) {
  return (
    <div className="world" role="img" aria-label={descriptions[phase]}>
      <div className="parts">
        {loaded && (
          <>
            <HousePhoto name="wide-clean" className="wide" />
            <Paint name="f1" color={color} />
            <i className="dim" />
            <Floor name="f2" color={color} />
            <Floor name="roof" color={color} />
            <Floor name="pv" />
          </>
        )}
      </div>
      <HousePhoto name="wide-day" className="v-day wide" />
      <Paint name="day" color={color} />
    </div>
  );
}
