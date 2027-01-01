import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { afterEach, expect, test, vi } from 'vitest';
import { loadPieces } from '@/features/house3d/model';

const file = await readFile('public/house.gz');
afterEach(() => vi.unstubAllGlobals());

test.each([
  ['圧縮されたまま', file],
  ['配信側で解凍済み', gunzipSync(file)],
])('%s届いても、家の部品を読み込める', async (_, body) => {
  vi.stubGlobal('fetch', async () => new Response(new Uint8Array(body)));
  const pieces = await loadPieces({ pedestal: false });
  expect(new Set(pieces.map((piece) => piece.part))).toEqual(new Set([0, 1, 2, 3, 4, 5]));
  for (const { geometry } of pieces) expect(geometry.attributes.position.count).toBe(geometry.attributes.dl.count);
});
test('台座は、頼んだときだけ入れる', async () => {
  vi.stubGlobal('fetch', async () => new Response(new Uint8Array(file)));
  const [withPedestal, without] = [await loadPieces({ pedestal: true }), await loadPieces({ pedestal: false })];
  expect(withPedestal.length).toBeGreaterThan(without.length);
});
test('読み込めなければ失敗にする（代わりの絵を出すため）', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
  await expect(loadPieces({ pedestal: false })).rejects.toThrow('house');
});
