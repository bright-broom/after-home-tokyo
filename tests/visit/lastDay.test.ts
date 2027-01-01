import { expect, test } from 'vitest';
import { lastDay } from '@/features/visit/lastDay';

test.each([
  ['2026-12-01', '2026-12-08'],
  ['2026-12-28', '2027-01-04'],
  ['2028-02-25', '2028-03-03'],
])('%s に受け取ったら %s まで', (received, expected) =>
  expect(lastDay(received)?.toISOString().slice(0, 10)).toBe(expected),
);
test.each(['2026-02-30', ''])('「%s」は日付として扱わない', (received) => expect(lastDay(received)).toBeNull());
test('年を打ちかけの日付では、期限を出さない', () => expect(lastDay('0020-12-28')).toBeNull());
