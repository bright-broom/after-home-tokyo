// @ts-check
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import optimizeLocales from '@react-aria/optimize-locales-plugin';
import { defineConfig } from 'astro/config';
import { provisional } from './shared/status.ts';

/**
 * 古いブラウザ用の書体（woff）を外して、CSSと配信ファイルを半分にする
 * @type {import('vite').Plugin}
 */
const woff2Only = {
  name: 'woff2-only',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('@fontsource') || !id.endsWith('.css')) return;
    return code.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, '');
  },
};

export default defineConfig({
  site: 'https://after-home.bright-broom.com',
  trailingSlash: 'always',
  integrations: [react(), ...(provisional ? [] : [sitemap()])],
  prefetch: true,
  vite: {
    // React Aria の文言は日本語だけを入れる
    plugins: [woff2Only, { ...optimizeLocales.vite({ locales: ['ja-JP'] }), enforce: 'pre' }],
    // 書体の小さなファイルをCSSに埋め込まない（最初の表示が重くなるため）
    build: { assetsInlineLimit: 0 },
  },
});
