import { useState } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { HousePhoto } from '@/components/house/HousePhoto';
import shape from '@/components/house/houseShape.json';
import { UiProvider } from '@/components/ui/UiProvider';
import { powerNote, powerSteps } from '@/data/solar';

type Step = (typeof powerSteps)[number]['id'];

// 光を重ねる位置。写真（houseShape.json の width × height）の中の画素で数える
const wire = 'M1228 492 L1220 724 Q1218 744 1246 748';
const battery = 'M1252 826 V756';

/** 光る線。太くぼけた光と、細い芯を重ねる */
const Glow = ({ name, d }: { name: string; d: string }) => (
  <g className={name}>
    <path d={d} pathLength={1} />
    <path d={d} pathLength={1} />
  </g>
);

/** 電気の流れ。昼は屋根から蓄電池へ、停電のあとは蓄電池から家へ。どれを光らせるかは solar.css が決める */
const Electricity = () => (
  <svg viewBox={`0 0 ${shape.width} ${shape.height}`}>
    <Glow name="charge" d={wire} />
    <Glow name="level" d={battery} />
    <Glow name="supply" d={wire} />
  </svg>
);

/** 昼、夜、停電、復帰を、押して切り替えながら見比べる */
export function PowerDay() {
  const [step, setStep] = useState<Step>('day');
  const now = powerSteps.find((item) => item.id === step)!;
  return (
    <UiProvider>
      <div className="power">
        <div className={`power-view at-${step}`} role="img" aria-label={now.alt}>
          <div>
            <HousePhoto name="day" />
            <HousePhoto name="night" className="v-night" />
            <HousePhoto name="out" className="v-out" />
            <HousePhoto name="home" className="v-home" />
            <Electricity />
          </div>
        </div>
        <ToggleButtonGroup
          className="power-steps"
          aria-label="見る場面"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[step]}
          onSelectionChange={([key]) => key !== undefined && setStep(key as Step)}
        >
          {powerSteps.map((item) => (
            <ToggleButton key={item.id} id={item.id}>
              <strong>{item.name}</strong>
              <span>{item.text}</span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <p className="now" aria-hidden="true">
          {now.text}
        </p>
        <p className="small">{powerNote}</p>
      </div>
    </UiProvider>
  );
}
