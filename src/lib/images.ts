import type { ImageMetadata } from 'astro';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/*.{webp,jpg}', { eager: true });
export function image(name: string): ImageMetadata {
  const hit = Object.entries(files).find(([path]) => path.replace(/^.*\/|\.\w+$/g, '') === name);
  if (!hit) throw new Error(`画像がありません: ${name}`);
  return hit[1].default;
}
