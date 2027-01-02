import { useEffect, useState, type RefObject } from 'react';

/** selector の写真がすべて表示できるようになったら done を呼ぶ。途中で部品が消えたら呼ばない */
const whenDecoded = (root: HTMLElement, selector: string, done: () => void) => {
  let gone = false;
  const images = [...root.querySelectorAll<HTMLImageElement>(selector)];
  // 読めない写真があっても、そこで止めずに先へ進める
  Promise.all(images.map((image) => image.decode().catch(() => {}))).then(() => {
    if (!gone) done();
  });
  return () => {
    gone = true;
  };
};

/**
 * 写真を、要る順に読む。
 * 最初は朝の写真だけ。出たら loaded で開いた家の写真を足し、それもそろったら ready で停電の写真を足す
 */
export function useHousePhotos(root: RefObject<HTMLElement | null>) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => whenDecoded(root.current!, '.v-day', () => setLoaded(true)), [root]);
  useEffect(() => {
    if (loaded) return whenDecoded(root.current!, '.parts img', () => setReady(true));
  }, [root, loaded]);

  return { loaded, ready };
}
