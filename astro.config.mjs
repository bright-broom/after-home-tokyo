import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// 公開するときのアドレス。決まるまでは SITE_URL を設定しない（検索に載らない状態になる）
const url = process.env.SITE_URL;

// 古いブラウザ用の書体（woff）を外して、CSSと配信ファイルを半分にする
const woff2Only = {
  name: 'woff2-only', enforce: 'pre',
  transform: (code, id) => (id.includes('@fontsource') && id.endsWith('.css') ? code.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, '') : undefined),
};

export default defineConfig({
  site: url,
  trailingSlash: 'always',
  integrations: [react(), ...(url ? [sitemap()] : [])],
  prefetch: true,
  // 書体の小さなファイルをCSSに埋め込まない（最初の表示が重くなるため）
  vite: { plugins: [woff2Only], build: { assetsInlineLimit: 0 } },
});
