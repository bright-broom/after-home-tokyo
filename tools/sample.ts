// 1ページを、Claude の非公開ページ（アーティファクト）に載せられる形にする。
//   npm run sample -- "見本7（夏の朝）"           トップ
//   npm run sample -- "見本7（太陽光）" /solar/   指定したページ
// .look/sample/ に書き出し、前の書き出しから変わったファイルを知らせる。
// 一般公開の確認が AVIF を受け付けないので、写真は WebP だけにする
import { createHash } from 'node:crypto';
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { build } from 'esbuild';
import { buildIfChanged, makeOut, openChrome, openPage, serve } from './site.ts';

const [title, path = '/'] = process.argv.slice(2);
if (!title) throw new Error('見本の名前を渡してください（例：npm run sample -- "見本7（夏の朝）"）');
buildIfChanged();
const out = `${makeOut()}/sample`;
const record = `${makeOut()}/sample.json`;
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/img`, { recursive: true });

const live = 'https://after-home.bright-broom.com';
const read = (file: string) => readFileSync(join('dist', file), 'utf8');
let html = read(`${path}index.html`);

// 動く部品。分かれたファイルを、部品ごとにまとめ直す
const scripts = [...new Set([...html.matchAll(/(?:component|renderer)-url="([^"]+)"/g)].map((match) => match[1]))];
const plain = (file: string) => basename(file).replace(/\.[\w-]{8}(?=\.\w+$)/, '');
if (scripts.length)
  await build({
    entryPoints: scripts.map((file) => ({ in: resolve('dist', file.slice(1)), out: plain(file).replace(/\.js$/, '') })),
    outdir: `${out}/js`,
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    chunkNames: 'c-[hash]',
    logLevel: 'error',
  });

// public/ の写真と動画。使っているフォルダだけを写し、場所の書き方を見本の中からの形に直す
const folders = globSync('public/*/').map((folder) => basename(folder));
const used = new Set<string>();
const local = (text: string) =>
  text
    .replace(new RegExp(`(["'\`( ,]|&quot;)/(${folders.join('|')})/`, 'g'), (_, mark: string, folder: string) => {
      used.add(folder);
      return `${mark}./${folder}/`;
    })
    .replaceAll('image/avif', 'image/webp')
    .replaceAll('.avif', '.webp');
/** ビルドで作った写真を写す。名前から毎回変わる部分を外し、変わっていないものを送り直さずに済むようにする */
const image = (file: string) => {
  const name = plain(file).replace(/\.[\w-]{8}_\w+(?=\.\w+$)/, '');
  cpSync(join('dist', file), `${out}/img/${name}`);
  return `./img/${name}`;
};

// トップの家の写真。AVIF は、同じ名前の WebP に置き換える
const webp = Object.fromEntries(
  globSync('dist/_astro/*.webp').map((file) => [plain(file), `/_astro/${basename(file)}`]),
);
const photos = (code: string) =>
  code.replace(/\/_astro\/[\w.-]+\.(?:avif|webp|jpg)/g, (file) =>
    image(webp[plain(file).replace('.avif', '.webp')] ?? file),
  );

const inline = (css: string) =>
  css.replace(/url\((["']?)(\/_astro\/[^)"']+)\1\)/g, (_, _mark, file: string) => {
    if (!/\.(woff2|svg)$/.test(file)) return `url(${image(file)})`;
    const type = file.endsWith('.woff2') ? 'font/woff2' : 'image/svg+xml';
    return `url(data:${type};base64,${readFileSync(join('dist', file)).toString('base64')})`;
  });
const sheets = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((match) => read(match[1]));
writeFileSync(`${out}/site.css`, local(inline(sheets.join(''))));

html = html
  .replace(/<link[^>]*rel="(stylesheet|modulepreload|canonical|sitemap|icon|preload)"[^>]*>/g, '')
  .replace(/<script type="application\/ld[\s\S]*?<\/script>/g, '')
  .replace(/<source type="image\/avif" srcset="[^"]* \d+w[^>]*>/gi, '')
  // 大きさ違いの写真は、幅1600に近い1枚に絞る
  .replace(/srcset="([^"]+ \d+w[^"]*)"( sizes="[^"]*")?/gi, (_, list: string) => {
    const choices = list.split(', ').map((item) => item.split(' '));
    const distance = (item: string[]) => Math.abs(Number.parseInt(item[1], 10) - 1600);
    return `srcset="${choices.toSorted((a, b) => distance(a) - distance(b))[0][0]}"`;
  })
  .replace(/(<img[^>]*?)src="[^"]*"([^>]*?)srcset="([^"]*)"/gi, '$1src="$3"$2')
  .replace(/(<img[^>]*?)srcset="([^"]*)"([^>]*?)src="[^"]*"/gi, '$1src="$2"$3')
  .replace(/<script type="module" src="(\/_astro\/[^"]+)"><\/script>/g, (_, file: string) => {
    return `<script type="module">${read(file)}</script>`;
  })
  .replace(/\/_astro\/[\w.-]+\.avif/g, photos)
  .replace(/\/_astro\/[^"&\s)]+/g, (file) => (file.endsWith('.js') ? `./js/${plain(file)}` : image(file)))
  .replace(/(<a [^>]*?href=)"(\/[^"]*)"/g, (_, start: string, to: string) =>
    to === path ? `${start}"#main"` : `${start}"${live}${to}" target="_blank" rel="noopener"`,
  )
  .replace(/<title>.*?<\/title>/, `<title>アフターホームの${title}</title>`)
  .replace('</head>', '<link rel="stylesheet" href="./site.css"></head>');
writeFileSync(`${out}/index.html`, local(html));
for (const file of globSync(`${out}/js/*.js`)) writeFileSync(file, local(photos(readFileSync(file, 'utf8'))));
for (const folder of used)
  cpSync(`public/${folder}`, `${out}/${folder}`, { recursive: true, filter: (file) => !file.endsWith('.avif') });

// 読めないファイルやエラーがないかを、撮って確かめる
const [site, browser] = await Promise.all([serve(out), openChrome()]);
const problems = new Set<string>();
for (const size of ['pc', 'sp'] as const) {
  const page = await openPage(browser, size, problems);
  await page.goto(`${site.url}/`);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${makeOut()}/sample-${size}.png` });
}
await browser.close();
site.close();

const hashes = Object.fromEntries(
  globSync('**/*', { cwd: out })
    .filter((file) => statSync(join(out, file)).isFile())
    .map((file) => [
      file,
      createHash('sha256')
        .update(readFileSync(join(out, file)))
        .digest('hex'),
    ]),
);
const last: Record<string, string> = existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')) : {};
writeFileSync(record, JSON.stringify(hashes));
const files = Object.keys(hashes);
const list = (names: string[]) => (names.length ? names.join(' ') : 'なし');
console.log(`${resolve(out)} に ${files.length} 個`);
console.log(`変わった：${list(files.filter((file) => hashes[file] !== last[file]))}`);
console.log(`消えた：${list(Object.keys(last).filter((file) => !hashes[file]))}`);
for (const problem of problems) console.log(`要確認 ${problem}`);
if (problems.size) process.exitCode = 1;
