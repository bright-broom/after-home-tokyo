import * as T from 'three';

/** 家の部品1つ。part は動かす工事の番号、old は工事の前だけ見せるもの、up は持ち上がる階、inside は分解したときだけ見せるもの */
export interface Piece {
  geometry: T.BufferGeometry;
  material: string;
  part: number;
  old: number;
  up: number;
  inside: number;
}

/** 模型の台座の階の番号 */
const PEDESTAL = 9;

const scale = (a: ArrayLike<number>, k: number) => {
  const o = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) o[i] = a[i] * k;
  return o;
};
const at = (g: T.BufferGeometry, n: string, a: Float32Array, s: number) =>
  g.setAttribute(n, new T.BufferAttribute(a, s));

/** public/house.gz（assets-src/model/export3d.py が書き出す）を読み込み、形に直す */
export async function loadPieces({ pedestal }: { pedestal: boolean }): Promise<Piece[]> {
  const res = await fetch('/house.gz');
  if (!res.ok || !res.body) throw new Error('house');
  // 配信側が解凍済みで渡すこともあるので、先頭を見て決める
  let raw = await res.arrayBuffer();
  if (new Uint8Array(raw, 0, 2)[0] === 0x1f && new Uint8Array(raw, 0, 2)[1] === 0x8b)
    raw = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const hl = new DataView(raw).getUint32(0, true),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, hl))) as {
      meshes: Record<string, number>[] & { m: string }[];
      balls: [string, number, number, ...number[]][];
    },
    off = 4 + hl;

  const pieces: Piece[] = [];
  for (const r of head.meshes as unknown as (Record<string, number> & { m: string })[]) {
    const g = new T.BufferGeometry(),
      n = r.n * 3;
    at(g, 'position', scale(new Int16Array(raw.slice(off + r.pos, off + r.pos + n * 2)), 1 / 2000), 3);
    at(g, 'cen', scale(new Int16Array(raw.slice(off + r.cen, off + r.cen + n * 2)), 1 / 2000), 3);
    at(g, 'normal', scale(new Int8Array(raw, off + r.nor, n), 1 / 127), 3);
    at(g, 'ofs', scale(new Int8Array(raw, off + r.ofs, n), 1 / 30), 3);
    at(g, 'dl', scale(new Uint8Array(raw, off + r.dl, r.n), 1 / 250), 1);
    g.setIndex(
      new T.BufferAttribute(
        r.big
          ? new Uint32Array(raw.slice(off + r.idx, off + r.idx + r.i * 4))
          : new Uint16Array(raw.slice(off + r.idx, off + r.idx + r.i * 2)),
        1,
      ),
    );
    if (pedestal || r.l !== PEDESTAL)
      pieces.push({ geometry: g, material: r.m, part: r.p, old: r.o, up: r.l === PEDESTAL ? 0 : r.l, inside: r.q });
  }
  // 葉や人の頭などの球は、位置だけ受け取ってここで形にする
  const ico = new T.IcosahedronGeometry(1, 1),
    key = new Map<string, number>(),
    vs: number[] = [],
    id: number[] = [],
    ip = ico.attributes.position;
  for (let i = 0; i < ip.count; i++) {
    const v = [ip.getX(i), ip.getY(i), ip.getZ(i)],
      k = v.map((x) => x.toFixed(3)).join();
    let j = key.get(k);
    if (j === undefined) {
      j = vs.length / 3;
      vs.push(...v);
      key.set(k, j);
    }
    id.push(j);
  }
  const sets = new Map<string, typeof head.balls>();
  for (const b of head.balls) {
    const k = `${b[0]}|${b[1]}|${b[2]}`;
    (sets.get(k) ?? sets.set(k, []).get(k)!).push(b);
  }
  for (const [k, L] of sets) {
    const [n, p, o] = k.split('|'),
      c = vs.length / 3,
      P = new Float32Array(L.length * c * 3),
      N = P.slice(),
      C = P.slice(),
      D = new Float32Array(L.length * c),
      I = new Uint32Array(L.length * id.length);
    L.forEach((b, i) => {
      const q = b.slice(3) as number[];
      for (let v = 0; v < c; v++) {
        const w = i * c + v;
        D[w] = q[6];
        for (let a = 0; a < 3; a++) {
          P[w * 3 + a] = q[a] + vs[v * 3 + a] * q[3 + a];
          N[w * 3 + a] = vs[v * 3 + a];
          C[w * 3 + a] = q[a];
        }
      }
      id.forEach((v, j) => {
        I[i * id.length + j] = i * c + v;
      });
    });
    const g = new T.BufferGeometry();
    at(g, 'position', P, 3);
    at(g, 'normal', N, 3);
    at(g, 'cen', C, 3);
    at(g, 'ofs', new Float32Array(P.length), 3);
    at(g, 'dl', D, 1);
    g.setIndex(new T.BufferAttribute(I, 1));
    pieces.push({ geometry: g, material: n, part: +p, old: +o, up: 0, inside: 0 });
  }
  ico.dispose();
  return pieces;
}
