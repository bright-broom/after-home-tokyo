import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { PowerDay } from '@/features/solar/PowerDay';

test('場面を押すと、家の説明が切り替わる', async () => {
  const user = userEvent.setup();
  render(<PowerDay />);
  expect(screen.getByRole('img', { name: /蓄電池にたまる朝の家/ })).toBeTruthy();
  await user.click(screen.getByRole('radio', { name: /^停電/ }));
  expect(screen.getByRole('img', { name: /明かりが消えた夜/ })).toBeTruthy();
});
