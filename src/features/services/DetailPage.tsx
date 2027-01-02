import type { CSSProperties, ReactNode } from 'react';
import { CardGrid } from '@/components/CardGrid';
import { Photo } from '@/components/Photo';
import type { ServiceDetail } from '@/data/services';
import { RangeChart } from './RangeChart';

/** 工事ごとの詳細ページ。compare と wallColor は、外壁のページだけに置く動く部品 */
export function DetailPage({
  detail,
  compare,
  wallColor,
  check = false,
}: {
  detail: ServiceDetail;
  compare?: ReactNode;
  wallColor?: ReactNode;
  check?: boolean;
}) {
  return (
    <>
      <section className="cover" style={{ '--position': detail.hero.position } as CSSProperties}>
        <Photo name={detail.hero.photo} alt={detail.hero.alt} widths={[900, 1500, 2400]} sizes="100vw" eager avif />
        <div>
          <h1 className="giant">{detail.name}</h1>
          <p>{detail.lead}</p>
        </div>
      </section>
      {detail.groups.map((group, i) => (
        <section key={group.name} className="jobs" id={group.id}>
          <div>
            <h2 className="big">{group.name}</h2>
            <p>{group.text}</p>
          </div>
          <CardGrid cards={group.cards} />
          {i === detail.groups.length - 1 && <p className="small">写真はイメージです。</p>}
        </section>
      ))}
      {compare && (
        <section className="compare-section">
          <div>
            <h2 className="big">工事の前と後</h2>
            <p>外壁、屋根、玄関、外構をまとめて直した場合のイメージです。つまみを左右に動かして見比べられます。</p>
          </div>
          {compare}
        </section>
      )}
      {wallColor}
      {detail.ranges.map((range) => (
        <RangeChart key={range.name} {...range} />
      ))}
      <section className="more">
        <h2>まずは、今の状態を見せてください</h2>
        <p>現地調査とお見積もりは無料です。写真を送っていただくだけでもご相談いただけます。</p>
        <p className="links">
          <a className="btn" href="/contact/">
            無料で相談する
          </a>
          <a className="btn line" href={check ? '/check/' : '/flow/'}>
            {check ? '傷みの見分け方を見る' : '工事の流れを見る'}
          </a>
        </p>
      </section>
    </>
  );
}
