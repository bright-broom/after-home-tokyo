import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { powerModes } from '@/data/solar';
import { EnergyFlow } from '@/features/solar/EnergyFlow';
import { routes } from '@/features/solar/energyRoutes';

const picture = { src: '/a.webp', srcSet: '/a.webp 1w', width: 1, height: 1 };

test('場面を押すと、説明と絵の読み上げが変わる', async () => {
  render(<EnergyFlow picture={picture} avif="/a.avif 1w" sizes="1px" />);
  for (const mode of powerModes) {
    await userEvent.click(screen.getByRole('radio', { name: mode.name }));
    expect(screen.getByRole('heading', { name: mode.title })).toBeTruthy();
    expect(screen.getByRole('img', { name: mode.alt })).toBeTruthy();
  }
});

test('発電は昼間だけ、蓄電池から使うのは夜間と停電時だけ', () => {
  const colors = (mode: (typeof powerModes)[number]['id']) =>
    new Set(routes.filter((route) => route.modes.includes(mode)).map((route) => route.color));
  expect(colors('day')).toEqual(new Set(['#ffd254', '#42ddff']));
  expect(colors('night')).toEqual(new Set(['#55f876', '#42ddff']));
  expect(colors('outage')).toEqual(new Set(['#55f876', '#42ddff']));
});
