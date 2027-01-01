import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import subsetFont from 'subset-font';

// 日本語の書体は、そのまま使うと1ページで80個以上、約800KBを読む。
// ビルドのときにサイトの文言から使う字を集め、その字だけの書体を太さごとに1つ作る。

const root = fileURLToPath(new URL('..', import.meta.url));
const files = 'node_modules/@fontsource/ibm-plex-sans-jp/files';

/** 文言のファイルに出てこなくても画面に出る字。かな、記号、日付の表示（曜日や午前・午後）など */
const always = [
  ...Array.from({ length: 0x30ff - 0x3000 + 1 }, (_, i) => String.fromCodePoint(0x3000 + i)),
  ...'！％＆（）＋，－．／：；＝？～',
  ...'年月日曜火水木金土午前後時分秒今昨明週',
];

/** 英数字と、半角の記号 */
const latin = Array.from({ length: 0xff - 0x20 + 1 }, (_, i) => String.fromCodePoint(0x20 + i))
  .filter((letter) => letter <= '~' || '\u00a0©«°±²³·»×÷'.includes(letter))
  .join('');

/** ソースに出てくる、英数字以外の字。コメントは画面に出ないので除く */
export const lettersIn = (source: string) =>
  new Set(source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '').match(/[^\s!-\u00ff]/gu) ?? []);

const siteLetters = () => {
  const sources = globSync('{src,shared}/**/*.{ts,tsx,astro,css}', { cwd: root });
  const letters = new Set(always);
  for (const path of sources)
    for (const letter of lettersIn(readFileSync(join(root, path), 'utf8'))) letters.add(letter);
  return [...letters].toSorted().join('');
};

/** 太さ1つ分の CSS を作り、その場所を返す。英数字の字形は別のファイルにあるので、そちらも使う字に絞る */
async function buildFont(weight: string, letters: string) {
  const folder = join(root, 'node_modules/.cache/site-fonts');
  mkdirSync(folder, { recursive: true });
  const subset = async (script: 'japanese' | 'latin', text: string) => {
    const original = readFileSync(join(root, files, `ibm-plex-sans-jp-${script}-${weight}-normal.woff2`));
    const font = await subsetFont(original, text, { targetFormat: 'woff2' });
    const path = join(folder, `plex-${script}-${weight}.woff2`);
    writeFileSync(path, font);
    return path;
  };
  const face = (path: string, range = '') => `@font-face {
  font-family: 'IBM Plex Sans JP';
  font-style: normal;
  font-display: swap;
  font-weight: ${weight};
  src: url(${path}) format('woff2');
  ${range}
}
`;
  // 300 は大きな数字にしか使わないので、英数字だけにする
  const css =
    (weight === '300' ? '' : face(await subset('japanese', letters))) +
    face(await subset('latin', latin), 'unicode-range: U+0000-00FF;');
  const sheet = join(folder, `plex-jp-${weight}.css`);
  writeFileSync(sheet, css);
  return sheet;
}

/** 書体を、サイトで使う字だけに絞る。開発中はもとの書体のまま動く */
export function siteFonts(): AstroIntegration {
  const letters = siteLetters();
  return {
    name: 'site-fonts',
    hooks: {
      'astro:config:setup'({ command, updateConfig }) {
        if (command !== 'build') return;
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'site-fonts',
                enforce: 'pre',
                // @import はほかの処理より先に1つにまとめられるので、読み込み元のほうを差し替える
                async transform(code: string, id: string) {
                  if (!id.endsWith('/src/styles/index.css')) return;
                  let result = code;
                  for (const [path, weight] of code.matchAll(/@fontsource\/ibm-plex-sans-jp\/(?:latin-)?(\d+)\.css/g))
                    result = result.replace(path, await buildFont(weight, letters));
                  return result;
                },
              },
            ],
          },
        });
      },
      // 集め漏れがあると、その字だけ別の書体で出る。気づけるように止める
      'astro:build:done'({ dir }) {
        const output = fileURLToPath(dir);
        const missing = new Set<string>();
        for (const page of globSync('**/*.html', { cwd: output }))
          for (const letter of lettersIn(readFileSync(join(output, page), 'utf8')))
            if (!letters.includes(letter)) missing.add(letter);
        if (missing.size) throw new Error(`書体に入っていない字があります: ${[...missing].join('')}`);
      },
    },
  };
}
