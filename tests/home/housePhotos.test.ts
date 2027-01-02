import { globSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import shape from '@/features/home/houseShape.json';

test('家の写真には、軽い AVIF と、古いブラウザ用の WebP がそろっている', () => {
  // m- で始まるのは、外壁の色を重ねるための形だけの画像
  const photos = globSync('src/assets/house/*.webp').filter((path) => !/[\\/]m-/.test(path));
  expect(photos.length).toBeGreaterThan(0);
  for (const path of photos) expect(statSync(path.replace('.webp', '.avif')).size).toBeLessThan(statSync(path).size);
});

test('写真の大きさと、重ねる位置の記録（houseShape.json）が合っている', async () => {
  for (const name of ['day', 'clean', 'night', 'out', 'home']) {
    const { width, height } = await sharp(`src/assets/house/${name}.webp`).metadata();
    expect(height / width).toBeCloseTo(shape.height / shape.width, 3);
  }
  for (const [name, floor] of Object.entries(shape.floors)) {
    const day = await sharp('src/assets/house/day.webp').metadata();
    const { width } = await sharp(`src/assets/house/${name}.webp`).metadata();
    expect((width / day.width) * 100).toBeCloseTo(floor.width, 1);
  }
});
