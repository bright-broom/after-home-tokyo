# 実装計画：React・React Aria への統一と、フォルダの整理

設計：`docs/superpowers/specs/2027-01-01-react-aria-structure-design.md`

- [x] 1. 素材を `assets-src/`、画面の記録を `docs/` に移す。道具（TypeScript 6、Vitest、Oxlint、Oxfmt、React Aria）を入れる
- [x] 2. 共有コードを `shared/`、文言を題材ごとの `src/data/*.ts` に分ける
- [x] 3. 静的な部品とページの中身を `.tsx` にする
- [x] 4. `src/components/ui/` に React Aria の部品を作り、動く部品を置き換える
- [x] 5. 3D と問い合わせフォームを、役割ごとのファイルに分ける
- [x] 6. CSS を順番を保ったまま分け、使っていない指定を消す
- [x] 7. テスト（入力の確認、受付、計算、画面の部品、公開前の確認）
- [x] 8. 移行前後の HTML を比べる。`AGENTS.md`、`CLAUDE.md`、README をまとめる

## 特に確かめること
- フォーム：誤りがあるとき最初の誤りに移動する、途中で戻っても入力が残る、二重に送信しない、送信停止中は送らない
- 試算：電気代を空にしても壊れない。日付が未入力、または存在しない日付
- 3D が使えない環境で代わりの絵が出る
- `/contact/?kind=land` で用件が選ばれた状態になる
