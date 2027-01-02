// 直す前と後を全ページで見比べ、変わったページだけを知らせる。
//   npm run compare             本番（origin/main）と比べる
//   npm run compare -- HEAD     最後のコミットと比べる
//   npm run compare -- HEAD /solar/ /contact/   ページを絞る（速い）
// 変わったページは、左に前、右に後を並べた絵を .look/diff-〜.png に置く
import { execFileSync } from 'node:child_process';
import { existsSync, globSync, rmSync, symlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { allPages, buildIfChanged, fileName, makeOut, openChrome, openPage, serve, shoot, type Size } from './site.ts';

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const [ref = 'origin/main', ...only] = process.argv.slice(2);
const out = makeOut();
const sha = git('rev-parse', '--short', ref);
const before = `${out}/base-${sha}`;
for (const file of globSync(`${out}/diff-*.png`)) rmSync(file);

buildIfChanged();
// 前の形は、コミットごとに1回だけビルドして取っておく
if (!existsSync(`${before}/index.html`)) {
  const tree = resolve(out, `tree-${sha}`);
  git('worktree', 'prune');
  git('worktree', 'add', '--force', '--detach', tree, sha);
  try {
    symlinkSync(resolve('node_modules'), resolve(tree, 'node_modules'));
    execFileSync('npx', ['astro', 'build', '--silent', '--outDir', resolve(before)], { cwd: tree, stdio: 'inherit' });
  } finally {
    rmSync(tree, { recursive: true, force: true });
    git('worktree', 'prune');
  }
}

const raw = (shot: Buffer) => sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
/** 色がはっきり違う点の割合（%）。大きさが違えば 100 */
async function difference(a: Buffer, b: Buffer) {
  if (a.equals(b)) return 0;
  const [x, y] = await Promise.all([raw(a), raw(b)]);
  if (x.info.width !== y.info.width || x.info.height !== y.info.height) return 100;
  let count = 0;
  for (let i = 0; i < x.data.length; i += 3) {
    const far = (at: number) => Math.abs(x.data[at] - y.data[at]) > 16;
    if (far(i) || far(i + 1) || far(i + 2)) count++;
  }
  return (count / (x.data.length / 3)) * 100;
}

const isDifferent = (amount: number) => amount >= 0.005;
const differences = (a: Buffer[], b: Buffer[]) =>
  Promise.all(
    Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] && b[i] ? difference(a[i], b[i]) : 100)),
  );

const [old, now, browser] = await Promise.all([serve(before), serve('dist'), openChrome()]);
const [oldPages, nowPages] = [allPages(before), allPages('dist')];
for (const path of oldPages) if (!nowPages.includes(path)) console.log(`なくなった ${path}`);
for (const path of nowPages) if (!oldPages.includes(path)) console.log(`増えた ${path}`);

const jobs = nowPages
  .filter((path) => oldPages.includes(path) && (!only.length || only.includes(path)))
  .flatMap((path) => (['pc', 'sp'] satisfies Size[]).map((size) => ({ path, size })));
const total = jobs.length;
let changed = 0;
async function work() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { path, size } = job;
    const page = await openPage(browser, size, new Set());
    let [a, b] = [await shoot(page, old.url + path), await shoot(page, now.url + path)];
    let amounts = await differences(a, b);
    // 撮るタイミングのずれを、変わったと数えない。本当に変わったページだけが2回とも違う
    if (amounts.some(isDifferent)) {
      [a, b] = [await shoot(page, old.url + path), await shoot(page, now.url + path)];
      amounts = (await differences(a, b)).map((amount, i) => Math.min(amount, amounts[i]));
    }
    await page.context().close();
    const different: string[] = [];
    for (const [i, amount] of amounts.entries()) {
      if (!isDifferent(amount)) continue;
      const file = `${out}/diff-${fileName(path)}-${size}-${i}.png`;
      const pair = [a[i], b[i]].filter(Boolean);
      const sizes = await Promise.all(pair.map((shot) => sharp(shot).metadata()));
      await sharp({
        create: {
          width: sizes.reduce((sum, { width }) => sum + width + 8, 0),
          height: Math.max(...sizes.map(({ height }) => height)),
          channels: 3,
          background: '#e5007f',
        },
      })
        .composite(pair.map((input, at) => ({ input, top: 0, left: at ? sizes[0].width + 8 : 0 })))
        .png()
        .toFile(file);
      different.push(`${file}（${amount === 100 ? '長さが違う' : `${amount.toFixed(2)}%`}）`);
    }
    if (different.length) {
      changed++;
      console.log(`変わった ${path} ${size} ${different.join(' ')}`);
    }
  }
}
await Promise.all([work(), work(), work()]);
await browser.close();
old.close();
now.close();
console.log(`${sha} と比べて、変わった画面は ${changed} / ${total}`);
