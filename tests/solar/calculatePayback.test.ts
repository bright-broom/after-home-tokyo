import { expect, test } from 'vitest';
import { payback } from '@/features/solar/calculatePayback';

const quote = { kwh: '5000', use: '40', yen: '31', cost: '130' };

test('減る電気代と回収の年数', () => {
  const { saved, years } = payback(quote);
  expect(saved).toBe(62000);
  expect(years).toBeCloseTo(20.97, 2);
});
test('使う割合は100%を超えない', () => expect(payback({ ...quote, use: '250' }).saved).toBe(155000));
test.each(['', 'abc', '-1'])('発電量が「%s」なら計算しない', (kwh) =>
  expect(payback({ ...quote, kwh })).toEqual({ saved: null, years: null }),
);
test('減る電気代が0なら、回収の年数は出さない', () =>
  expect(payback({ ...quote, use: '0' })).toEqual({ saved: 0, years: null }));
