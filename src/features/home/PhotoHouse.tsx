import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from 'react-aria-components';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { UiProvider } from '@/components/ui/UiProvider';
import { lead, paints } from '@/data/home';
import { classes } from '@/lib/classes';
import { HouseMarks } from './HouseMarks';
import { HouseScene } from './HouseScene';
import { SolarSteps } from './SolarSteps';
import shape from './houseShape.json';
import { useHousePhotos } from './useHousePhotos';
import { useJourney } from './useJourney';

// stage.css で使う、写真の縦横の比と、いちばん上に上がるパネルの位置
const proportions = {
  '--full': shape.height / shape.width,
  '--photo': (shape.height - shape.sky) / shape.width,
  '--peak': shape.floors.pv.top,
  '--peak-rise': shape.floors.pv.rise,
} as CSSProperties;

/** 山あいに建つ1軒の家。スクロールで開いて中を見せ、閉じて発電し、停電の夜に明かりが戻るまでを同じ場所で見せる */
export function PhotoHouse() {
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  // 人が押して開け閉めしたときだけ true。スクロールで開いたときは、フォーカスを動かさない
  const pressed = useRef(false);
  const [color, setColor] = useState(0);
  const { loaded, ready } = useHousePhotos(root);
  const { phase, open, close } = useJourney(root);

  // 押したボタンは開け閉めで隠れるので、代わりに出るボタンへフォーカスを移す
  useEffect(() => {
    if (!pressed.current || (phase !== 'open' && phase !== 'shut')) return;
    pressed.current = false;
    (phase === 'open' ? closer : opener).current?.focus({ preventScroll: true });
  }, [phase]);
  const press = (move: () => void) => {
    pressed.current = true;
    move();
  };

  return (
    <UiProvider>
      <div ref={root} className={classes('stage', phase, ready && 'ready')} style={proportions}>
        {/* 先頭の白は写真のままの色なので、重ねない */}
        <HouseScene phase={phase} loaded={loaded} ready={ready} color={color ? paints[color][1] : undefined} />
        <HouseMarks shown={phase === 'open'} />

        <div className="intro" inert={phase !== 'shut'}>
          <h1>住みたい未来を創る。</h1>
          <p>{lead}</p>
          <div className="act">
            <a className="btn inv" href="/contact/">
              無料で相談する
            </a>
            <Button ref={opener} className="btn ghost" onPress={() => press(open)}>
              家の中を見る
            </Button>
          </div>
        </div>

        <div className="tour" inert={phase !== 'open'}>
          <ColorSwatches label="外壁の色" colors={paints} selected={color} onChange={setColor} />
          <Button ref={closer} className="btn ghost" onPress={() => press(close)}>
            閉じる
          </Button>
        </div>

        <SolarSteps phase={phase} />
      </div>
    </UiProvider>
  );
}
