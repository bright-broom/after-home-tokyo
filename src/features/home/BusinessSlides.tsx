import { useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Button } from 'react-aria-components';
import { UiProvider } from '@/components/ui/UiProvider';
import { slidesHead, type slides as all } from '@/data/slides';
import type { Picture } from '@/lib/images';
import { prefersStillness } from '@/lib/screen';
import { useSlides } from './useSlides';

export type Slide = Omit<(typeof all)[number], 'photo'> & { picture: Picture & { sizes: string }; avif: string };

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const two = (n: number) => String(n).padStart(2, '0');

/** 事業の紹介。大きな写真を1枚ずつ中央に出し、両側に前と次の写真をのぞかせる */
export function BusinessSlides({ slides }: { slides: Slide[] }) {
  const stage = useRef<HTMLDivElement>(null);
  // 動きを減らす設定の人には、自分で押すまで送らない
  const still = useSyncExternalStore(
    () => () => {},
    prefersStillness,
    () => false,
  );
  const [chosen, setChosen] = useState<boolean>();
  const playing = chosen ?? !still;
  const { at, time, current, place, move, show } = useSlides(stage, slides.length, playing);

  return (
    <UiProvider>
      <section className="business-slides" aria-labelledby="jobs">
        <header>
          <div>
            <p lang="en">{slidesHead.label}</p>
            <h2 id="jobs">
              {slidesHead.title.map((part) => (
                <span className="nb" key={part}>
                  {part}
                </span>
              ))}
            </h2>
          </div>
          <p>{slidesHead.note}</p>
        </header>
        <div className="slide-stage" ref={stage}>
          <ul style={{ '--at': at, '--time': `${time}ms` } as CSSProperties}>
            {slides.map(({ name, text, alt, href, note, picture, avif }, i) => (
              <li key={name} style={{ '--place': place(i) } as CSSProperties}>
                <a
                  href={href}
                  draggable={false}
                  data-current={i === current || undefined}
                  // 両側にのぞく写真は、押すとまず中央へ来る。見えていないページへ急に移らないようにする
                  onClick={(event) => {
                    if (i === current) return;
                    event.preventDefault();
                    show(i);
                  }}
                  // キー操作で隣のリンクへ進んだら、その写真を中央に出す
                  onFocus={(event) => event.currentTarget.matches(':focus-visible') && show(i)}
                >
                  <picture>
                    <source type="image/avif" srcSet={avif} sizes={picture.sizes} />
                    <img {...picture} alt={alt} loading="lazy" decoding="async" draggable={false} />
                  </picture>
                  <div>
                    <div>
                      {note && <small>{note}</small>}
                      <h3>{name}</h3>
                      <p>{text}</p>
                    </div>
                    <span>詳しく見る</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="slide-moves">
          <Button aria-label="前の事業" onPress={() => move(-1)}>
            <Icon d="M14 6l-6 6 6 6" />
          </Button>
          <div>
            {slides.map(({ name }, i) => (
              <Button key={name} aria-label={`${name}を表示`} aria-pressed={i === current} onPress={() => show(i)} />
            ))}
          </div>
          <Button aria-label="次の事業" onPress={() => move(1)}>
            <Icon d="M10 6l6 6-6 6" />
          </Button>
          <Button aria-label={playing ? '自動で送るのを止める' : '自動で送る'} onPress={() => setChosen(!playing)}>
            <Icon d={playing ? 'M9 5v14M15 5v14' : 'M9 5l11 7-11 7z'} />
          </Button>
          <span aria-hidden="true">
            {two(current + 1)} / {two(slides.length)}
          </span>
        </div>
      </section>
    </UiProvider>
  );
}
