import { expect, test } from 'vitest';
import { LENGTH, OPEN_AT, sceneAt, stillAt } from '@/features/home/journey';

test('家が開いて閉じ、昼、夜、停電、明かりが戻る順に進む', () => {
  expect(sceneAt(0)).toMatchObject({ phase: 'shut', lift: 0, night: 0 });
  expect(sceneAt(OPEN_AT)).toMatchObject({ phase: 'open', lift: 1 });
  expect(sceneAt(1.98)).toMatchObject({ phase: 'day', lift: 0, charge: 1, night: 0 });
  expect(sceneAt(2.4)).toMatchObject({ phase: 'night', night: 1, outage: 0 });
  expect(sceneAt(2.55)).toMatchObject({ phase: 'outage', outage: 1, supply: 0, back: 0 });
  expect(sceneAt(LENGTH)).toMatchObject({ phase: 'back', supply: 1, back: 1 });
});

test('動きを減らす設定では、途中の形を出さない', () => {
  for (let at = 0; at <= LENGTH; at += 0.05) {
    const { lift, night, outage, back } = stillAt(at);
    for (const value of [lift, night, outage, back]) expect([0, 1]).toContain(value);
  }
  expect(stillAt(LENGTH).phase).toBe('back');
});
