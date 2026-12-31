# アフターホーム 東京サイト

リフォーム会社「アフターホーム」（仮称）の東京向けホームページです。Astro と React で作り、Cloudflare Workers の無料枠で動かしています。

![分解した家](screenshots/トップ_分解後.jpg)

## 動かす

Node.js 22.18 以上が必要です。

```sh
npm install
npm run dev       # 画面を見ながら編集（フォームの送信は動きません）
npm run preview   # Cloudflare と同じ仕組みで動かす（フォームの受付も動きます）
npm test          # 問い合わせの確認処理の試験
npm run check     # 型の確認
```

## 中身

| 場所 | 内容 |
| --- | --- |
| `src/data/site.ts` | 会社の情報。**未定の項目はここを埋めます** |
| `src/data/content.ts` | サービス、施工事例、よくある質問などの文言 |
| `src/pages/` | 各ページ |
| `src/components/` | 動く部品。`HouseGrand`（トップの家。分解、工事の前、外壁の色）、`RoofStage` と `SolarSentence`（太陽光のページ）、`WallColor`（外壁の色）、`ContactForm`（問い合わせ） |
| `worker/` | 問い合わせを受け取り、メールで送る処理 |
| `public/frames/` | 工事の流れで使う、家が分解される絵 |
| `public/house.gz` | トップで動く3Dの家（形と、工事の順番） |
| `public/house.webp` `public/house-open.webp` | 3Dが使えない環境で、代わりに出すトップの家 |
| `public/renew/` | 同じく、太陽光のページで代わりに出す絵 |
| `model/` | 家の3D模型（Blender）と撮影用のプログラム |
| `design/` `images/` `screenshots/` `scripts/` | 元になったデザイン案 |

## 公開の状態

https://after-home.bright-broom.com で**暫定公開**しています。`main` に push すると、Cloudflare が自動でビルドして反映します。

`src/data/site.ts` の `provisional` が `true` の間は、次のようになります。

- 未定の項目は「準備中」と表示し、ページの上に暫定版の案内を出す
- 検索に載せない（noindex）
- お問い合わせフォームは送信できない（受付側でも止めています）

## 内容を変えるとき

- お知らせ：`src/data/more.ts` の `news` の先頭に1件足すと、一覧、個別ページ、トップに出ます。
- 採用の条件、代理店、法人・土地、点検サポート、検討ガイド：同じ `src/data/more.ts`
- 傷みの見分け方、工事の日数、訪問を受けた方への案内：`src/data/help.ts`
- 発電の試算の数字（売電の価格、電気の単価、発電量）：`src/lib/solar.ts`。売電の価格は年度ごとに変わるので、4月に `src/pages/solar/estimate.astro` の説明と合わせて見直します。
- 問い合わせの用件と項目：`src/lib/contact.ts` の `kinds`（画面と受付側の両方に効きます）
- 工場、土地、蓄電所、採用の絵：`model/sites.py`

## 本公開にするとき

1. `src/data/site.ts` の `null` を埋める（電話番号、住所、代表者名、許可番号、保証年数など）。社名が決まったら `nameNote` を `null` にする。
2. `src/data/content.ts` の施工例を本物の写真と内容に替え、`sample` を `false` にする。今の3枚は生成画像です。
3. 個人情報保護方針（`src/pages/privacy.astro`）の内容を確認する。
4. 問い合わせの受け取りを設定する（下）。
5. アドレスを変えるなら、`astro.config.mjs` の `site` と `wrangler.jsonc` の `routes` を直す。
6. `provisional` を `false` にする。未定の項目や見本の写真が残っていると、ビルドが止まって公開されません。

### 問い合わせをメールで受け取る

Cloudflare の Email Routing を使います。独自ドメインが Cloudflare にある必要があります。

1. Cloudflare の管理画面（メール サービス → Email Routing → 宛先アドレス）に受け取るアドレスを登録し、届いた確認メールのリンクを押してもらう。
2. 同じアドレスを、Worker の設定のシークレット `MAIL_TO` に入れる。このリポジトリは公開されているので、ファイルには書かない。
3. `src/data/site.ts` の `accepting` を `true` にし、`privacyDate` に受付を始める日を入れる。

送り先を設定しないまま本公開にした場合、フォームは「送信できませんでした」と表示します。受け付けたように見せることはありません。

## 注意

- 外壁の24色と色名は仮の見本です（`src/components/WallColor.tsx`）。
- 3D模型を撮り直すときは、`model/` の中で `pip install bpy pillow numpy` のあと `python render.py`、`python post.py` を実行します。CPUだけだと1時間ほどかかります。画像は `images/` に出るので、`src/assets/` と `public/frames/`（スマホ用は `m/`、幅720px）に写します。
- トップの3Dの家を直すときは、`model/house.py` か `model/export3d.py` を変えて、`model/` の中で `python export3d.py` を実行します。色、光、工事の速さは `src/lib/house3d.ts` にあります。
- トップとお問い合わせの背景は `src/assets/g-*.jpg` です。どれも生成した画像です。
- `public/renew/` の絵は、`python renew.py` で撮り直します（10分ほど）。
