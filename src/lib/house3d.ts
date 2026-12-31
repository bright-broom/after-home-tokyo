import * as T from 'three';

/** トップの3Dの家。描くのは、動いているときだけ */
export type Part = 'roof' | 'wall' | 'solar' | 'garden';
export interface House { set(p: Part, on: boolean, now?: boolean): void; paint(hex: string): void; onWork(f: (p: Part, u: number) => void): void; open(on: boolean, now?: boolean): void; onFrame(f: (at: [number, number][], open: number) => void): void; dispose(): void }
/** 広い風景の中に置くときの指定。place は、敷地の中心を置く画面上の位置と、1mあたりの大きさ（px） */
export interface Grand { yaw: number; tilt: number; place: () => [number, number, number]; marks: { at: [number, number, number]; up: number }[] }

// 工事1回の長さ（秒）
const TIME: Record<Part, number> = { roof: 3.4, wall: 5.2, solar: 3.2, garden: 3.4 };
const ID: Part[] = ['roof', 'wall', 'solar', 'garden'];
// 工事中にカメラが寄る向き（横の角度、高さの角度、近さ、見る高さ）
const VIEW: Record<Part | 'base', [number, number, number, number]> = { base: [0.61, 0.43, 1, 2.3], roof: [0.44, 0.56, 0.98, 2.7], wall: [0.78, 0.3, 0.98, 2.5], solar: [0.34, 0.6, 0.98, 2.7], garden: [0.5, 0.5, 0.95, 2.1] };

type Mat = { c: number; r?: number; m?: number; alpha?: number; kind?: string };
const MATS: Record<string, Mat> = {
  alu: { c: 0xb9bcbe, r: .35, m: .7 }, steel: { c: 0xc3c7c9, r: .28, m: .8 }, bark: { c: 0x6b543f }, block: { c: 0xa9a8a1, kind: 'block' }, conc: { c: 0xc6c6c2 }, copper: { c: 0xc58258, m: .7, r: .35 },
  crack: { c: 0x3a322a }, dark: { c: 0x2c2f33, r: .5 }, fabric: { c: 0xb9c0c2, r: .95 }, linen: { c: 0xf1ede4, r: .95 }, water: { c: 0xa9cddb, r: .1 }, fig: { c: 0xf5f5f3, r: .6 }, frame: { c: 0x25282c, r: .45 }, furn: { c: 0xcfa678, r: .5, kind: 'wood' }, glass: { c: 0x3a4a55, r: .06, m: .35, kind: 'glass' },
  grav: { c: 0xbdbbb5, kind: 'grav' }, grid: { c: 0x9fb0c4, r: .4 }, inner: { c: 0xeeece6 }, lawn: { c: 0x6f9147 }, leaf: { c: 0x6f8f4e }, leaf2: { c: 0x8eaa62 }, metal: { c: 0x32383d, r: .42, m: .35 }, oldroof: { c: 0x8a4d35, r: .95, kind: 'rust' },
  plain: { c: 0xeeede9 }, ply: { c: 0xdcc3a0, kind: 'wood' }, pv: { c: 0x16294f, r: .16, m: .3 }, siding: { c: 0xf0efeb, r: .75, kind: 'siding' }, tile: { c: 0xdfe6e8 }, turf: { c: 0x7c9b4f, r: 1, kind: 'turf' }, weed: { c: 0x8c9148 }, weed2: { c: 0xb3a45c },
  white: { c: 0xf4f4f2, r: .4 }, wood: { c: 0xc89263, r: .6, kind: 'plank' }, woody: { c: 0xc99768, r: .6, kind: 'wood' },
};
const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}
`;

/** pad は、家を置かない上下の幅（見出しとボタンの分） */
export async function createHouse(canvas: HTMLCanvasElement, small: boolean, pad: () => [number, number], close?: { view: [number, number, number, number]; at: [number, number]; time: number }, grand?: Grand): Promise<House> {
  const res = await fetch('/house.gz');
  if (!res.ok || !res.body) throw new Error('house');
  // 配信側が解凍済みで渡すこともあるので、先頭を見て決める
  let raw = await res.arrayBuffer();
  if (new Uint8Array(raw, 0, 2)[0] === 0x1f && new Uint8Array(raw, 0, 2)[1] === 0x8b) raw = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const hl = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, hl))) as { meshes: Record<string, number>[] & { m: string }[]; balls: [string, number, number, ...number[]][] }, off = 4 + hl;

  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .98; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(grand ? 30 : 26, 1, 5, 120);
  // 金属とガラスに映る、明るい空
  const sky = new T.Scene(), dome = new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 c=mix(vec3(.95,.93,.9),vec3(.60,.77,.95),smoothstep(-.05,.7,h));c=mix(vec3(.72,.70,.66),c,smoothstep(-.12,.03,h));c+=vec3(1.2,1.1,.9)*pow(max(dot(d,normalize(vec3(-.5,.62,.6))),0.),24.);gl_FragColor=vec4(c,1.);}' }));
  sky.add(dome); const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(sky, .02).texture; scene.environmentIntensity = .5; pm.dispose(); dome.geometry.dispose(); dome.material.dispose();
  const sun = new T.DirectionalLight(0xffeed6, 3.3); sun.position.set(-9, 17, 13); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1536 : 2560); sun.shadow.radius = 3.2; sun.shadow.bias = -.0004; sun.shadow.normalBias = .025;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -10, near: 4, far: 42 }); if (grand) { sun.color.set(0xffdfb0); sun.intensity = 3.9; sun.position.set(-14, 17, 11); sun.shadow.mapSize.setScalar(small ? 2048 : 3072); scene.environmentIntensity = .44; Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 }); }
  scene.add(sun, new T.HemisphereLight(0xeaf3ff, 0xcbb9a2, .38));

  const U = { uP: { value: new Array(6).fill(0) }, uPaint: { value: 0 }, uGarden: { value: 0 }, uGlow: { value: 0 }, uA: { value: new T.Color('#f0efeb') }, uB: { value: new T.Color('#f0efeb') } };
  // 部品を、自分の順番が来たら動かす
  const VERT = `
attribute vec3 cen;attribute vec3 ofs;attribute float dl;uniform float uP[6];varying vec3 vW;
vec3 mv(vec3 p){
#if PART > 0
float u=uP[PART];float k=clamp((u*1.28-dl)/.28,0.,1.);
#ifdef OLD
k=k*k;p=cen+(p-cen)*(1.-k)+ofs*k;
#else
float e=1.-pow(1.-k,3.);e+=sin(k*3.14159)*.06*(1.-k);p=cen+(p-cen)*smoothstep(0.,.55,k)+ofs*(1.-e);
#endif
#endif
return p;}
`;
  const inject = (kind = '') => (s: T.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', 'vec3 transformed=mv(position);vW=transformed;');
    if (!s.fragmentShader.includes('#include <color_fragment>')) return;
    const body: Record<string, string> = {
      siding: `float g=smoothstep(0.,.07,fract(vW.y*5.2))*(1.-smoothstep(.97,1.,fract(vW.y*5.2)));vec3 od=mix(vec3(.60,.52,.38),vec3(.80,.74,.62),fbm(vW*vec3(1.5,.32,1.5)));od*=mix(.74,1.,smoothstep(.2,.62,fbm(vW*vec3(3.4,.22,3.4)+7.)));od=mix(od,vec3(.40,.42,.28),.45*smoothstep(1.7,.4,vW.y+fbm(vW*2.)*.9));vec3 c=mix(od,uA,front(uP[2],0.));c=mix(c,uB,front(uPaint,1.));diffuseColor.rgb=c*mix(.70,1.,g);`,
      plank: `float g=smoothstep(0.,.08,fract(vW.x*7.));vec3 nw=mix(diffuse,diffuse*1.18,fbm(vW*vec3(9.,1.,9.)));vec3 od=mix(vec3(.42,.38,.33),vec3(.60,.56,.50),fbm(vW*vec3(8.,.8,8.)));diffuseColor.rgb=mix(od,nw,front(uP[2],0.))*mix(.66,1.,g);`,
      wood: `diffuseColor.rgb*=.86+.28*fbm(vW*vec3(1.2,6.,11.));`,
      rust: `float f=fbm(vW*1.5)*.6+fbm(vW*vec3(5.,2.2,5.))*.4;vec3 c=mix(vec3(.25,.075,.035),vec3(.42,.19,.11),smoothstep(.28,.5,f));c=mix(c,vec3(.50,.36,.29),smoothstep(.5,.68,f));diffuseColor.rgb=c*(.82+.36*ns(vW*14.));`,
      turf: `float f=fbm(vW*2.6);vec3 so=mix(vec3(.38,.27,.17),vec3(.56,.44,.30),f)*(.9+.2*ns(vW*22.));vec3 gr=mix(vec3(.15,.27,.07),vec3(.29,.41,.13),f)*(.85+.3*ns(vW*30.));float d=(vW.x+3.5)/9.6*.62+.04+f*.12;diffuseColor.rgb=mix(so,gr,smoothstep(0.,.06,uP[4]*1.05-d));`,
      grav: `diffuseColor.rgb*=.80+.34*ns(vW*26.);`, block: `diffuseColor.rgb*=(.78+.34*fbm(vW*vec3(2.,.8,2.)))*mix(.72,1.,smoothstep(0.,.06,fract(vW.y*5.)));`, glass: `float r=smoothstep(.42,.5,fract(vW.x*.21-vW.z*.21+vW.y*.16))*(1.-smoothstep(.62,.72,fract(vW.x*.21-vW.z*.21+vW.y*.16)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.60,.68),r*.35);`,
    };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uP[6];uniform float uPaint;uniform float uGlow;uniform vec3 uA;uniform vec3 uB;${NOISE}
float front(float u,float q){float s=clamp((vW.x+3.6+2.7-vW.z)/12.6,0.,1.);float w=(ns(vec3(vW.y*3.,s*4.,q*9.))-.5)*.05+(6.-vW.y)*.012;float a=q>.5?u*1.2-.08:clamp((u-.24)/.54,0.,1.)*1.2-.08;return smoothstep(0.,.012,a-s-w);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (body[kind] ?? '') + `
#ifdef EDGE
{float e=min(min(vW.x+7.1,6.1-vW.x),min(vW.z+4.5,5.5-vW.z));diffuseColor.a*=smoothstep(.05,1.15,e+(fbm(vW*2.2)-.5)*1.5);}
#endif
`);
    if (kind === 'glass') s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.34)*uGlow*.13;');
  };
  const mats = new Map<string, [T.MeshStandardMaterial, T.MeshDepthMaterial]>();
  const mat = (n: string, part: number, old: number) => {
    const k = `${n}${part}${old}`, hit = mats.get(k); if (hit) return hit;
    const d = MATS[n] ?? { c: 0xff00ff }, defines = { PART: part, ...(old && { OLD: '' }) };
    const m = new T.MeshStandardMaterial({ color: d.c, roughness: d.r ?? .9, metalness: d.m ?? 0 });
    if (n === 'glass' && part === 4) { m.transparent = true; m.opacity = .42; m.color.set(0xcfe0e8); m.depthWrite = false; }
    // 風景の中では、敷地の端をまわりの芝になじませる
    if (grand && (n === 'turf' || n === 'grav')) { m.transparent = true; m.name = 'edge'; }
    Object.assign(m.defines ??= {}, defines, grand && (n === 'turf' || n === 'grav') ? { EDGE: '' } : {}); m.onBeforeCompile = inject(d.kind); m.customProgramCacheKey = () => k;
    const z = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); z.defines = { ...z.defines, ...defines }; z.onBeforeCompile = inject(); z.customProgramCacheKey = () => 'd' + k;
    mats.set(k, [m, z]); return [m, z] as [T.MeshStandardMaterial, T.MeshDepthMaterial];
  };
  const groups: T.Mesh[] = [];
  const add = (g: T.BufferGeometry, n: string, part: number, old: number, up = 0, inside = 0) => {
    const [m, z] = mat(n, part, old), o = new T.Mesh(g, m); o.customDepthMaterial = z; o.castShadow = !(n === 'grid' || n === 'crack' || (n === 'glass' && part === 4)); o.receiveShadow = true; o.frustumCulled = false; o.userData = { part, old, up, inside }; scene.add(o); groups.push(o);
  };
  // 9 は、模型の台座。風景の中では置かない
  const up9 = (l: number) => !(grand && l === 9);
  const scale = (a: ArrayLike<number>, k: number) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] * k; return o; };
  const at = (g: T.BufferGeometry, n: string, a: Float32Array, s: number) => g.setAttribute(n, new T.BufferAttribute(a, s));
  for (const r of head.meshes as unknown as (Record<string, number> & { m: string })[]) {
    const g = new T.BufferGeometry(), n = r.n * 3;
    at(g, 'position', scale(new Int16Array(raw.slice(off + r.pos, off + r.pos + n * 2)), 1 / 2000), 3); at(g, 'cen', scale(new Int16Array(raw.slice(off + r.cen, off + r.cen + n * 2)), 1 / 2000), 3);
    at(g, 'normal', scale(new Int8Array(raw, off + r.nor, n), 1 / 127), 3); at(g, 'ofs', scale(new Int8Array(raw, off + r.ofs, n), 1 / 30), 3); at(g, 'dl', scale(new Uint8Array(raw, off + r.dl, r.n), 1 / 250), 1);
    g.setIndex(new T.BufferAttribute(r.big ? new Uint32Array(raw.slice(off + r.idx, off + r.idx + r.i * 4)) : new Uint16Array(raw.slice(off + r.idx, off + r.idx + r.i * 2)), 1)); if (up9(r.l)) add(g, r.m, r.p, r.o, r.l === 9 ? 0 : r.l, r.q);
  }
  // 葉や人の頭などの球は、位置だけ受け取ってここで形にする
  const ico = new T.IcosahedronGeometry(1, 1), key = new Map<string, number>(), vs: number[] = [], id: number[] = [], ip = ico.attributes.position;
  for (let i = 0; i < ip.count; i++) { const v = [ip.getX(i), ip.getY(i), ip.getZ(i)], k = v.map((x) => x.toFixed(3)).join(); let j = key.get(k); if (j === undefined) { j = vs.length / 3; vs.push(...v); key.set(k, j); } id.push(j); }
  const sets = new Map<string, typeof head.balls>(); for (const b of head.balls) { const k = `${b[0]}|${b[1]}|${b[2]}`; (sets.get(k) ?? sets.set(k, []).get(k)!).push(b); }
  for (const [k, L] of sets) {
    const [n, p, o] = k.split('|'), c = vs.length / 3, P = new Float32Array(L.length * c * 3), N = P.slice(), C = P.slice(), D = new Float32Array(L.length * c), I = new Uint32Array(L.length * id.length);
    L.forEach((b, i) => { const q = b.slice(3) as number[]; for (let v = 0; v < c; v++) { const w = i * c + v; D[w] = q[6]; for (let a = 0; a < 3; a++) { P[w * 3 + a] = q[a] + vs[v * 3 + a] * q[3 + a]; N[w * 3 + a] = vs[v * 3 + a]; C[w * 3 + a] = q[a]; } } id.forEach((v, j) => { I[i * id.length + j] = i * c + v; }); });
    const g = new T.BufferGeometry(); at(g, 'position', P, 3); at(g, 'normal', N, 3); at(g, 'cen', C, 3); at(g, 'ofs', new Float32Array(P.length), 3); at(g, 'dl', D, 1); g.setIndex(new T.BufferAttribute(I, 1)); add(g, n, +p, +o);
  }
  // 地面に落ちる影だけを受ける板
  const floor = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: grand ? .42 : .2, color: grand ? 0x16240c : 0x3a3a48 })); floor.rotation.x = -Math.PI / 2; floor.position.y = grand ? 0 : -.42; floor.receiveShadow = true; scene.add(floor);

  // ---- 動き
  const want: Record<Part, number> = { roof: 0, wall: 0, solar: 0, garden: 0 }, u: Record<Part, number> = { roof: 0, wall: 0, solar: 0, garden: 0 };
  let work: (p: Part, u: number) => void = () => {}, raf = 0, last = 0, color = '#f0efeb', painting = false, dead = false, seen = true;
  let yaw = VIEW.base[0], tilt = VIEW.base[1], near = 1, look = small ? 2.75 : VIEW.base[3], vy = 0, dy = 0, dt2 = 0, hold = 0;
  // close は、屋根だけに寄った場面（太陽光のページ）。向きを固定し、パネルをゆっくり載せる
  if (close) { [yaw, tilt, near, look] = close.view; }
  if (grand) { yaw = grand.yaw; tilt = grand.tilt; }
  // 分解。階ごとに、少しずつ遅れて持ち上がる
  let op = 0, opTo = 0, onFrame: (at: [number, number][], open: number) => void = () => {};
  const UPS = [0, 2.7, 4.9, 6.2], lift = (l: number) => (l ? UPS[l] * ease((op - (3 - l) * .07) / .84) : 0), v3 = new T.Vector3();
  const time = (p: Part) => (close && p === 'solar' ? close.time : TIME[p]);
  const focus = (): Part | null => { let b: Part | null = null; for (const p of ID) if (want[p] && u[p] > 0 && u[p] < .93) b = p; return b; };
  const apply = () => {
    ID.forEach((p, i) => { U.uP.value[i + 1] = u[p]; });
    U.uP.value[5] = want.wall ? Math.min(ease(u.wall / .24), 1 - ease((u.wall - .8) / .2)) : 0;
    U.uGlow.value = ease((u.roof + u.wall + u.solar + u.garden - 3.2) / .8);
    for (const g of groups) { const { part, old } = g.userData as { part: number; old: number }, v = U.uP.value[part]; g.visible = (part === 0 || (old ? v < 1 : v > 0)) && (!g.userData.inside || op > 0); g.position.y = lift(g.userData.up as number); }
    gl.shadowMap.needsUpdate = true;
  };
  const place = () => {
    if (grand) {
      const w = canvas.clientWidth, h = canvas.clientHeight, [x0, y0, unit] = grand.place(), y = yaw + dy + op * .1, x = Math.max(.12, Math.min(1.1, tilt + dt2 + op * .13)), dist = h / (2 * Math.tan((cam.fov * Math.PI) / 360) * unit);
      cam.aspect = w / h; cam.position.set(-.4 + Math.sin(y) * Math.cos(x) * dist, Math.sin(x) * dist, .4 + Math.cos(y) * Math.cos(x) * dist); cam.lookAt(-.4, 0, .4); cam.near = Math.max(1, dist - 30); cam.far = dist + 60; cam.setViewOffset(w, h, w / 2 - x0, h / 2 - y0, w, h); cam.updateMatrixWorld();
      onFrame(grand.marks.map((m) => { v3.set(m.at[0], m.at[1] + lift(m.up), m.at[2]).project(cam); return [((v3.x + 1) / 2) * w, ((1 - v3.y) / 2) * h]; }), op); return;
    }
    const w = canvas.clientWidth, h = canvas.clientHeight, [pt, pb] = pad(), vh = Math.max(200, h - pt - pb), a = w / vh, half = Math.tan((cam.fov * Math.PI) / 360);
    // 横長でも縦長でも、敷地全体が入る距離に置く
    const dist = Math.max((small ? 7.7 : 7.6) / (half * a), (small ? 5.4 : 6.05) / half) * near, y = yaw + dy, x = Math.max(.1, Math.min(1.1, tilt + dt2));
    cam.aspect = a; const [ax, az] = close?.at ?? [-.4, .5]; cam.position.set(ax + Math.sin(y) * Math.cos(x) * dist, look + Math.sin(x) * dist, az + Math.cos(y) * Math.cos(x) * dist); cam.lookAt(ax, look, az); cam.far = dist + 60; cam.setViewOffset(w, vh, 0, -pt, w, h);
  };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75)); gl.setSize(w, h, false); kick(); };
  const frame = (t: number) => {
    raf = 0; if (dead) return;
    const d = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = false, moved = false;
    for (const p of ID) {
      // 太陽光は屋根が直ってから載せ、外すときは先に外す
      const to = p === 'solar' ? (want.solar && u.roof > .97 ? 1 : 0) : p === 'roof' ? (want.roof || u.solar > 0 ? 1 : 0) : want[p];
      if (u[p] !== to) { u[p] = to > u[p] ? Math.min(to, u[p] + d / time(p)) : Math.max(to, u[p] - d / (time(p) * .3)); work(p, u[p]); moved = true; }
    }
    if (painting) { U.uPaint.value = Math.min(1, U.uPaint.value + d / 1.3); moved = true; if (U.uPaint.value >= 1) { painting = false; U.uA.value.copy(U.uB.value); U.uPaint.value = 0; } }
    if (op !== opTo) { op = opTo > op ? Math.min(opTo, op + d / 2.1) : Math.max(opTo, op - d / 1.5); moved = true; }
    if (moved) { apply(); busy = true; }
    if (!hold) { dy += vy * d; vy *= Math.exp(-d * 4); if (Math.abs(vy) > .01) busy = true; }
    const f = grand ? null : focus(), v = grand ? [grand.yaw, grand.tilt, 1, 0] : close?.view ?? VIEW[f ?? 'base'], k = 1 - Math.exp(-d * 1.9), go = (c: number, x: number) => { const n = c + (x - c) * k; if (Math.abs(n - x) > .0008) busy = true; return n; };
    yaw = go(yaw, v[0]); tilt = go(tilt, v[1]); near = go(near, small && !close ? 1 : v[2]); look = go(look, small && !close ? 2.75 : v[3]);
    if (f && !hold) { dy = go(dy, 0); dt2 = go(dt2, 0); }
    place(); gl.render(scene, cam); if (busy || hold) kick();
  };
  const kick = () => { if (!raf && !dead && seen && !document.hidden) { if (performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(frame); } };
  // つまんで回す。縦のなぞりは、ページのスクロールに譲る
  let px = 0, py = 0;
  const down = (e: PointerEvent) => { hold = e.pointerId || 1; px = e.clientX; py = e.clientY; vy = 0; canvas.setPointerCapture(e.pointerId); kick(); };
  const move = (e: PointerEvent) => { if (!hold) return; const x = (px - e.clientX) * .006; dy += x; vy = x * 45; if (e.pointerType === 'mouse') dt2 = Math.max(-.32, Math.min(.5, dt2 + (e.clientY - py) * .004)); px = e.clientX; py = e.clientY; kick(); };
  const up = () => { hold = 0; vy = Math.max(-2.4, Math.min(2.4, vy)); kick(); };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  const ro = new ResizeObserver(size); ro.observe(canvas); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }); io.observe(canvas); document.addEventListener('visibilitychange', kick);
  apply(); size();
  return {
    set(p, on, now) { want[p] = +on; if (now) { u[p] = +on; work(p, u[p]); apply(); } kick(); },
    paint(hex) { if (hex === color) return; color = hex; if (painting) U.uA.value.copy(U.uB.value); U.uB.value.set(hex); if (u.wall < .24) { U.uA.value.set(hex); U.uPaint.value = 0; painting = false; } else { U.uPaint.value = 0; painting = true; } kick(); },
    onWork(f) { work = f; },
    open(on, now) { opTo = +on; if (now) { op = +on; apply(); } kick(); }, onFrame(f) { onFrame = f; },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', kick); for (const g of groups) g.geometry.dispose(); for (const [m, z] of mats.values()) { m.dispose(); z.dispose(); } gl.dispose(); },
  };
}
