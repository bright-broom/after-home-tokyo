import { useEffect, useRef, useState } from 'react';
import { Button, ToggleButton } from 'react-aria-components';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { UiProvider } from '@/components/ui/UiProvider';
import { lead, marks, paints } from '@/data/home';
import { classes } from '@/lib/classes';
import { HouseLayer } from './HouseLayer';
import { layoutLabels } from './layoutLabels';
import { SolarFilm } from './SolarFilm';
import { useJourney } from './useJourney';
import { usePhotoHouse } from './usePhotoHouse';

const describe = (open: boolean, before: boolean) => {
  if (before) return '工事の前の、屋根がさび外壁が傷んだ2階建ての家';
  if (open) return '太陽光パネル、屋根、2階、1階に分けて持ち上げた家。室内と庭も見える';
  return '太陽光パネルを載せた、白い外壁と木の玄関の2階建ての家';
};

/** 風景の中に建つ、写真の家。スクロールで開き、2階の窓から太陽光の場面へ続く。開いた家では、工事の前と見比べ、外壁の色を変えられる */
export function PhotoHouse() {
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  // 人が押して開け閉めしたときだけ true。スクロールで開いたときは、フォーカスを動かさない
  const pressed = useRef(false);
  const [color, setColor] = useState(0);
  const { phase, lifted, caption, open: openHouse, close: closeHouse } = useJourney(root);
  const open = phase === 'open';
  const { before, beforeShown, beforeWanted, loaded, ready, prepareBefore, showBefore } = usePhotoHouse(
    root,
    phase === 'shut',
  );
  const paint = color > 0 ? paints[color][1] : undefined;

  useEffect(() => {
    const element = root.current!;
    const observer = new ResizeObserver(() => layoutLabels(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // 押したボタンは開け閉めで隠れるので、代わりに出るボタンへフォーカスを移す
  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    (open ? closer : opener).current?.focus({ preventScroll: true });
  }, [open]);
  const press = (on: boolean) => {
    pressed.current = on !== open;
    if (on) prepareBefore();
    (on ? openHouse : closeHouse)();
  };

  return (
    <UiProvider>
      <div ref={root} className={classes('gh', phase, ready && 'ready', lifted && 'lifted', beforeShown && 'before')}>
        <div className="hp" role="img" aria-label={describe(open, beforeShown)}>
          <div className="set new">
            {loaded && (
              <>
                <HouseLayer photo="f1" floor="f1" mask="m-f1" paint={paint} />
                <HouseLayer photo="f2" floor="f2" mask="m-f2" paint={paint} />
                <HouseLayer photo="roof" floor="roof" mask="m-roof" paint={paint} />
                <HouseLayer photo="pv" floor="pv" />
              </>
            )}
            <HouseLayer photo="shut" floor="shut" mask="m-shut" paint={paint} />
          </div>
          {ready && beforeWanted && (
            <div className="set old">
              <HouseLayer photo="of1" floor="f1" />
              <HouseLayer photo="of2" floor="f2" />
              <HouseLayer photo="oroof" floor="roof" />
              <HouseLayer photo="oshut" floor="shut" />
            </div>
          )}
        </div>
        <ul className="marks" inert={!open}>
          {marks.map((mark) => (
            <li key={mark.name} className={mark.side < 0 ? 'l' : 'r'}>
              <a href={mark.href}>
                <strong>{mark.name}</strong>
                <span>{mark.text}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="t" inert={phase !== 'shut'}>
          <h1 className="giant">住みたい未来を創る。</h1>
          <p>{lead}</p>
          <div className="act">
            <a className="btn inv" href="/contact/">
              無料で相談する
            </a>
            <Button ref={opener} className="btn ghost" onPress={() => press(true)}>
              家を分解して見る
            </Button>
          </div>
        </div>
        <div className="ctl" inert={!open} onPointerEnter={prepareBefore} onFocus={prepareBefore}>
          <Button ref={closer} className="btn inv" onPress={() => press(false)}>
            元に戻す
          </Button>
          <ToggleButton className="btn ghost" isSelected={before} onChange={showBefore}>
            {before ? '工事のあとに戻す' : '工事の前を見る'}
          </ToggleButton>
          <div className="cols" inert={before}>
            <p>外壁の色</p>
            <ColorSwatches label="外壁の色" colors={paints} selected={color} onChange={setColor} />
          </div>
        </div>
      </div>
      <SolarFilm ready={ready} shown={phase === 'film'} caption={caption} />
    </UiProvider>
  );
}
