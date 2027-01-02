import { useMemo, useRef, useState } from 'react';
import { Button, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { UiProvider } from '@/components/ui/UiProvider';
import { powerLegend, powerModes, powerNote, type PowerMode } from '@/data/solar';
import type { Picture } from '@/lib/images';
import { useEnergy } from './useEnergy';

interface Props {
  picture: Picture;
  avif: string;
  sizes: string;
}

/** 昼間、夜間、停電時の電気の流れを、家の断面の上で見比べる */
export function EnergyFlow({ picture, avif, sizes }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<PowerMode>('day');
  const [lines, setLines] = useState(true);
  const [playing, setPlaying] = useState(true);
  const state = useMemo(() => ({ mode, lines, playing }), [mode, lines, playing]);
  useEnergy(canvas, state);
  const now = powerModes.find(({ id }) => id === mode)!;

  return (
    <UiProvider>
      <div className="energy">
        <ToggleButtonGroup
          className="energy-modes"
          aria-label="見る場面"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[mode]}
          onSelectionChange={([key]) => key !== undefined && setMode(key as PowerMode)}
        >
          {powerModes.map(({ id, name }) => (
            <ToggleButton key={id} id={id}>
              {name}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <div className="energy-view" data-mode={mode}>
          <div role="img" aria-label={now.alt}>
            <picture>
              <source type="image/avif" srcSet={avif} sizes={sizes} />
              <img {...picture} sizes={sizes} alt="" loading="lazy" decoding="async" />
            </picture>
            <canvas ref={canvas} />
          </div>
          <div className="energy-tools">
            <Button onPress={() => setLines(!lines)}>{lines ? '電気の流れを消す' : '電気の流れを出す'}</Button>
            <Button onPress={() => setPlaying(!playing)}>{playing ? '一時停止' : '再生'}</Button>
          </div>
        </div>
        <div className="energy-state">
          <div aria-live="polite">
            <h3>{now.title}</h3>
            <p>{now.text}</p>
          </div>
          <ul>
            {powerLegend.map(([id, name]) => (
              <li key={id} data-flow={id}>
                {name}
              </li>
            ))}
          </ul>
        </div>
        <p className="small">{powerNote}</p>
      </div>
    </UiProvider>
  );
}
