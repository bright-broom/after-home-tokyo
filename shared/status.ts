// 公開の状態。画面と Worker の両方が見る

/**
 * 暫定公開中は true。未定の項目を「準備中」と表示し、検索に載せず、お問い合わせの送信を止める。
 * false にすると本公開になり、未定の項目や見本の写真が残っているとビルドが止まる。
 */
export const provisional = true;

/** お問い合わせの受付。受け取るアドレスの確認が済んだら true にする（手順は README）。採用の応募は provisional に従う */
export const accepting = false;
