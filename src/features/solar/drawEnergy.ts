import type { PowerMode } from '@/data/solar';
import { routes, view, type Route } from './energyRoutes';

type Point = [x: number, y: number];
interface Line extends Route {
  path: Path2D;
  points: Point[];
  /** 今の濃さ。場面を切り替えたときに、急に消えないよう少しずつ変える */
  shown: number;
}

/** 流れる粒。後ろの2つは尾 */
const grains = [
  { back: 9, size: 1.3 },
  { back: 5, size: 1.9 },
  { back: 0, size: 3.1 },
];

function measure(route: Route): Line {
  const element = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  element.setAttribute('d', route.d);
  const length = Math.floor(element.getTotalLength());
  const points = Array.from({ length: length + 1 }, (_, i): Point => {
    const { x, y } = element.getPointAtLength(i);
    return [x, y];
  });
  return { ...route, path: new Path2D(route.d), points, shown: 0 };
}

const rain = () =>
  Array.from({ length: 150 }, (_, i) => ({
    x: Math.random() * view.width,
    y: Math.random() * view.height,
    length: 7 + Math.random() * 18,
    speed: 115 + Math.random() * 180,
    alpha: 0.1 + Math.random() * 0.24,
    width: i % 6 ? 0.45 : 0.8,
  }));

/**
 * 電気の流れと、停電のときの雨を1枚の canvas に描く。
 * ぼかしのフィルターはスマホでコマが落ちるので、濃さの違う線を重ねて光って見せる
 */
export function createEnergy(context: CanvasRenderingContext2D) {
  const lines = routes.map(measure);
  const drops = rain();
  let time = 0;
  let storm = 0;
  let wet = 0;

  function drawLine({ path, points, color, main, shown }: Line) {
    const stroke = (width: number, alpha: number, style = color) => {
      context.lineWidth = width;
      context.globalAlpha = alpha * shown;
      context.strokeStyle = style;
      context.stroke(path);
    };
    stroke(9, 0.1);
    stroke(5.5, 0.22);
    stroke(3, 0.4);
    context.setLineDash([0.85, 4.4]);
    context.lineDashOffset = -time * 28;
    stroke(2.2, 1, '#fff');
    context.setLineDash([]);

    const length = points.length - 1;
    const count = Math.max(1, Math.round(length / (main ? 37 : 88)));
    for (let i = 0; i < count; i++) {
      const head = time * (main ? 39 : 54) + (i * length) / count;
      for (const { back, size } of grains) {
        const at = (((head - back) % length) + length) % length;
        // 端では小さくして、急に現れたり消えたりしないようにする
        const grow = Math.min(1, at / 6, (length - at) / 6);
        const [x, y] = points[Math.round(at)];
        const radius = size * (main ? 1.25 : 1) * grow;
        for (const [scale, alpha, style] of [
          [2.1, 0.22, color],
          [1.25, 0.75, color],
          [0.75, 1, '#fff'],
        ] as const) {
          context.globalAlpha = alpha * shown;
          context.fillStyle = style;
          context.beginPath();
          context.arc(x, y, radius * scale, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }

  /** 遠くの稲光。10秒に1回、ゆっくり光って消える */
  function drawBolt() {
    const at = (storm % 10.7) - 1.85;
    if (at < 0 || at > 0.65) return;
    context.globalAlpha = Math.sin((Math.PI * at) / 0.65) * 0.6 * wet;
    context.strokeStyle = '#d6e7ff';
    context.lineWidth = 1.1;
    context.stroke(new Path2D('M107 -5 L92 22 L112 30 L76 58 L86 76 L49 111 M77 57 L53 51 L38 70 L19 75'));
  }

  function drawRain(seconds: number) {
    context.strokeStyle = '#cee1f4';
    for (const drop of drops) {
      drop.x -= seconds * drop.speed * 0.31;
      drop.y += seconds * drop.speed;
      if (drop.y > view.height + 28) {
        drop.y = -25;
        drop.x = Math.random() * view.width + 15;
      }
      // 家の中にあたる所は薄くする
      const inside = drop.x > 215 && drop.x < 594 && drop.y > 140 && drop.y < 322;
      context.globalAlpha = drop.alpha * (inside ? 0.45 : 1) * wet;
      context.lineWidth = drop.width;
      context.beginPath();
      context.moveTo(drop.x, drop.y);
      context.lineTo(drop.x - drop.length * 0.31, drop.y + drop.length);
      context.stroke();
    }
  }

  /** seconds だけ進めて描く。calm は動きを減らす設定の人向けで、雨と稲光を出さない */
  return (mode: PowerMode, seconds: number, { lines: visible, calm }: { lines: boolean; calm: boolean }) => {
    time += seconds;
    const { width, height } = context.canvas;
    context.setTransform(width / view.width, 0, 0, height / view.height, 0, 0);
    context.clearRect(0, 0, view.width, view.height);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    // 止めている間に切り替えても、次の場面がすぐ見えるようにする
    const ease = seconds ? Math.min(1, seconds * 4) : 1;
    wet += ((mode === 'outage' && !calm ? 1 : 0) - wet) * ease;
    if (wet > 0.01) {
      storm += seconds;
      drawBolt();
      drawRain(seconds);
    } else storm = 0;
    for (const line of lines) {
      line.shown += ((visible && line.modes.includes(mode) ? 1 : 0) - line.shown) * ease;
      if (line.shown > 0.01) drawLine(line);
    }
    context.globalAlpha = 1;
  };
}
