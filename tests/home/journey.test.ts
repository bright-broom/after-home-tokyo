import { expect, test } from 'vitest';
import { gateShape, LENGTH, OPEN_AT, sceneAt, stillAt } from '@/features/home/journey';

test('家が開き、窓が広がり、昼から停電、明かりが戻るまで順に進む', () => {
  expect(sceneAt(0)).toMatchObject({ phase: 'shut', house: 0, gate: 0, caption: 0 });
  expect(sceneAt(OPEN_AT)).toMatchObject({ phase: 'open', house: 1, gate: 0 });
  expect(sceneAt(1.9)).toMatchObject({ phase: 'film', gate: 1, charge: 1, night: 0, outage: 0, caption: 0 });
  expect(sceneAt(2.3)).toMatchObject({ night: 1, outage: 1, supply: 0, light: 0, caption: 1 });
  expect(sceneAt(LENGTH)).toMatchObject({ supply: 1, light: 1, caption: 2 });
});

test('動きを減らす設定では、途中の形を出さない', () => {
  for (let at = 0; at <= LENGTH; at += 0.05) {
    const { house, gate, night, outage, light } = stillAt(at);
    for (const value of [house, gate, night, outage, light]) expect([0, 1]).toContain(value);
  }
  expect(stillAt(LENGTH).light).toBe(1);
});

test('窓の形は、最初は窓の四隅、最後は画面の四隅になる', () => {
  const corners = [
    [10, 20],
    [30, 22],
    [30, 40],
    [10, 38],
  ] as const;
  expect(gateShape(corners, 100, 80, 0)).toBe('polygon(10.0px 20.0px, 30.0px 22.0px, 30.0px 40.0px, 10.0px 38.0px)');
  expect(gateShape(corners, 100, 80, 1)).toBe('polygon(0.0px 0.0px, 100.0px 0.0px, 100.0px 80.0px, 0.0px 80.0px)');
});
