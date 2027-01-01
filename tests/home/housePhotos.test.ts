import { globSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';

test('家の写真には、軽い AVIF と、古いブラウザ用の WebP がそろっている', () => {
  // m- で始まるのは、外壁の色を重ねるための形だけの画像
  const photos = globSync('public/house/*.webp').filter((path) => !/[\\/]m-/.test(path));
  expect(photos.length).toBeGreaterThan(0);
  for (const path of photos) expect(statSync(path.replace('.webp', '.avif')).size).toBeLessThan(statSync(path).size);
});
