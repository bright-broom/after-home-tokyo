import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

import { provisional } from './src/data/site.ts';

// 古いブラウザ用の書体（woff）を外して、CSSと配信ファイルを半分にする
const woff2Only = {
  name: 'woff2-only', enforce: 'pre',
  transform: (code, id) => (id.includes('@fontsource') && id.endsWith('.css') ? code.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, '') : undefined),
};

export default defineConfig({
  site: 'https://after-home.bright-broom.com',
  trailingSlash: 'always',
  integrations: [react(), ...(provisional ? [] : [sitemap()])],
  prefetch: true,
  // 書体の小さなファイルをCSSに埋め込まない（最初の表示が重くなるため）
  vite: { plugins: [woff2Only], build: { assetsInlineLimit: 0 } },
});
