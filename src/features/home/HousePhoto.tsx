const portrait = '(max-width: 760px), (max-aspect-ratio: 1/1)';

/** public/house/ の写真1枚。small があるものは、スマホに小さいほうを渡す */
export function HousePhoto({
  name,
  className,
  small = false,
  alt = '',
}: {
  name: string;
  className?: string;
  small?: boolean;
  alt?: string;
}) {
  return (
    <picture>
      {small && <source media={portrait} type="image/avif" srcSet={`/house/${name}-m.avif`} />}
      {small && <source media={portrait} srcSet={`/house/${name}-m.webp`} />}
      <source type="image/avif" srcSet={`/house/${name}.avif`} />
      <img className={className} src={`/house/${name}.webp`} alt={alt} />
    </picture>
  );
}
