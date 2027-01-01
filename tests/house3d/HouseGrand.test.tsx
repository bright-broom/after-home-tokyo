import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { HouseGrand } from '@/features/house3d/HouseGrand';

const house = { set: vi.fn(), paint: vi.fn(), open: vi.fn(), onFrame: vi.fn(), dispose: vi.fn() };
const createHouse = vi.hoisted(() => vi.fn());
vi.mock('@/features/house3d/createHouse', () => ({ createHouse }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
});

test('3Dが使えない環境では、代わりの絵を出す', async () => {
  createHouse.mockRejectedValue(new Error('webgl'));
  const { container } = render(<HouseGrand />);
  await vi.waitFor(() => expect(container.querySelector('img.flat')?.getAttribute('src')).toBe('/house.webp'));
  await userEvent.setup().click(screen.getAllByRole('button', { name: '家を分解して見る' })[0]);
  expect(container.querySelector('img.flat')?.getAttribute('src')).toBe('/house-open.webp');
});
test('分解、工事の前、外壁の色を3Dに伝え、離れるときに片付ける', async () => {
  createHouse.mockResolvedValue(house);
  const user = userEvent.setup();
  const { container, unmount } = render(<HouseGrand />);
  await vi.waitFor(() => expect(container.querySelector('.gh.ready')).toBeTruthy());
  await user.click(screen.getAllByRole('button', { name: '家を分解して見る' })[0]);
  expect(house.open).toHaveBeenLastCalledWith(true, true);
  await user.click(screen.getByRole('radio', { name: '森' }));
  expect(house.paint).toHaveBeenLastCalledWith('#3f6150');
  await user.click(screen.getByRole('button', { name: '工事の前を見る' }));
  expect(house.set).toHaveBeenLastCalledWith('garden', false, true);
  unmount();
  expect(house.dispose).toHaveBeenCalledOnce();
});
