import { expect, test } from 'vitest';
import { areas, bills, estimate, type Area } from '@/features/solar/calculateSolar';

test('東京、4kW、蓄電池なしの計算', () => {
  const result = estimate({ area: '東京都', bill: 13915, kw: 4, battery: 0 })!;
  expect(result.made).toBe(4536);
  expect(Math.round(result.used)).toBe(1361);
  expect(Math.round(result.saved)).toBe(42185);
  expect(Math.round(result.sold)).toBe(3175);
});
test('どの条件でも、使う分と売る分の合計は発電量に等しく、使っている電気を超えない', () => {
  for (const area of Object.keys(areas) as Area[])
    for (const bill of [1000, ...Object.values(bills), 200000])
      for (const kw of [3, 4, 5, 6, 8]) {
        let previous = -1;
        for (const battery of [0, 5, 10]) {
          const result = estimate({ area, bill, kw, battery })!;
          expect(result.used + result.sold).toBeCloseTo(result.made, 6);
          expect(result.sold).toBeGreaterThanOrEqual(0);
          expect(result.used).toBeLessThanOrEqual(((bill * 12) / 31) * 0.9 + 1e-6);
          expect(result.used).toBeGreaterThanOrEqual(previous);
          previous = result.used;
        }
      }
});
test.each([NaN, 0, -1, 1e9])('電気代が %d なら計算しない', (bill) =>
  expect(estimate({ area: '東京都', bill, kw: 4, battery: 0 })).toBeNull(),
);
