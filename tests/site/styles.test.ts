import { globSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('トップの入口の見た目は .stage の中だけに効き、ほかのページに漏れない', () => {
  // 字下げのない行が、いちばん外側の決まり
  const outer = read('src/styles/stage.css')
    .split('\n')
    .filter((line) => /^[^\s}].*\{$/.test(line) && !line.startsWith('@keyframes'));
  expect(outer).toEqual(['.grand {', '.stage {']);
});

test('CSS のファイルは、すべて index.css から読み込まれている', () => {
  const index = read('src/styles/index.css');
  const files = globSync('src/styles/*.css').map((path) => path.replaceAll('\\', '/').split('/').pop()!);
  expect(files.filter((name) => name !== 'index.css' && !index.includes(`'./${name}'`))).toEqual([]);
});

test('src/assets/ に、どこからも使われていない写真がない', () => {
  const source = globSync('src/**/*.{ts,tsx,astro}').map(read).join('\n');
  const names = globSync('src/assets/*.{jpg,png,webp}').map((path) => path.replace(/^.*[\\/]|\.\w+$/g, ''));
  expect(names.length).toBeGreaterThan(0);
  expect(names.filter((name) => !new RegExp(`['"/]${name}['".]`).test(source))).toEqual([]);
});
