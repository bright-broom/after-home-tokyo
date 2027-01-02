import { expect, test } from 'vitest';
import { LENGTH, OPEN_AT, sceneAt } from '@/features/home/journey';

test('スクロールで家が開き、開いたまま次の区画へ進む', () => {
  expect(sceneAt(0)).toEqual({ phase: 'shut', lift: 0, leave: 0 });
  expect(sceneAt(OPEN_AT)).toEqual({ phase: 'open', lift: 1, leave: 1 });
  expect(sceneAt(LENGTH)).toEqual({ phase: 'open', lift: 1, leave: 1 });
});

test('家を留めておく長さは、画面1つ分より短い', () => {
  expect(LENGTH).toBeLessThan(1);
});

test('家は、途中で飛ばずに少しずつ開く', () => {
  for (let at = 0; at < LENGTH; at += 0.01) {
    const step = sceneAt(at + 0.01).lift - sceneAt(at).lift;
    expect(step).toBeGreaterThanOrEqual(0);
    expect(step).toBeLessThan(0.05);
  }
});
