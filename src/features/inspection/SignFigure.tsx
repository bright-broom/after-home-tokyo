import { Fragment, type ReactNode } from 'react';
import type { SignId } from '@/data/inspection';

const wall = '#f2f0ec',
  line = '#c9c8c4',
  ink = '#14171a',
  roof = '#3b4248';

const figures: Record<SignId, ReactNode> = {
  chalk: (
    <>
      <path d="M52 118C88 96 126 82 176 58" stroke="#d8c9b4" strokeWidth="30" strokeLinecap="round" />
      <g transform="translate(170 40) rotate(24)">
        <path d="M0 26V104H60V34a10 10 0 0 0-20 0V24a10 10 0 0 0-20 0V8A10 10 0 0 0 0 8Z" fill="#e3b795" />
        <path d="M20 24V54M40 34V56" stroke="#b98a67" strokeWidth="2" />
        <ellipse cx="10" cy="7" rx="9" ry="9" fill="#fff" />
      </g>
      {[
        [60, 142],
        [78, 134],
        [100, 140],
        [122, 128],
        [92, 154],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3" fill="#fff" stroke={line} />
      ))}
    </>
  ),
  crack: (
    <>
      <rect x="20" y="0" width="88" height="74" fill="#54616b" />
      <rect x="20" y="0" width="88" height="74" fill="none" stroke={ink} strokeWidth="7" />
      <path d="M64 0V74" stroke={ink} strokeWidth="5" />
      <path
        d="M110 78L124 90L121 100L142 112L140 122L166 134L172 148L190 158"
        fill="none"
        stroke={ink}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M142 112L156 110M166 134L164 146" stroke={ink} strokeWidth="2" />
    </>
  ),
  seal: (
    <>
      <rect x="108" width="24" height="170" fill="#a7a9a8" />
      <path
        d="M116 0C122 22 112 34 119 52C126 72 113 84 120 104C126 124 114 140 121 170H127C122 142 131 126 126 104C120 84 131 70 125 52C119 32 128 20 123 0Z"
        fill={ink}
      />
      <path d="M132 78C150 82 148 104 138 112L132 104Z" fill="#8d908f" />
    </>
  ),
  moss: (
    <>
      {[
        [30, 150, 34],
        [66, 158, 28],
        [100, 152, 24],
        [140, 160, 30],
        [180, 154, 26],
        [216, 150, 34],
        [44, 124, 14],
        [202, 122, 16],
        [84, 132, 10],
        [160, 134, 12],
      ].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.62} fill={i % 3 ? '#6f8a55' : '#4f6b45'} opacity=".82" />
      ))}
    </>
  ),
  peel: (
    <>
      <path
        d="M78 42C104 26 150 34 170 58C186 78 172 112 146 120C118 130 84 118 72 94C64 76 62 54 78 42Z"
        fill="#a98f78"
      />
      <path
        d="M78 42C104 26 150 34 170 58C150 56 140 74 120 66C104 60 92 56 78 42Z"
        fill="#fff"
        stroke={line}
        strokeWidth="2"
      />
      <ellipse cx="42" cy="134" rx="17" ry="11" fill="#fff" stroke={line} strokeWidth="2" />
      <ellipse cx="202" cy="138" rx="13" ry="9" fill="#fff" stroke={line} strokeWidth="2" />
    </>
  ),
  warp: [8, 48, 88, 128].map((y, i) => (
    <Fragment key={y}>
      <path
        d={`M0 ${y}H120C160 ${y} 190 ${y - (i % 2 ? 12 : 3)} 232 ${y - (i % 2 ? 24 : 6)}V${y + (i % 2 ? 14 : 30)}C190 ${y + 30} 160 ${y + 36} 120 ${y + 36}H0Z`}
        fill="#fbfaf8"
        stroke={line}
        strokeWidth="2"
      />
      {i % 2 === 1 && (
        <path d={`M150 ${y + 36}C180 ${y + 34} 200 ${y + 26} 232 ${y + 16}V${y + 34}H150Z`} fill={ink} opacity=".7" />
      )}
    </Fragment>
  )),
  slate: (
    <>
      {[20, 58, 96, 134].map((y, r) => (
        <Fragment key={y}>
          {Array.from({ length: 6 }, (_, c) => {
            const x = c * 48 - (r % 2 ? 24 : 0);
            return r === 1 && c === 3 ? (
              <g key={c} transform={`translate(${x + 6} ${y + 16}) rotate(13)`}>
                <rect width="46" height="40" fill="#59636b" stroke="#22272b" strokeWidth="2" />
              </g>
            ) : r === 2 && c === 1 ? (
              <Fragment key={c}>
                <rect x={x} y={y} width="48" height="40" fill="#1c2024" />
                <path
                  d={`M${x} ${y}H${x + 48}V${y + 16}L${x + 32} ${y + 24}L${x + 22} ${y + 17}L${x} ${y + 30}Z`}
                  fill={roof}
                  stroke="#22272b"
                  strokeWidth="2"
                />
              </Fragment>
            ) : (
              <rect key={c} x={x} y={y} width="48" height="40" fill={roof} stroke="#22272b" strokeWidth="2" />
            );
          })}
        </Fragment>
      ))}
    </>
  ),
  ridge: (
    <>
      <path d="M0 128L120 48L240 128V170H0Z" fill={roof} />
      <path d="M20 132L120 64M60 150L120 108M220 132L120 64M180 150L120 108" stroke="#22272b" strokeWidth="2" />
      <path d="M58 88L120 46L126 56L66 98Z" fill="#8f9aa2" />
      <path d="M122 38C146 40 160 62 190 68L184 80C156 78 142 60 118 52Z" fill="#aab4bb" stroke={ink} strokeWidth="2" />
      <path d="M150 82L153 70M172 94L175 80" stroke={ink} strokeWidth="3" />
    </>
  ),
  gutter: (
    <>
      <path d="M0 0H240V44L0 44Z" fill={roof} />
      <rect y="80" width="240" height="90" fill={wall} />
      <path d="M0 52L150 60L240 86V102L148 76L0 68Z" fill="#7b868e" stroke={ink} strokeWidth="2" />
      <path d="M40 44V54M96 44V57" stroke={ink} strokeWidth="5" />
      <path d="M190 44V56" stroke={ink} strokeWidth="5" />
      {[
        [168, 92],
        [178, 112],
        [164, 126],
        [182, 142],
        [170, 158],
      ].map(([x, y]) => (
        <path key={y} d={`M${x} ${y}c5 7 5 12 0 12s-5-5 0-12Z`} fill="#4f8fb8" />
      ))}
    </>
  ),
  ceiling: (
    <>
      <rect width="240" height="170" fill="#f7f5f1" />
      <path d="M0 0H240L200 108H40Z" fill="#fff" stroke={line} strokeWidth="2" />
      <path d="M40 108V170M200 108V170" stroke={line} strokeWidth="2" />
      <path
        d="M86 40C100 20 150 22 160 42C170 64 140 82 116 78C92 76 76 58 86 40Z"
        fill="#d9bd92"
        stroke="#a67c48"
        strokeWidth="4"
      />
      <path
        d="M100 46C110 36 136 36 144 46C148 58 130 68 116 64C104 62 96 54 100 46Z"
        fill="#ead9bd"
        stroke="#bf9a69"
        strokeWidth="2"
      />
      <path d="M118 88c5 8 5 13 0 13s-5-5 0-13Z" fill="#4f8fb8" />
    </>
  ),
};

/** 下地に外壁を描く傷み。反りだけは、壁の板そのものを描くので横線を引かない */
const onWall: SignId[] = ['chalk', 'crack', 'seal', 'moss', 'peel', 'warp'];
const onSky: SignId[] = ['slate', 'ridge', 'gutter'];

function Backdrop({ id }: { id: SignId }) {
  if (onSky.includes(id)) return <rect width="240" height="170" fill="#dfe8ee" />;
  if (!onWall.includes(id)) return null;
  return (
    <>
      <rect width="240" height="170" fill={wall} />
      {id !== 'warp' &&
        [30, 60, 90, 120, 150].map((y) => <path key={y} d={`M0 ${y}H240`} stroke={line} strokeWidth="2" />)}
    </>
  );
}

/** 傷みの様子を示す小さな図。id は src/data/inspection.ts の signs と対応する */
export function SignFigure({ id, name }: { id: SignId; name: string }) {
  return (
    <svg viewBox="0 0 240 170" role="img" aria-label={`${name}様子の図`}>
      <Backdrop id={id} />
      {figures[id]}
    </svg>
  );
}
