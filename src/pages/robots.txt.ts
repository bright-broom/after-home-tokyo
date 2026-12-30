import type { APIRoute } from 'astro';
import { provisional } from '../data/site';
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n${site && !provisional ? `Sitemap: ${new URL('sitemap-index.xml', site)}\n` : ''}`);
