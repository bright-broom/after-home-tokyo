import type { APIRoute } from 'astro';
import { provisional } from '@shared/status';

export const GET: APIRoute = ({ site }) => {
  const sitemap = site && !provisional ? `Sitemap: ${new URL('sitemap-index.xml', site)}\n` : '';
  return new Response(`User-agent: *\nAllow: /\n${sitemap}`);
};
