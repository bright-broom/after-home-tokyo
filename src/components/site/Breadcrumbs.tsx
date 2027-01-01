import type { Crumb } from '@/lib/seo';
import { classes } from '@/lib/classes';

export function Breadcrumbs({ trail, tone, overlay }: { trail: Crumb[]; tone: string; overlay: boolean }) {
  return (
    <nav
      className={classes('crumbs', overlay && 'over')}
      aria-label="現在の位置"
      style={overlay ? undefined : { background: tone }}
    >
      {trail.map(({ name, path }, i) =>
        i === trail.length - 1 ? (
          <span key={path} aria-current="page">
            {name}
          </span>
        ) : (
          <a key={path} href={path}>
            {name}
          </a>
        ),
      )}
    </nav>
  );
}
