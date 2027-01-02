import type { CSSProperties } from 'react';
import { HousePhoto, type FloorName } from './HousePhoto';
import { houseUrl } from './houseUrl';
import type { Phase } from './journey';
import shape from './houseShape.json';

const descriptions: Record<Phase, string> = {
  shut: '朝日が差す山あいに建つ、太陽光パネルを載せた白い2階建ての家',
  open: '太陽光パネル、屋根、2階、1階に分けて持ち上げた家。室内も見える',
  day: '屋根でつくった電気が、壁の配線を通って蓄電池にたまる朝の家',
  night: '同じ家の夜。窓に明かりがともり、谷の町にも明かりが見える',
  outage: '停電して、家も谷の町も明かりが消えた夜',
  back: '谷の町は暗いまま、この家だけに明かりが戻った夜',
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

// 光を重ねる位置。写真（houseShape.json の width × height）の中の画素で数える
const panel = '905,366 1178,425 1096,535 823,467';
const wire = 'M1228 492 L1220 724 Q1218 744 1246 748';
const battery = 'M1252 826 V756';

/** 光る線。太くぼけた光と、細い芯を重ねる */
const Glow = ({ name, d }: { name: string; d: string }) => (
  <g className={name}>
    <path d={d} pathLength={1} />
    <path d={d} pathLength={1} />
  </g>
);

/** 電気の流れ。昼は屋根から蓄電池へ、停電のあとは蓄電池から家へ */
const Electricity = () => (
  <svg viewBox={`0 0 ${shape.width} ${shape.height}`}>
    <defs>
      <linearGradient id="beam">
        <stop offset="0" stopColor="#ffe2a0" stopOpacity="0" />
        <stop offset="0.5" stopColor="#ffe2a0" stopOpacity="0.85" />
        <stop offset="1" stopColor="#ffe2a0" stopOpacity="0" />
      </linearGradient>
      <clipPath id="panel">
        <polygon points={panel} />
      </clipPath>
    </defs>
    <g clipPath="url(#panel)">
      <rect className="beam" x="560" y="340" width="260" height="220" fill="url(#beam)" />
    </g>
    <Glow name="charge" d={wire} />
    <Glow name="level" d={battery} />
    <Glow name="supply" d={wire} />
  </svg>
);

/** 家と景色の写真の重なり。下から、開いた家、朝、夜、停電、明かりが戻った夜。濃さは stage.css が場面の進み具合で決める */
export function HouseScene({
  phase,
  loaded,
  ready,
  color,
}: {
  phase: Phase;
  loaded: boolean;
  ready: boolean;
  color?: string;
}) {
  return (
    <div className="world" role="img" aria-label={descriptions[phase]}>
      <div className="parts">
        {loaded && (
          <>
            <HousePhoto name="clean" />
            <Paint name="f1" color={color} />
            <i className="dim" />
            <Floor name="f2" color={color} />
            <Floor name="roof" color={color} />
            <Floor name="pv" />
          </>
        )}
      </div>
      <HousePhoto name="day" className="v-day" />
      <i className="sun" />
      {ready && (
        <>
          <HousePhoto name="night" className="v-night" />
          <HousePhoto name="out" className="v-out" />
          <HousePhoto name="home" className="v-home" />
        </>
      )}
      <Paint name="day" color={color} />
      <i className="mist" />
      <i className="mist far" />
      <Electricity />
      {/* 最初だけ、夜から夜明けへ変わる */}
      <HousePhoto name="night" className="v-dawn" />
    </div>
  );
}
