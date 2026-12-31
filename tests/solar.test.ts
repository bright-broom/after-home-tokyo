import test from 'node:test';
import assert from 'node:assert/strict';
import { areas, bills, estimate, lastDay, type Area } from '../src/lib/solar.ts';

test('東京、4kW、蓄電池なしの計算', () => {
  const r = estimate({ area: '東京都', bill: 13915, kw: 4, battery: 0 })!;
  assert.equal(r.made, 4536); assert.equal(Math.round(r.used), 1361); assert.equal(Math.round(r.saved), 42185); assert.equal(Math.round(r.sold), 3175);
});
test('どの条件でも、使う分と売る分の合計は発電量に等しく、使っている電気を超えない', () => {
  for (const area of Object.keys(areas) as Area[]) for (const bill of [1000, ...Object.values(bills), 200000]) for (const kw of [3, 4, 5, 6, 8]) {
    let before = -1;
    for (const battery of [0, 5, 10]) {
      const r = estimate({ area, bill, kw, battery })!;
      assert.ok(Math.abs(r.used + r.sold - r.made) < 1e-6); assert.ok(r.sold >= 0 && r.used <= (bill * 12 / 31) * 0.9 + 1e-6); assert.ok(r.used >= before); before = r.used;
    }
  }
});
test('入力がおかしければ計算しない', () => { for (const bill of [NaN, 0, -1, 1e9]) assert.equal(estimate({ area: '東京都', bill, kw: 4, battery: 0 }), null); });
test('クーリング・オフは受け取った日を1日目として8日目まで', () => {
  const s = (d: string) => lastDay(d)?.toISOString().slice(0, 10);
  assert.equal(s('2026-12-01'), '2026-12-08'); assert.equal(s('2026-12-28'), '2027-01-04'); assert.equal(s('2028-02-25'), '2028-03-03'); assert.equal(s('2026-02-30'), undefined); assert.equal(s(''), undefined);
});
