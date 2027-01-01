// 公開の状態。画面と Worker の両方が見る

/**
 * 暫定公開中は true。未定の項目を「準備中」と表示し、検索に載せず、お問い合わせの送信を止める。
 * false にすると本公開になり、未定の項目や見本の写真が残っているとビルドが止まる。
 */
export const provisional = true;

/** お問い合わせの受付。受け取るアドレスの確認が済んだら true にする（手順は README） */
export const accepting = false;

/** 採用の応募の受付。送信の受け口はお問い合わせと同じなので、両方がそろうまで始めない */
export const recruiting: boolean = accepting && !provisional;
