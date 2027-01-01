import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { Estimate } from '@/features/solar/Estimate';
import { Savings } from '@/features/solar/Savings';
import { SolarSentence } from '@/features/solar/SolarSentence';

test('人数を選ぶと、平均の電気代が入る', async () => {
  const user = userEvent.setup();
  render(<Estimate />);
  await user.click(screen.getByRole('button', { name: /ご家族の人数/ }));
  await user.click(screen.getByRole('option', { name: '1人' }));
  expect((screen.getByLabelText('1か月の電気代') as HTMLInputElement).value).toBe('7337');
});
test('電気代を空にしても壊れず、入力を促す。打つとすぐに計算する', async () => {
  const user = userEvent.setup();
  render(<Estimate />);
  const bill = screen.getByLabelText('1か月の電気代');
  await user.clear(bill);
  expect(screen.getByText('電気代を入れてください')).toBeTruthy();
  await user.type(bill, '13915');
  expect(screen.getByText('約42,000円')).toBeTruthy();
});
test('見積書の数字を変えると、結果が変わる', async () => {
  const user = userEvent.setup();
  render(<Savings start={{ kwh: '5000', use: '40', yen: '31', cost: '130' }} />);
  expect(screen.getByText('62,000円')).toBeTruthy();
  await user.clear(screen.getByLabelText('設置にかかる費用'));
  expect(screen.getByText('計算できません')).toBeTruthy();
});
test('文の中の選択を変えると、金額が変わる', async () => {
  const user = userEvent.setup();
  const { container } = render(<SolarSentence />);
  const amount = () => container.querySelector('output')!.textContent;
  const before = amount();
  await user.click(screen.getByRole('button', { name: /蓄電池/ }));
  await user.click(screen.getByRole('option', { name: '10kWh' }));
  expect(amount()).not.toBe(before);
});
test('電気代が計算できる範囲を超えたら、範囲を伝える', async () => {
  const user = userEvent.setup();
  render(<Estimate />);
  const bill = screen.getByLabelText('1か月の電気代');
  await user.clear(bill);
  await user.type(bill, '250000');
  expect(screen.getByText('200,000円までで入れてください')).toBeTruthy();
});
