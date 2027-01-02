import { useRef, useState, useSyncExternalStore } from 'react';
import { Button } from 'react-aria-components';
import { UiProvider } from '@/components/ui/UiProvider';
import type { Card } from '@/data/types';
import type { Picture } from '@/lib/images';
import { prefersStillness } from '@/lib/screen';
import { useDrift } from './useDrift';

export type Slide = Omit<Card, 'photo'> & { picture: Picture; avif: string };

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** 承っている工事。右から左へ流れ、指でもボタンでも動かせる */
export function ServiceFlow({ slides }: { slides: Slide[] }) {
  const row = useRef<HTMLUListElement>(null);
  // 動きを減らす設定の人には、自分で押すまで流さない
  const still = useSyncExternalStore(
    () => () => {},
    prefersStillness,
    () => false,
  );
  const [chosen, setChosen] = useState<boolean>();
  const playing = chosen ?? !still;
  const move = useDrift(row, playing);

  return (
    <UiProvider>
      <section className="flowing" aria-labelledby="jobs">
        <div>
          <h2 className="big" id="jobs">
            承っている工事
          </h2>
          <div className="moves">
            <Button aria-label={playing ? '流れを止める' : '流す'} onPress={() => setChosen(!playing)}>
              <Icon d={playing ? 'M9 6v12M15 6v12' : 'M9 6l9 6-9 6z'} />
            </Button>
            <Button aria-label="前の工事" onPress={() => move(-1)}>
              <Icon d="M14.5 6l-6 6 6 6" />
            </Button>
            <Button aria-label="次の工事" onPress={() => move(1)}>
              <Icon d="M9.5 6l6 6-6 6" />
            </Button>
          </div>
        </div>
        <ul ref={row}>
          {/* 切れ目なく流すため、同じ並びを2回置く。2回目は読み上げとキー操作から外す */}
          {[false, true].flatMap((copy) =>
            slides.map(({ name, text, alt, href, picture, avif }) => (
              <li key={`${name}${copy}`} aria-hidden={copy || undefined}>
                <a href={href} tabIndex={copy ? -1 : undefined} draggable={false}>
                  <picture>
                    <source type="image/avif" srcSet={avif} sizes="(max-width: 760px) 78vw, 36vw" />
                    <img
                      {...picture}
                      sizes="(max-width: 760px) 78vw, 36vw"
                      alt={alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </picture>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </a>
              </li>
            )),
          )}
        </ul>
      </section>
    </UiProvider>
  );
}
