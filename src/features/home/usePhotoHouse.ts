import { useEffect, useState, type RefObject } from 'react';

const decodeAll = (images: Iterable<HTMLImageElement>) =>
  Promise.all([...images].map((image) => image.decode().catch(() => {})));

/** 背景の写真や書体など、最初の画面に要るものがそろうまで待つ */
const pageLoaded = () =>
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise<void>((resolve) => addEventListener('load', () => resolve(), { once: true }));

/** 写真の家に重ねる写真を順に読み、工事の前の姿と切り替える。家が閉じたら、工事のあとの姿に戻す */
export function usePhotoHouse(root: RefObject<HTMLDivElement | null>, shut: boolean) {
  const [before, setBefore] = useState(false);
  // 工事の前の写真（約540KB）は、見そうな人にだけ読む
  const [beforeWanted, setBeforeWanted] = useState(false);
  const [beforeReady, setBeforeReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);

  if (shut && before) setBefore(false);

  // 分解した写真は、最初の画面が出そろってから読む
  useEffect(() => {
    let gone = false;
    const first = decodeAll(root.current!.querySelectorAll<HTMLImageElement>('.l-shut img'));
    Promise.all([first, pageLoaded()]).then(() => {
      if (!gone) setLoaded(true);
    });
    return () => {
      gone = true;
    };
  }, [root]);

  useEffect(() => {
    if (!loaded) return;
    let gone = false;
    decodeAll(root.current!.querySelectorAll<HTMLImageElement>('.new img')).then(() => {
      if (!gone) setReady(true);
    });
    return () => {
      gone = true;
    };
  }, [root, loaded]);

  useEffect(() => {
    if (!beforeWanted || !ready) return;
    let gone = false;
    decodeAll(root.current!.querySelectorAll<HTMLImageElement>('.old img')).then(() => {
      if (!gone) setBeforeReady(true);
    });
    return () => {
      gone = true;
    };
  }, [root, beforeWanted, ready]);

  const prepareBefore = () => setBeforeWanted(true);

  return {
    before,
    /** 工事の前の姿が画面に出ているか。写真がそろうまでは、今の姿を見せておく */
    beforeShown: before && beforeReady,
    beforeWanted,
    loaded,
    ready,
    prepareBefore,
    /** 工事の前の姿と切り替える */
    showBefore(on: boolean) {
      prepareBefore();
      setBefore(on);
    },
  };
}
