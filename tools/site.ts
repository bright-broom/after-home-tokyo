// look.ts、compare.ts、sample.ts が共通で使う、ビルドと撮影の部品
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, globSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';

/** できたものの置き場所。Git には入れない */
export const OUT = '.look';
export const SIZES = { pc: { width: 1440, height: 860 }, sp: { width: 390, height: 844 } } as const;
export type Size = keyof typeof SIZES;

/** 前のビルドのあとに直したものがあるときだけ、ビルドする */
export function buildIfChanged() {
  const sources = globSync(['{src,shared,public,build}/**/*', 'astro.config.mjs', 'package-lock.json']);
  const built = existsSync('dist/index.html') ? statSync('dist/index.html').mtimeMs : 0;
  // 消したファイルは、入っていたフォルダの日時に出る
  if (sources.every((path) => statSync(path).mtimeMs < built)) return;
  execFileSync('npx', ['astro', 'build', '--silent'], { stdio: 'inherit' });
}

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

/** フォルダをそのまま配る。空いている番号を使うので、何かを動かしていてもぶつからない */
export async function serve(folder: string) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url!, 'http://localhost').pathname);
    const file = join(folder, path.endsWith('/') ? `${path}index.html` : path);
    if (!existsSync(file) || statSync(file).isDirectory()) return response.writeHead(404).end();
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() };
}

/** パソコンに入っている Chrome を使う（別にダウンロードしない） */
export const openChrome = () => chromium.launch({ channel: 'chrome' });

/** 動きを止めて開く。毎回同じ画面になり、待ち時間もいらない */
export async function openPage(browser: Browser, size: Size, problems: Set<string>) {
  const context = await browser.newContext({ viewport: SIZES[size], reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.add(`${size} エラー ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) problems.add(`${size} ${response.status()} ${new URL(response.url()).pathname}`);
  });
  return page;
}

const settle = (page: Page) =>
  page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager';
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });

// トップの入口で見る位置（画面の高さの何倍スクロールするか）。朝、開いた家、昼、夜、停電、復帰
const scenes = [0, 0.9, 1.85, 2.3, 2.6, 3.2];

/** 写真の入れ替わりなどが終わり、続けて撮った2枚が同じになるまで待つ */
async function still(page: Page) {
  await page.waitForTimeout(120);
  let last = await page.screenshot();
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(80);
    const next = await page.screenshot();
    if (next.equals(last)) break;
    last = next;
  }
  return last;
}

/** ページ1つを撮る。トップは、入口の場面を1つずつと、その下の全体 */
export async function shoot(page: Page, url: string): Promise<Buffer[]> {
  await page.goto(url);
  await settle(page);
  const shots: Buffer[] = [];
  if (await page.$('.grand')) {
    await page.waitForSelector('.stage.ready', { timeout: 5000 }).catch(() => {});
    await settle(page);
    for (const at of scenes) {
      await page.evaluate((top) => scrollTo({ top: top * innerHeight, behavior: 'instant' }), at);
      shots.push(await still(page));
    }
    await page.addStyleTag({ content: '.grand { display: none }' });
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  }
  await page.waitForTimeout(80);
  shots.push(await page.screenshot({ fullPage: true }));
  return shots;
}

/** 横にはみ出しているか */
export const overflows = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

/** 指定がなければ、ビルドした全ページ */
export const allPages = (folder: string) =>
  globSync('**/index.html', { cwd: folder })
    .map((path) => `/${path.replaceAll('\\', '/').replace(/index\.html$/, '')}`)
    .toSorted();

export const fileName = (path: string) => path.replace(/^\/|\/$/g, '').replaceAll('/', '_') || 'top';

export function makeOut() {
  mkdirSync(OUT, { recursive: true });
  return OUT;
}
