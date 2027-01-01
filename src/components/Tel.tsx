import { info, site, telHref } from '@/data/site';

/** 電話番号と受付時間。番号が未定の間は「準備中」と出す */
export function Tel() {
  const href = telHref();
  return (
    <>
      <p className="tel">
        {href ? <a href={href}>{info('phone')}</a> : <span className="soon">電話番号は準備中です</span>}
      </p>
      <p className="hours">受付時間　{site.hours}</p>
    </>
  );
}
