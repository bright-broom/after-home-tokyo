import { globSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const files = globSync('src/styles/*.css').map((path) => path.replaceAll('\\', '/').split('/').pop()!);

test('トップの入口の見た目は .stage の中だけに効き、ほかのページに漏れない', () => {
  // 字下げのない行が、いちばん外側の決まり
  const outer = read('src/styles/stage.css')
    .split('\n')
    .filter((line) => /^[^\s}].*\{$/.test(line) && !line.startsWith('@keyframes'));
  expect(outer).toEqual(['.grand {', '.stage {']);
});

test('CSS のファイルは、すべて index.css から読み込まれている', () => {
  const index = read('src/styles/index.css');
  expect(files.filter((name) => name !== 'index.css' && !index.includes(`'./${name}'`))).toEqual([]);
});

test('src/assets/ に、どこからも使われていない写真がない', () => {
  const source = globSync('src/**/*.{ts,tsx,astro}').map(read).join('\n');
  const names = globSync('src/assets/*.{jpg,png,webp}').map((path) => path.replace(/^.*[\\/]|\.\w+$/g, ''));
  expect(names.length).toBeGreaterThan(0);
  expect(names.filter((name) => !new RegExp(`['"/]${name}['".]`).test(source))).toEqual([]);
});

test('題材ごとの CSS は、ほかの題材の部品に効かない', () => {
  // 部品の className に書かれた名前を、置き場所（題材）ごとに集める
  const users = new Map<string, Set<string>>();
  for (const path of globSync('src/{features,components}/**/*.tsx').map((file) => file.replaceAll('\\', '/'))) {
    const place = path.startsWith('src/features/') ? path.split('/')[2] : 'components';
    for (const [, plain, code] of read(path).matchAll(/className=(?:"([^"]*)"|\{([^\n]*)\})/g))
      for (const name of (plain ?? code).match(/[a-z][\w-]*/g) ?? [])
        users.set(name, (users.get(name) ?? new Set()).add(place));
  }
  const topics = globSync('src/features/*/').map((path) => path.replaceAll('\\', '/').split('/')[2]);
  const leaks: string[] = [];
  for (const topic of topics.filter((name) => files.includes(`${name}.css`)))
    for (const [, name] of read(`src/styles/${topic}.css`).matchAll(/^(?: {2})?\.([\w-]+)/gm))
      for (const place of users.get(name) ?? [])
        if (place !== topic && !(topic === 'contact' && place === 'recruit'))
          leaks.push(`${topic}.css の .${name} が ${place} にも効く`);
  expect([...new Set(leaks)]).toEqual([]);
});
