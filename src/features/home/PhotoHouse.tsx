import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from 'react-aria-components';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { UiProvider } from '@/components/ui/UiProvider';
import { filmNote, filmSteps, lead, marks, paints } from '@/data/home';
import { classes } from '@/lib/classes';
import { HousePhoto } from './HousePhoto';
import type { Phase } from './journey';
import { useJourney } from './useJourney';

const scenes: Record<Phase, string> = {
  shut: '朝日が差す山あいに建つ、太陽光パネルを載せた白い2階建ての家',
  open: '太陽光パネル、屋根、2階、1階に分けて持ち上げた家。室内も見える',
  day: '屋根でつくった電気が、壁の配線を通って蓄電池にたまる朝の家',
  night: '同じ家の夜。窓に明かりがともり、谷の町にも明かりが見える',
  outage: '停電して、家も谷の町も明かりが消えた夜',
  back: '谷の町は暗いまま、この家だけに明かりが戻った夜',
};

const decodeAll = (images: Iterable<HTMLImageElement>) =>
  Promise.all([...images].map((image) => image.decode().catch(() => {})));

/** 外壁だけの形に、選んだ色を重ねる */
const Paint = ({ name, color }: { name: string; color?: string }) => {
  if (!color) return null;
  const shape = `url(/house/m-${name}.webp)`;
  return (
    <i className={`paint p-${name}`} style={{ backgroundColor: color, maskImage: shape, WebkitMaskImage: shape }} />
  );
};

/** 持ち上がる階。写真から切り抜いた部分だけの画像を、元の位置に重ねる */
const Floor = ({ name, color }: { name: 'f2' | 'roof' | 'pv'; color?: string }) => (
  <div className={`floor ${name}`}>
    <HousePhoto name={name} />
    {name !== 'pv' && <Paint name={name} color={color} />}
  </div>
);

/** 光る線。太くぼけた光と、細い芯を重ねる */
const Glow = ({ name, d }: { name: string; d: string }) => (
  <g className={name}>
    <path d={d} pathLength={1} />
    <path d={d} pathLength={1} />
  </g>
);

// 写真（1456×998）の中の、パネルの面と、壁の配線から蓄電池までの道
const panel = '905,366 1178,425 1096,535 823,467';
const wire = 'M1228 492 L1220 724 Q1218 744 1246 748';

/** 山あいに建つ1軒の家。スクロールで開いて中を見せ、閉じて発電し、停電の夜に明かりが戻るまでを同じ場所で見せる */
export function PhotoHouse() {
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  // 人が押して開け閉めしたときだけ true。スクロールで開いたときは、フォーカスを動かさない
  const pressed = useRef(false);
  const [color, setColor] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const { phase, open: openHouse, close: closeHouse } = useJourney(root);
  const open = phase === 'open';
  const step = filmSteps.findLastIndex((item) => (item.phases as readonly Phase[]).includes(phase));
  const paint = color > 0 ? paints[color][1] : undefined;

  // 開いた家と停電の写真は、最初の画面が出そろってから読む
  useEffect(() => {
    let gone = false;
    decodeAll(root.current!.querySelectorAll<HTMLImageElement>('.v-day')).then(() => {
      if (!gone) setLoaded(true);
    });
    return () => {
      gone = true;
    };
  }, []);
  useEffect(() => {
    if (!loaded) return;
    let gone = false;
    decodeAll(root.current!.querySelectorAll<HTMLImageElement>('.parts img')).then(() => {
      if (!gone) setReady(true);
    });
    return () => {
      gone = true;
    };
  }, [loaded]);

  // 押したボタンは開け閉めで隠れるので、代わりに出るボタンへフォーカスを移す
  useEffect(() => {
    if (!pressed.current || (phase !== 'open' && phase !== 'shut')) return;
    pressed.current = false;
    (phase === 'open' ? closer : opener).current?.focus({ preventScroll: true });
  }, [phase]);
  const press = (on: boolean) => {
    pressed.current = on !== open;
    (on ? openHouse : closeHouse)();
  };

  return (
    <UiProvider>
      <div ref={root} className={classes('stage', phase, ready && 'ready', paint && 'painted')}>
        <div className="world" role="img" aria-label={scenes[phase]}>
          <div className="parts">
            {loaded && (
              <>
                <HousePhoto name="clean" small />
                <Paint name="f1" color={paint} />
                <i className="shade" />
                <Floor name="f2" color={paint} />
                <Floor name="roof" color={paint} />
                <Floor name="pv" />
              </>
            )}
          </div>
          <HousePhoto name="day" className="v-day" small />
          <i className="sun" />
          {ready && (
            <>
              <HousePhoto name="night" className="v-night" small />
              <HousePhoto name="out" className="v-out" small />
              <HousePhoto name="home" className="v-home" small />
            </>
          )}
          <Paint name="day" color={paint} />
          <i className="mist" />
          <i className="mist far" />
          <svg viewBox="0 0 1456 998">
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
            <Glow name="level" d="M1252 826 V756" />
            <Glow name="supply" d={wire} />
          </svg>
          {/* 最初だけ、夜から夜明けへ変わる */}
          <HousePhoto name="night" className="v-dawn" small />
        </div>
        <ul className="marks" inert={!open}>
          {marks.map((mark) => (
            <li key={mark.name} style={{ '--y': mark.y, '--to': mark.x, '--rise': mark.rise } as CSSProperties}>
              <a href={mark.href}>
                <strong>{mark.name}</strong>
                <span>{mark.text}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="t" inert={phase !== 'shut'}>
          <h1>住みたい未来を創る。</h1>
          <p>{lead}</p>
          <div className="act">
            <a className="btn inv" href="/contact/">
              無料で相談する
            </a>
            <Button ref={opener} className="btn ghost" onPress={() => press(true)}>
              家の中を見る
            </Button>
          </div>
        </div>

        <div className="tour" inert={!open}>
          <div className="ctl">
            <ColorSwatches label="外壁の色" colors={paints} selected={color} onChange={setColor} />
            <Button ref={closer} className="btn ghost" onPress={() => press(false)}>
              閉じる
            </Button>
          </div>
        </div>

        <div className="say" inert={step < 0}>
          <h2>太陽光・蓄電池</h2>
          <div className="lines">
            {filmSteps.map((item, i) => (
              <p key={item.time} className={classes(i === step && 'on')}>
                {item.text}
              </p>
            ))}
          </div>
          <ol className="clock">
            {filmSteps.map((item, i) => (
              <li key={item.time} className={classes(i === step && 'on')}>
                {item.time}
              </li>
            ))}
          </ol>
          <p className="go">
            <a className="btn inv" href="/solar/">
              くわしく見る
            </a>
            <a className="btn ghost" href="/solar/estimate/">
              発電を試算する
            </a>
          </p>
          <p className="small">{filmNote}</p>
        </div>
      </div>
    </UiProvider>
  );
}
