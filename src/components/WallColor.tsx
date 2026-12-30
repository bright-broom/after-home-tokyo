import { useState } from 'react';
export interface Pic { src: string; srcSet: string }

// 画面用の見本。実際に扱う69色が決まったら差し替える
const colors: [string, string][] = [['白', '#f3f1ea'], ['生成り', '#e8dfca'], ['砂', '#d3bf9c'], ['小麦', '#c9a56a'], ['亜麻', '#b8a88c'], ['灰白', '#d5d8d6'], ['桜', '#dfb9ae'], ['珊瑚', '#c9735a'], ['煉瓦', '#a3492f'], ['弁柄', '#7d3227'], ['栗', '#5b3a2b'], ['焦茶', '#3f2d25'], ['若草', '#aebb84'], ['抹茶', '#7f8f55'], ['常磐', '#3d5f48'], ['深緑', '#24423a'], ['水', '#a9c9d6'], ['空', '#6f9fbe'], ['納戸', '#2f6277'], ['紺', '#1f3560'], ['鼠', '#9a9d9f'], ['鉛', '#6a7076'], ['鉄', '#444b52'], ['墨', '#25282c']];

export default function WallColor({ pic }: { pic: Pic }) {
  const [i, set] = useState(17);
  return (
    <section className="wall" aria-label="外壁の色を選ぶ">
      <div className="p" style={{ background: colors[i][1] }}><img src={pic.src} srcSet={pic.srcSet} sizes="(max-width: 760px) 100vw, 58vw" width={1500} height={1200} loading="lazy" decoding="async" alt={`外壁を「${colors[i][0]}」にした住宅模型`} /></div>
      <div className="c">
        <div><h2 className="label">外壁の色を選ぶ</h2><p className="name" aria-live="polite">{colors[i][0]}</p></div>
        <div>
          <div className="grid" role="group" aria-label="外壁の色">{colors.map(([n, c], k) => <button key={n} type="button" aria-label={n} aria-pressed={k === i} style={{ background: c }} onClick={() => set(k)} />)}</div>
          <p className="note">実際のご提案では、ご自宅の画像に69色を当てはめてご確認いただけます。この画面の色は見本です。</p>
        </div>
      </div>
    </section>
  );
}
