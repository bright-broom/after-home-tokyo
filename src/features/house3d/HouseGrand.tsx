import { Button, ToggleButton } from 'react-aria-components';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { UiProvider } from '@/components/ui/UiProvider';
import { lead, marks, paints } from '@/data/home';
import { classes } from '@/lib/classes';
import { useGrandHouse } from './useGrandHouse';

/** 風景の中に建つ完成した家。分解して中を見る、工事の前と見比べる、外壁の色を変える */
export function HouseGrand() {
  const { root, canvas, open, before, color, ready, unsupported, stopDemo, split, showBefore, paint } = useGrandHouse();
  return (
    <UiProvider>
      <div ref={root} className={classes('gh', ready && 'ready', open && 'open', before && 'before')}>
        {unsupported ? (
          <img className="flat" src={open ? '/house-open.webp' : '/house.webp'} width={1600} height={1200} alt="" />
        ) : (
          <canvas
            ref={canvas}
            role="img"
            aria-label="芝の広場に建つ2階建ての家の3D。左右になぞると回ります"
            onPointerDown={stopDemo}
          />
        )}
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
        <div className="t">
          <h1 className="giant">住みたい未来を創る。</h1>
          <p>{lead}</p>
          <div className="act">
            <a className="btn inv" href="/contact/">
              無料で相談する
            </a>
            <Button className="btn ghost" onPress={() => split(true)}>
              家を分解して見る
            </Button>
          </div>
        </div>
        <div className="ctl" inert={!open && !before}>
          <Button className="btn inv" onPress={() => split(!open)}>
            {open ? '元に戻す' : '家を分解して見る'}
          </Button>
          {!unsupported && (
            <ToggleButton className="btn ghost" isSelected={before} onChange={showBefore}>
              {before ? '工事のあとに戻す' : '工事の前を見る'}
            </ToggleButton>
          )}
          {!unsupported && (
            <div className="cols" inert={before}>
              <p>外壁の色</p>
              <ColorSwatches label="外壁の色" colors={paints} selected={color} onChange={paint} />
            </div>
          )}
        </div>
      </div>
    </UiProvider>
  );
}
