import type { ReactNode } from 'react';

/** 別のタブで開くリンク。読み上げでも、別のタブで開くことを伝える */
export function ExternalLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener">
      {children}
      <span className="sr">（別のタブで開く）</span>
    </a>
  );
}
