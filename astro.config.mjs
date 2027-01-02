// @ts-check
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import optimizeLocales from '@react-aria/optimize-locales-plugin';
import { defineConfig } from 'astro/config';
import { siteFonts } from './build/siteFonts.ts';
import { provisional } from './shared/status.ts';

export default defineConfig({
  site: 'https://after-home.bright-broom.com',
  trailingSlash: 'always',
  integrations: [react(), siteFonts(), ...(provisional ? [] : [sitemap()])],
  // リンクに触れたら、押す前に次のページを読み始める
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    // React Aria の文言は日本語だけを入れる
    plugins: [{ ...optimizeLocales.vite({ locales: ['ja-JP'] }), enforce: 'pre' }],
    // 書体の小さなファイルをCSSに埋め込まない（最初の表示が重くなるため）
    // CSS の入れ子は、iPhone の iOS 15 でも読める書き方に直して出す
    build: { assetsInlineLimit: 0, cssTarget: ['safari15.4', 'chrome108', 'firefox110'] },
  },
});
