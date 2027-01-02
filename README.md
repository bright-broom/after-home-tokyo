# アフターホーム 東京サイト

リフォーム会社「アフターホーム」（仮称）の東京向けホームページです。Astro と React で作り、Cloudflare Workers の無料枠で動かしています。

![分解した家](docs/screenshots/トップ_分解後.jpg)

## 動かす

Node.js 22.18 以上が必要です。

```sh
npm install
npm run dev       # 画面を見ながら編集（フォームの送信は動きません）
npm run preview   # Cloudflare と同じ仕組みで動かす（フォームの受付も動きます）
npm test          # 試験（Vitest）
npm run check     # 整形、検査、型の確認
npm run verify    # 上のすべてと試験、ビルド。公開の前に通す
npm run look      # 画面を撮って .look/ に置く（ほかの道具は AGENTS.md）
```

## 中身

| 場所 | 内容 |
| --- | --- |
| `src/data/site.ts` | 会社の情報。**未定の項目はここを埋めます** |
| `src/data/` | サービス、施工例、お知らせなどの文言。題材ごとに1ファイル |
| `src/pages/` | URL ごとの入口（Astro） |
| `src/features/` | ページの中身と、動く部品（React） |
| `src/components/` | 共通の部品。`ui/` は React Aria の入力や選択 |
| `shared/` | 公開の状態と、問い合わせの入力の決まり。画面と受付の両方で使います |
| `worker/` | 問い合わせを受け取り、メールで送る処理 |
| `public/frames/m/` | 工事の流れで使う、家が分解される絵（使う7枚だけ。番号は `src/data/flow.ts` の `frame`） |
| `src/assets/house/` | トップの家の写真。分解した形で、階ごとに切り分けてある（`old` は工事の前、`-m` はスマホ用、`m-` は外壁や霧の形だけの画像） |
| `public/video/` | 太陽光のページの動画（晴れの日、停電の夜）と、動く前に出す絵 |
| `assets-src/` | 元データ。家の3D模型（`model/`、Blender）、トップの家の写真（`house/`）、デザイン案（`design/`）、画像 |
| `docs/` | 設計の記録と、画面の記録 |

開発の決まりは [AGENTS.md](AGENTS.md) にまとめています。

## 公開の状態

https://after-home.bright-broom.com で**暫定公開**しています。`main` に push すると、Cloudflare が自動でビルドして反映します。

`shared/status.ts` の `provisional` が `true` の間は、次のようになります。

- 未定の項目は「準備中」と表示し、ページの上に暫定版の案内を出す
- 検索に載せない（noindex）
- お問い合わせフォームは送信できない（受付側でも止めています）

## 内容を変えるとき

- お知らせ：`src/data/news.ts` の `news` の先頭に1件足すと、一覧、個別ページ、トップに出ます。
- 採用の条件、代理店、法人・土地、点検サポート、検討ガイド：`src/data/` の `recruit.ts`、`partners.ts`、`business.ts`、`land.ts`、`support.ts`、`solar.ts`
- 傷みの見分け方、工事の日数、訪問を受けた方への案内：`src/data/inspection.ts`、`src/data/visit.ts`
- 発電の試算の数字（売電の価格、電気の単価、発電量）：`src/features/solar/calculateSolar.ts`。売電の価格は年度ごとに変わるので、4月に `src/features/solar/EstimatePage.tsx` の説明と合わせて見直します。
- 問い合わせの用件と項目：`shared/inquiry.ts` の `kinds`（画面と受付側の両方に効きます）
- 工場、土地、蓄電所、採用の絵：`assets-src/model/sites.py`

## 本公開にするとき

1. `src/data/site.ts` の `null` を埋める（電話番号、住所、代表者名、許可番号、保証年数など）。社名が決まったら `nameNote` を `null` にする。
2. `src/data/works.ts` の施工例を本物の写真と内容に替え、`sample` を `false` にする。今の3枚は生成画像です。
3. 個人情報保護方針（`src/features/privacy/PrivacyPage.tsx`）の内容を確認する。
4. 問い合わせの受け取りを設定する（下）。
5. アドレスを変えるなら、`astro.config.mjs` の `site` と `wrangler.jsonc` の `routes` を直す。
6. `shared/status.ts` の `provisional` を `false` にする。未定の項目や見本の写真が残っていると、ビルドが止まって公開されません。

### 問い合わせをメールで受け取る

Cloudflare の Email Routing を使います。独自ドメインが Cloudflare にある必要があります。

1. Cloudflare の管理画面（メール サービス → Email Routing → 宛先アドレス）に受け取るアドレスを登録し、届いた確認メールのリンクを押してもらう。
2. 同じアドレスを、Worker の設定のシークレット `MAIL_TO` に入れる。このリポジトリは公開されているので、ファイルには書かない。
3. `shared/status.ts` の `accepting` を `true` にし、`src/data/site.ts` の `privacyDate` に受付を始める日を入れる。

送り先を設定しないまま本公開にした場合、フォームは「送信できませんでした」と表示します。受け付けたように見せることはありません。

## 注意

- 外壁の24色と色名は仮の見本です（`src/data/wall-colors.ts`）。
- 3D模型を撮り直すときは、`assets-src/model/` の中で `pip install bpy pillow numpy` のあと `python render.py`、`python post.py` を実行します。CPUだけだと1時間ほどかかります。画像は `assets-src/images/` に出るので、使うものだけを `src/assets/` と `public/frames/m/`（幅720px）に写します。
- トップの家（`src/assets/house/`）と太陽光のページの動画（`public/video/`）は、生成した画像から作りました。
- トップとお問い合わせの背景は `src/assets/g-*.jpg` です。どれも生成した画像です。

### トップの家を直すとき

| 直すもの | 場所 |
| --- | --- |
| 言葉、名札、外壁の色 | `src/data/home.ts` |
| 家が開く速さと長さ | `src/features/home/journey.ts` |
| 昼間、夜間、停電時の電気の流れ（太陽光のページ） | 文言は `src/data/solar.ts`、線の道すじは `src/features/solar/energyRoutes.ts`、描き方は `drawEnergy.ts`、写真は `src/assets/s-section.jpg` |
| 写真の重なり | `src/features/home/HouseScene.tsx` |
| 見た目 | `src/styles/stage.css` |
| 写真と、階の位置、上がる高さ | `assets-src/house/` |

写真を替えるときは、`assets-src/house/` の `.jpg` を差し替え、`pip install opencv-python numpy pillow onnxruntime` のあと次の順に実行します。写真と寸法（`src/components/house/houseShape.json`）が書き出されます。家の形が変わる場合は、`layers.py` と `export.py` の座標も直します。

```bash
cd assets-src/house
python enlarge.py <拡大のモデル.onnx>   # Real-ESRGAN の2倍。できた写真は out/ に入る
python layers.py                        # 切り分けの確認。out/check.png を見る
python export.py                        # src/assets/house/ と houseShape.json を書き出す
```
