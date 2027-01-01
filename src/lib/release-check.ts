import { works } from '@/data/works';
import { missing, site } from '@/data/site';

/** 本公開の前に埋める必要があるのに、まだ残っている項目 */
export function unfinished(): string[] {
  return [
    ...missing(),
    ...(site.nameNote ? ['社名の「（仮称）」'] : []),
    ...(works.some((work) => work.sample) ? ['施工事例の写真と内容'] : []),
  ];
}

/** 本公開のビルドで未定の項目が残っていたら止める */
export function assertReadyForRelease({ live, left = unfinished() }: { live: boolean; left?: string[] }) {
  if (live && left.length)
    throw new Error(
      `本公開のビルドを止めました。未定の項目が残っています：${left.join('、')}（src/data/ を編集してください）`,
    );
}
