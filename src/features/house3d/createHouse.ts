import * as T from 'three';
import { createMaterials } from './materials';
import { loadPieces } from './model';
import { createStage } from './stage';
import type { House, HouseOptions, Part } from './types';

// 工事1回の長さ（秒）
const TIME: Record<Part, number> = { roof: 3.4, wall: 5.2, solar: 3.2, garden: 3.4 };
const ID: Part[] = ['roof', 'wall', 'solar', 'garden'];
// 工事中にカメラが寄る向き（横の角度、高さの角度、近さ、見る高さ）
const VIEW: Record<Part | 'base', [number, number, number, number]> = {
  base: [0.61, 0.43, 1, 2.3],
  roof: [0.44, 0.56, 0.98, 2.7],
  wall: [0.78, 0.3, 0.98, 2.5],
  solar: [0.34, 0.6, 0.98, 2.7],
  garden: [0.5, 0.5, 0.95, 2.1],
};

const ease = (t: number) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};

/** 3Dの家を canvas に作る。描くのは、動いているときだけ */
export async function createHouse(canvas: HTMLCanvasElement, { small, closeUp, grand }: HouseOptions): Promise<House> {
  const pieces = await loadPieces({ pedestal: !grand });
  const { gl, scene, cam } = createStage(canvas, small, !!grand);
  const materials = createMaterials(!!grand);
  const U = materials.uniforms;
  const groups: T.Mesh[] = [];
  for (const { geometry, material: n, part, old, up, inside } of pieces) {
    const [m, z] = materials.get(n, part, old),
      o = new T.Mesh(geometry, m);
    o.customDepthMaterial = z;
    o.castShadow = !(n === 'grid' || n === 'crack' || (n === 'glass' && part === 4));
    o.receiveShadow = true;
    o.frustumCulled = false;
    o.userData = { part, old, up, inside };
    scene.add(o);
    groups.push(o);
  }

  const want: Record<Part, number> = { roof: 0, wall: 0, solar: 0, garden: 0 },
    u: Record<Part, number> = { roof: 0, wall: 0, solar: 0, garden: 0 };
  let raf = 0,
    last = 0,
    color = '#f0efeb',
    painting = false,
    dead = false,
    seen = true;
  let yaw = VIEW.base[0],
    tilt = VIEW.base[1],
    near = 1,
    look = small ? 2.75 : VIEW.base[3],
    vy = 0,
    dy = 0,
    dt2 = 0,
    hold = 0;
  // closeUp は、屋根だけに寄った場面（太陽光のページ）。向きを固定し、パネルをゆっくり載せる
  if (closeUp) {
    [yaw, tilt, near, look] = closeUp.view;
  }
  if (grand) {
    yaw = grand.yaw;
    tilt = grand.tilt;
  }
  // 分解。階ごとに、少しずつ遅れて持ち上がる
  let op = 0,
    opTo = 0,
    onFrame: (at: [number, number][], open: number) => void = () => {};
  const UPS = [0, 2.7, 4.9, 6.2],
    lift = (l: number) => (l ? UPS[l] * ease((op - (3 - l) * 0.07) / 0.84) : 0),
    v3 = new T.Vector3();
  const time = (p: Part) => (closeUp && p === 'solar' ? closeUp.time : TIME[p]);
  const focus = (): Part | null => {
    let b: Part | null = null;
    for (const p of ID) if (want[p] && u[p] > 0 && u[p] < 0.93) b = p;
    return b;
  };
  const apply = () => {
    ID.forEach((p, i) => {
      U.uP.value[i + 1] = u[p];
    });
    U.uP.value[5] = want.wall ? Math.min(ease(u.wall / 0.24), 1 - ease((u.wall - 0.8) / 0.2)) : 0;
    U.uGlow.value = ease((u.roof + u.wall + u.solar + u.garden - 3.2) / 0.8);
    for (const g of groups) {
      const { part, old } = g.userData as { part: number; old: number },
        v = U.uP.value[part];
      g.visible = (part === 0 || (old ? v < 1 : v > 0)) && (!g.userData.inside || op > 0);
      g.position.y = lift(g.userData.up as number);
    }
    gl.shadowMap.needsUpdate = true;
  };
  const place = () => {
    if (grand) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        [x0, y0, unit] = grand.place(),
        y = yaw + dy + op * 0.1,
        x = Math.max(0.12, Math.min(1.1, tilt + dt2 + op * 0.13)),
        dist = h / (2 * Math.tan((cam.fov * Math.PI) / 360) * unit);
      cam.aspect = w / h;
      cam.position.set(
        -0.4 + Math.sin(y) * Math.cos(x) * dist,
        Math.sin(x) * dist,
        0.4 + Math.cos(y) * Math.cos(x) * dist,
      );
      cam.lookAt(-0.4, 0, 0.4);
      cam.near = Math.max(1, dist - 30);
      cam.far = dist + 60;
      cam.setViewOffset(w, h, w / 2 - x0, h / 2 - y0, w, h);
      cam.updateMatrixWorld();
      onFrame(
        grand.marks.map((m) => {
          v3.set(m.at[0], m.at[1] + lift(m.up), m.at[2]).project(cam);
          return [((v3.x + 1) / 2) * w, ((1 - v3.y) / 2) * h];
        }),
        op,
      );
      return;
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      vh = Math.max(200, h),
      a = w / vh,
      half = Math.tan((cam.fov * Math.PI) / 360);
    // 横長でも縦長でも、敷地全体が入る距離に置く
    const dist = Math.max((small ? 7.7 : 7.6) / (half * a), (small ? 5.4 : 6.05) / half) * near,
      y = yaw + dy,
      x = Math.max(0.1, Math.min(1.1, tilt + dt2));
    cam.aspect = a;
    const [ax, az] = closeUp?.at ?? [-0.4, 0.5];
    cam.position.set(
      ax + Math.sin(y) * Math.cos(x) * dist,
      look + Math.sin(x) * dist,
      az + Math.cos(y) * Math.cos(x) * dist,
    );
    cam.lookAt(ax, look, az);
    cam.far = dist + 60;
    cam.setViewOffset(w, vh, 0, 0, w, h);
  };
  const size = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75));
    gl.setSize(w, h, false);
    kick();
  };
  const frame = (t: number) => {
    raf = 0;
    if (dead) return;
    const d = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    let busy = false,
      moved = false;
    for (const p of ID) {
      // 太陽光は屋根が直ってから載せ、外すときは先に外す
      const to =
        p === 'solar'
          ? want.solar && u.roof > 0.97
            ? 1
            : 0
          : p === 'roof'
            ? want.roof || u.solar > 0
              ? 1
              : 0
            : want[p];
      if (u[p] !== to) {
        u[p] = to > u[p] ? Math.min(to, u[p] + d / time(p)) : Math.max(to, u[p] - d / (time(p) * 0.3));
        moved = true;
      }
    }
    if (painting) {
      U.uPaint.value = Math.min(1, U.uPaint.value + d / 1.3);
      moved = true;
      if (U.uPaint.value >= 1) {
        painting = false;
        U.uA.value.copy(U.uB.value);
        U.uPaint.value = 0;
      }
    }
    if (op !== opTo) {
      op = opTo > op ? Math.min(opTo, op + d / 2.1) : Math.max(opTo, op - d / 1.5);
      moved = true;
    }
    if (moved) {
      apply();
      busy = true;
    }
    if (!hold) {
      dy += vy * d;
      vy *= Math.exp(-d * 4);
      if (Math.abs(vy) > 0.01) busy = true;
    }
    const f = grand ? null : focus(),
      v = grand ? [grand.yaw, grand.tilt, 1, 0] : (closeUp?.view ?? VIEW[f ?? 'base']),
      k = 1 - Math.exp(-d * 1.9),
      go = (c: number, x: number) => {
        const n = c + (x - c) * k;
        if (Math.abs(n - x) > 0.0008) busy = true;
        return n;
      };
    yaw = go(yaw, v[0]);
    tilt = go(tilt, v[1]);
    near = go(near, small && !closeUp ? 1 : v[2]);
    look = go(look, small && !closeUp ? 2.75 : v[3]);
    if (f && !hold) {
      dy = go(dy, 0);
      dt2 = go(dt2, 0);
    }
    place();
    gl.render(scene, cam);
    if (busy || hold) kick();
  };
  const kick = () => {
    if (!raf && !dead && seen && !document.hidden) {
      if (performance.now() - last > 100) last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  // つまんで回す。縦のなぞりは、ページのスクロールに譲る
  let px = 0,
    py = 0;
  const down = (e: PointerEvent) => {
    hold = e.pointerId || 1;
    px = e.clientX;
    py = e.clientY;
    vy = 0;
    canvas.setPointerCapture(e.pointerId);
    kick();
  };
  const move = (e: PointerEvent) => {
    if (!hold) return;
    const x = (px - e.clientX) * 0.006;
    dy += x;
    vy = x * 45;
    if (e.pointerType === 'mouse') dt2 = Math.max(-0.32, Math.min(0.5, dt2 + (e.clientY - py) * 0.004));
    px = e.clientX;
    py = e.clientY;
    kick();
  };
  const up = () => {
    hold = 0;
    vy = Math.max(-2.4, Math.min(2.4, vy));
    kick();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    kick();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', kick);
  apply();
  size();
  return {
    set(p, on, now) {
      want[p] = +on;
      if (now) {
        u[p] = +on;
        apply();
      }
      kick();
    },
    paint(hex) {
      if (hex === color) return;
      color = hex;
      if (painting) U.uA.value.copy(U.uB.value);
      U.uB.value.set(hex);
      if (u.wall < 0.24) {
        U.uA.value.set(hex);
        U.uPaint.value = 0;
        painting = false;
      } else {
        U.uPaint.value = 0;
        painting = true;
      }
      kick();
    },
    open(on, now) {
      opTo = +on;
      if (now) {
        op = +on;
        apply();
      }
      kick();
    },
    onFrame(f) {
      onFrame = f;
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', kick);
      for (const g of groups) g.geometry.dispose();
      materials.dispose();
      gl.dispose();
    },
  };
}
