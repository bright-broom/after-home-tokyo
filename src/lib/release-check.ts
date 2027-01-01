import { works } from '@/data/works';
import { missing, site } from '@/data/site';

/** 本公開の前に埋める必要があるのに、まだ残っている項目 */
function unfinished(): string[] {
  return [
    ...missing(),
    ...(site.nameNote ? ['社名の「（仮称）」'] : []),
    ...(works.some((work) => work.sample) ? ['施工事例の写真と内容'] : []),
  ];
}

/** 受付中は「送信されません」という個人情報保護方針の案内を出せないので、制定日が決まるまで受付を始めさせない */
export function assertReadyToAccept({ accepting, privacyDated }: { accepting: boolean; privacyDated: boolean }) {
  if (accepting && !privacyDated)
    throw new Error('お問い合わせの受付を始めるには、src/data/site.ts の privacyDate（方針の制定日）を入れてください');
}

/** 本公開のビルドで未定の項目が残っていたら止める */
export function assertReadyForRelease({ live, left = unfinished() }: { live: boolean; left?: string[] }) {
  if (live && left.length)
    throw new Error(
      `本公開のビルドを止めました。未定の項目が残っています：${left.join('、')}（src/data/ を編集してください）`,
    );
}
