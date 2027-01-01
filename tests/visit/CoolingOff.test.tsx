import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { CoolingOff } from '@/features/visit/CoolingOff';

test('受け取った日を打つと、期限が出る', async () => {
  const user = userEvent.setup();
  render(<CoolingOff />);
  expect(screen.getByText('日付を入れてください')).toBeTruthy();
  await user.click(screen.getAllByRole('spinbutton')[0]);
  await user.keyboard('20261228');
  expect(screen.getByText('2027年1月4日(月)')).toBeTruthy();
});
