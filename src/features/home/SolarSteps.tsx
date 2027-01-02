import { solarNote, solarSteps } from '@/data/home';
import { classes } from '@/lib/classes';
import type { Phase } from './journey';

/** 太陽光の場面の言葉。昼、夜、停電、復帰のうち、いまの場面の1つだけを見せる */
export function SolarSteps({ phase }: { phase: Phase }) {
  const now = solarSteps.findIndex((step) => step.phase === phase);
  return (
    <div className="solar-steps" inert={now < 0}>
      <h2>太陽光・蓄電池</h2>
      <div className="lines">
        {solarSteps.map((step, i) => (
          <p key={step.phase} className={classes(i === now && 'on')}>
            {step.text}
          </p>
        ))}
      </div>
      <ol className="clock">
        {solarSteps.map((step, i) => (
          <li key={step.phase} className={classes(i === now && 'on')}>
            {step.time}
          </li>
        ))}
      </ol>
      <p className="links">
        <a className="btn inv" href="/solar/">
          くわしく見る
        </a>
        <a className="btn ghost" href="/solar/estimate/">
          発電を試算する
        </a>
      </p>
      <p className="small">{solarNote}</p>
    </div>
  );
}
