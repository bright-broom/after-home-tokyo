import { useEffect, useRef, useState } from 'react';
import { Button } from 'react-aria-components';
import { UiProvider } from '@/components/ui/UiProvider';
import { prefersStillness } from '@/lib/screen';

// 終わりの場面を読めるように、少し止めてから繰り返す（ミリ秒）
const REST = 2200;

/** 音のない短い動画。画面に入っている間だけ動き、いつでも止められる。name は public/video/ のファイル名 */
export function SceneVideo({ name, label }: { name: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  // 動かすかどうか。画面に入るまでは決めない
  const [wanted, setWanted] = useState<boolean>();
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setWanted((now) => now ?? !prefersStillness());
        setSeen(entry.isIntersecting);
      },
      { threshold: 0.35 },
    );
    observer.observe(video.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = video.current!;
    if (!wanted || !seen) return element.pause();
    let timer = 0;
    const play = () =>
      void element.play().catch((error: DOMException) => {
        // 省電力の設定などで断られたときだけ、止めた状態にそろえる。読み込み中に画面の外へ出たとき（AbortError）は、戻ればまた動かす
        if (error.name === 'NotAllowedError') setWanted(false);
      });
    const again = () => {
      timer = window.setTimeout(play, REST);
    };
    element.addEventListener('ended', again);
    play();
    return () => {
      clearTimeout(timer);
      element.removeEventListener('ended', again);
    };
  }, [wanted, seen]);

  return (
    <UiProvider>
      <video
        ref={video}
        src={`/video/${name}.mp4`}
        poster={`/video/${name}.webp`}
        width={1280}
        height={720}
        muted
        playsInline
        preload="none"
        aria-label={label}
      />
      <Button className="pause" onPress={() => setWanted(wanted === false)}>
        {wanted === false ? '動画を見る' : '動画を止める'}
      </Button>
    </UiProvider>
  );
}
