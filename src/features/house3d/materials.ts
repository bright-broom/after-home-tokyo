import * as T from 'three';
import { EDGE_FADE, FRAGMENT_COMMON, PATTERNS, VERT } from './shaders';

/** c は色、r は粗さ、m は金属らしさ、kind は模様 */
type Mat = { c: number; r?: number; m?: number; kind?: string };
const MATS: Record<string, Mat> = {
  alu: { c: 0xb9bcbe, r: 0.35, m: 0.7 },
  steel: { c: 0xc3c7c9, r: 0.28, m: 0.8 },
  bark: { c: 0x6b543f },
  block: { c: 0xa9a8a1, kind: 'block' },
  conc: { c: 0xc6c6c2 },
  copper: { c: 0xc58258, m: 0.7, r: 0.35 },
  crack: { c: 0x3a322a },
  dark: { c: 0x2c2f33, r: 0.5 },
  fabric: { c: 0xb9c0c2, r: 0.95 },
  linen: { c: 0xf1ede4, r: 0.95 },
  water: { c: 0xa9cddb, r: 0.1 },
  fig: { c: 0xf5f5f3, r: 0.6 },
  frame: { c: 0x25282c, r: 0.45 },
  furn: { c: 0xcfa678, r: 0.5, kind: 'wood' },
  glass: { c: 0x3a4a55, r: 0.06, m: 0.35, kind: 'glass' },
  grav: { c: 0xbdbbb5, kind: 'grav' },
  grid: { c: 0x9fb0c4, r: 0.4 },
  inner: { c: 0xeeece6 },
  lawn: { c: 0x6f9147 },
  leaf: { c: 0x6f8f4e },
  leaf2: { c: 0x8eaa62 },
  metal: { c: 0x32383d, r: 0.42, m: 0.35 },
  oldroof: { c: 0x8a4d35, r: 0.95, kind: 'rust' },
  plain: { c: 0xeeede9 },
  ply: { c: 0xdcc3a0, kind: 'wood' },
  pv: { c: 0x16294f, r: 0.16, m: 0.3 },
  siding: { c: 0xf0efeb, r: 0.75, kind: 'siding' },
  tile: { c: 0xdfe6e8 },
  turf: { c: 0x7c9b4f, r: 1, kind: 'turf' },
  weed: { c: 0x8c9148 },
  weed2: { c: 0xb3a45c },
  white: { c: 0xf4f4f2, r: 0.4 },
  wood: { c: 0xc89263, r: 0.6, kind: 'plank' },
  woody: { c: 0xc99768, r: 0.6, kind: 'wood' },
};

/** 表示用と、影用の材質 */
export type MaterialPair = [T.MeshStandardMaterial, T.MeshDepthMaterial];

/** 家の材質を、必要になったものから作る。uniforms で工事の進み具合と外壁の色を全体に伝える */
export function createMaterials(grand: boolean) {
  const uniforms = {
    uP: { value: [0, 0, 0, 0, 0, 0] },
    uPaint: { value: 0 },
    uGlow: { value: 0 },
    uA: { value: new T.Color('#f0efeb') },
    uB: { value: new T.Color('#f0efeb') },
  };
  const inject =
    (kind = '') =>
    (s: T.WebGLProgramParametersWithUniforms) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n' + VERT)
        .replace('#include <begin_vertex>', 'vec3 transformed=mv(position);vW=transformed;');
      if (!s.fragmentShader.includes('#include <color_fragment>')) return;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\n' + FRAGMENT_COMMON)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + (PATTERNS[kind] ?? '') + EDGE_FADE);
      if (kind === 'glass')
        s.fragmentShader = s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.34)*uGlow*.13;',
        );
    };
  const mats = new Map<string, MaterialPair>();
  const get = (n: string, part: number, old: number): MaterialPair => {
    const k = `${n}${part}${old}`,
      hit = mats.get(k);
    if (hit) return hit;
    const d = MATS[n] ?? { c: 0xff00ff },
      defines = { PART: part, ...(old && { OLD: '' }) };
    const m = new T.MeshStandardMaterial({ color: d.c, roughness: d.r ?? 0.9, metalness: d.m ?? 0 });
    if (n === 'glass' && part === 4) {
      m.transparent = true;
      m.opacity = 0.42;
      m.color.set(0xcfe0e8);
      m.depthWrite = false;
    }
    // 風景の中では、敷地の端をまわりの芝になじませる
    if (grand && (n === 'turf' || n === 'grav')) {
      m.transparent = true;
      m.name = 'edge';
    }
    Object.assign((m.defines ??= {}), defines, grand && (n === 'turf' || n === 'grav') ? { EDGE: '' } : {});
    m.onBeforeCompile = inject(d.kind);
    m.customProgramCacheKey = () => k;
    const z = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    z.defines = { ...z.defines, ...defines };
    z.onBeforeCompile = inject();
    z.customProgramCacheKey = () => 'd' + k;
    const pair: MaterialPair = [m, z];
    mats.set(k, pair);
    return pair;
  };
  return {
    uniforms,
    get,
    dispose() {
      for (const pair of mats.values()) for (const m of pair) m.dispose();
    },
  };
}
