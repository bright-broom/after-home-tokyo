import { sitemap } from '@/data/navigation';
import { has, info, postalCode, site } from '@/data/site';

export interface Crumb {
  name: string;
  path: string;
}

const names = new Map(sitemap.flatMap((group) => group.links.map((link) => [link.href, link.label] as const)));

/** トップからそのページまでの道のり。2階層目より下は、親のページも入れる */
export function breadcrumbs(path: string, title?: string): Crumb[] {
  const segments = path.split('/').filter(Boolean);
  const parent = segments.length > 1 ? `/${segments[0]}/` : null;
  return [
    { name: 'トップ', path: '/' },
    ...(parent ? [{ name: names.get(parent) ?? '', path: parent }] : []),
    ...(title ? [{ name: title, path }] : []),
  ];
}

export const fullTitle = (title?: string) =>
  title ? `${title} | ${site.name}` : `${site.name} | 住まいのリフォームとメンテナンス`;

/** 検索と地図向けの会社情報。決まっている項目だけを出し、未定のものは書かない */
function organization(origin: URL) {
  return {
    '@type': has('address') && has('phone') ? 'HomeAndConstructionBusiness' : 'Organization',
    '@id': new URL('/#company', origin).href,
    name: site.name,
    url: new URL('/', origin).href,
    description: site.description,
    image: new URL('/og.jpg', origin).href,
    areaServed: ['東京都', '群馬県'],
    ...(has('phone') && { telephone: info('phone') }),
    ...(has('address') && {
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'JP',
        postalCode,
        addressRegion: '東京都',
        addressLocality: '豊島区',
        streetAddress: info('address'),
      },
    }),
    ...(has('address') &&
      has('phone') && {
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '09:00',
          closes: '18:00',
        },
      }),
    ...(has('founded') && { foundingDate: info('founded') }),
  };
}

/** script に埋め込む JSON-LD */
export function structuredData(origin: URL, path: string, title?: string): string {
  const company = organization(origin);
  const website = {
    '@type': 'WebSite',
    name: site.name,
    url: company.url,
    inLanguage: 'ja',
    publisher: { '@id': company['@id'] },
  };
  const trail = {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs(path, title).map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: new URL(crumb.path, origin).href,
    })),
  };
  const data = { '@context': 'https://schema.org', '@graph': [company, website, ...(title ? [trail] : [])] };
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
