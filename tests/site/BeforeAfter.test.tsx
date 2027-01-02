import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { BeforeAfter } from '@/features/services/BeforeAfter';

test('矢印キーで、工事の前と後の境目を動かせる', async () => {
  const user = userEvent.setup();
  const { container } = render(<BeforeAfter />);
  await user.tab();
  const slider = screen.getByRole<HTMLInputElement>('slider');
  const start = Number(slider.value);
  await user.keyboard('{ArrowLeft}{ArrowLeft}');
  expect(Number(slider.value)).toBe(start - 2);
  expect(container.querySelector<HTMLElement>('.compare')!.style.getPropertyValue('--at')).toBe(`${start - 2}%`);
});
