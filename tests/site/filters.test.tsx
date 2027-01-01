import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { news } from '@/data/news';
import { works } from '@/data/works';
import { NewsPage } from '@/features/news/NewsPage';
import { WorksPage } from '@/features/works/WorksPage';

const picture = { src: '/a.webp', srcSet: '/a.webp 640w', width: 640, height: 480 };
const pictures = Object.fromEntries(works.map((work) => [work.image, picture]));

test('施工例を種類で絞り込み、なければ準備中と出す', async () => {
  const user = userEvent.setup();
  render(<WorksPage pictures={pictures} />);
  expect(screen.getAllByRole('article')).toHaveLength(works.length);
  await user.click(screen.getByRole('radio', { name: '浄水' }));
  expect(screen.getAllByRole('article')).toHaveLength(works.filter((work) => work.kind === 'water').length);
  await user.click(screen.getByRole('radio', { name: '外壁・屋根' }));
  expect(screen.getByText('この種類の施工例は準備中です。')).toBeTruthy();
});
test('お知らせを種類で絞り込み、すべてに戻せる', async () => {
  const user = userEvent.setup();
  render(<NewsPage items={news} />);
  await user.click(screen.getByRole('radio', { name: 'イベント' }));
  expect(screen.getByText('この種類のお知らせはまだありません。')).toBeTruthy();
  await user.click(screen.getByRole('radio', { name: 'すべて' }));
  expect(screen.getAllByRole('listitem')).toHaveLength(news.length);
});
