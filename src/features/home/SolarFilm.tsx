import { filmCaptions, filmNote } from '@/data/home';
import { classes } from '@/lib/classes';

// 写真（1920×1080）の中の、パネルの面と、配管から蓄電池までの道
const panel = '692,196 1588,43 1294,247 366,376';
const pipe = 'M1374 508 V640 L1378 700 L1380 742 L1390 762 L1404 768';

/** 光る線。太くぼけた光と、細い芯を重ねる */
function Glow({ name, d }: { name: string; d: string }) {
  return (
    <g className={name}>
      <path d={d} pathLength={1} />
      <path d={d} pathLength={1} />
    </g>
  );
}

/** 2階の窓の先に広がる、太陽光の場面。昼、夜の停電、蓄電池で戻る明かりを、同じ家の3枚の写真で見せる */
export function SolarFilm({ ready, shown, caption }: { ready: boolean; shown: boolean; caption: number }) {
  return (
    <div className="sunlit" inert={!shown}>
      {ready && (
        <div className="view" aria-hidden="true">
          {['sun', 'lit', 'off', 'back'].map((name) => {
            const file = name === 'back' ? 'lit' : name;
            return (
              <picture key={name}>
                <source srcSet={`/film/${file}.avif`} type="image/avif" />
                <img className={`v-${name}`} src={`/film/${file}.webp`} width={1920} height={1080} alt="" />
              </picture>
            );
          })}
          <svg viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#ffd98a" stopOpacity="0" />
                <stop offset="0.5" stopColor="#ffd98a" stopOpacity="0.75" />
                <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
              </linearGradient>
              <clipPath id="roof">
                <polygon points={panel} />
              </clipPath>
            </defs>
            <g clipPath="url(#roof)">
              <rect className="beam" x="-700" y="0" width="1000" height="400" fill="url(#beam)" />
            </g>
            <Glow name="charge" d={pipe} />
            <Glow name="level" d="M1430 941 V826" />
            <Glow name="supply" d={pipe} />
          </svg>
        </div>
      )}
      <div className="say">
        <h2>太陽光・蓄電池</h2>
        <div className="lines">
          {filmCaptions.map((text, i) => (
            <p key={text} className={classes(i === caption && 'on')}>
              {text}
            </p>
          ))}
        </div>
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
  );
}
