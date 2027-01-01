import type { CSSProperties } from 'react';
import { Logo } from './Logo';
import { nav, sitemap } from '@/data/navigation';
import { classes } from '@/lib/classes';

/** tone はヘッダーの背景色。overlay は、写真の上に透明で重ねるとき */
interface Props {
  path: string;
  tone: string;
  overlay: boolean;
}

const currentNav = (path: string, href: string) => {
  if (path === href) return 'page';
  const inside = path.startsWith(href) || (href === '/business/' && path === '/land/');
  return inside ? 'true' : undefined;
};

/** 全ページに出るので、React は送らない。メニューの開け閉めは menu.ts が受け持つ */
export function SiteHeader({ path, tone, overlay }: Props) {
  return (
    <header
      className={classes('head', overlay && 'clear')}
      style={{ '--tone': overlay ? 'transparent' : tone } as CSSProperties}
    >
      <a className="logo" href="/" aria-label="アフターホーム トップページ">
        <Logo />
        After home
      </a>
      <div className="right">
        <button className="menu" type="button" aria-expanded="false" aria-controls="all">
          メニュー
        </button>
        <nav id="nav" aria-label="メインメニュー">
          {nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={currentNav(path, item.href)}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="all" id="all">
          {sitemap.map((group) => (
            <div key={group.title}>
              <p>{group.title}</p>
              {group.links.map((link) => (
                <a key={link.label} href={link.href} aria-current={path === link.href ? 'page' : undefined}>
                  {link.label}
                </a>
              ))}
            </div>
          ))}
        </div>
        <a className="cta" href="/contact/">
          お問い合わせ
        </a>
      </div>
    </header>
  );
}
