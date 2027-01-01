import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersStillness } from '@/lib/screen';

const decodeAll = (images: Iterable<HTMLImageElement>) =>
  Promise.all([...images].map((image) => image.decode().catch(() => {})));

/** 背景の写真や書体など、最初の画面に要るものがそろうまで待つ */
const pageLoaded = () =>
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise<void>((resolve) => addEventListener('load', () => resolve(), { once: true }));

const clearTimers = (timers: RefObject<number[]>) => {
  timers.current.forEach(clearTimeout);
  timers.current = [];
};

/** 写真の家の状態と操作。触られたら、自動で分解して見せる動きを止める */
export function usePhotoHouse(root: RefObject<HTMLDivElement | null>) {
  const timers = useRef<number[]>([]);
  const [open, setOpen] = useState(false);
  const [before, setBefore] = useState(false);
  // 工事の前の写真（約540KB）は、見そうな人にだけ読む
  const [beforeWanted, setBeforeWanted] = useState(false);
  const [beforeReady, setBeforeReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const stopDemo = () => clearTimers(timers);

  useEffect(() => {
    root.current!.closest('.grand')?.classList.toggle('open', open);
  }, [root, open]);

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
      if (gone) return;
      setReady(true);
      // 触らない人には、一度だけ分解して見せる
      if (prefersStillness() || scrollY >= 80) return;
      timers.current = [
        window.setTimeout(() => {
          if (scrollY < innerHeight * 0.4) setOpen(true);
        }, 2200),
        window.setTimeout(() => setOpen(false), 10000),
      ];
    });
    return () => {
      gone = true;
      clearTimers(timers);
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
    open,
    before,
    /** 工事の前の姿が画面に出ているか。写真がそろうまでは、今の姿を見せておく */
    beforeShown: before && beforeReady,
    beforeWanted,
    loaded,
    ready,
    prepareBefore,
    stopDemo,
    /** 階ごとに持ち上げて中を見せる。閉じるときは、工事のあとの姿に戻す */
    split(on: boolean) {
      stopDemo();
      setOpen(on);
      if (!on) setBefore(false);
    },
    /** 工事の前の姿と切り替える */
    showBefore(on: boolean) {
      stopDemo();
      prepareBefore();
      setBefore(on);
    },
  };
}
