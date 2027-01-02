// 画面を撮って、ページごとに、パソコン（-pc）とスマホ（-sp）の1枚ずつにまとめる。
//   npm run look                      トップ
//   npm run look -- /solar/ /contact/ 指定したページ
// 読めないファイル、エラー、横のはみ出しも知らせる
import sharp from 'sharp';
import { buildIfChanged, fileName, makeOut, openChrome, openPage, overflows, serve, shoot, type Size } from './site.ts';

const paths = process.argv.slice(2);
if (!paths.length) paths.push('/');
buildIfChanged();
const out = makeOut();
const [site, browser] = await Promise.all([serve('dist'), openChrome()]);

const TALL = 1500;
const GAP = 12;
/** 縦に長い写真は、読める大きさのまま列に折り返す */
async function columns(shots: Buffer[], width: number) {
  const pieces: { input: Buffer; height: number }[] = [];
  for (const shot of shots) {
    const { data, info } = await sharp(shot).resize({ width }).png().toBuffer({ resolveWithObject: true });
    for (let top = 0; top < info.height; top += TALL) {
      const height = Math.min(TALL, info.height - top);
      pieces.push({ input: await sharp(data).extract({ left: 0, top, width, height }).toBuffer(), height });
    }
  }
  const placed: { input: Buffer; left: number; top: number }[] = [];
  let left = 0;
  let top = 0;
  for (const { input, height } of pieces) {
    if (top && top + height > TALL) {
      left += width + GAP;
      top = 0;
    }
    placed.push({ input, left, top });
    top += height + GAP;
  }
  return { placed, width: left + width };
}

const problems: string[] = [];
await Promise.all(
  paths.map(async (path) => {
    const found = new Set<string>();
    await Promise.all(
      (['pc', 'sp'] satisfies Size[]).map(async (size) => {
        const page = await openPage(browser, size, found);
        const shots = await shoot(page, site.url + path);
        if (await overflows(page)) found.add(`${size} 横にはみ出しています`);
        await page.context().close();
        const { placed, width } = await columns(shots, size === 'pc' ? 620 : 280);
        const file = `${out}/${fileName(path)}-${size}.jpg`;
        await sharp({ create: { width, height: TALL + GAP, channels: 3, background: '#e5007f' } })
          .composite(placed)
          .jpeg({ quality: 82 })
          .toFile(file);
        console.log(file);
      }),
    );
    problems.push(...[...found].map((problem) => `${path} ${problem}`));
  }),
);
await browser.close();
site.close();
for (const problem of problems) console.log(`要確認 ${problem}`);
if (problems.length) process.exitCode = 1;
