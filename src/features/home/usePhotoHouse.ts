import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersStillness } from '@/lib/screen';

const decodeAll = (images: Iterable<HTMLImageElement>) =>
  Promise.all([...images].map((image) => image.decode().catch(() => {})));

const clearTimers = (timers: RefObject<number[]>) => {
  timers.current.forEach(clearTimeout);
  timers.current = [];
};

/** 写真の家の状態と操作。触られたら、自動で分解して見せる動きを止める */
export function usePhotoHouse(root: RefObject<HTMLDivElement | null>) {
  const timers = useRef<number[]>([]);
  const [open, setOpen] = useState(false);
  const [before, setBefore] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const stopDemo = () => clearTimers(timers);

  useEffect(() => {
    root.current!.closest('.grand')?.classList.toggle('open', open);
  }, [root, open]);

  // 分解した写真は、最初に見せる1枚が出てから読む
  useEffect(() => {
    let gone = false;
    decodeAll(root.current!.querySelectorAll<HTMLImageElement>('.l-shut img')).then(() => {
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

  return {
    open,
    before,
    loaded,
    ready,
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
      setBefore(on);
    },
  };
}
