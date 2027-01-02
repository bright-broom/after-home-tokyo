// src/assets/house/ の写真。中身が変わるとURLも変わるので、写真を替えても、前に見た人のブラウザに古い写真が残らない
const urls = import.meta.glob<string>('../../assets/house/*', { eager: true, query: '?url', import: 'default' });

export function houseUrl(file: string) {
  const url = urls[`../../assets/house/${file}`];
  if (!url) throw new Error(`src/assets/house/ に ${file} がありません`);
  return url;
}
