import { expect, test } from 'vitest';
import { lettersIn } from '../../build/siteFonts';

test('画面に出る字だけを集め、コメントと英数字は入れない', () => {
  const source = `/** 説明 */\n// 補足\nconst name = '外壁 A1'; // https\n<a href="https://example.com">屋根</a>`;
  expect([...lettersIn(source)].join('')).toBe('外壁屋根');
});
