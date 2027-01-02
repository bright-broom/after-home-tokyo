# AGENTS.md

アフターホーム（リフォーム会社、仮称）の集客サイト。読んで安心してもらい、問い合わせにつなげるのが目的なので、**表示の軽さ**と**正確な文言**を優先する。

Astro 7（静的な書き出し）、React 19、React Aria Components、TypeScript 6、Cloudflare Workers。

## コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発。フォームの送信は動かない |
| `npm run preview` | Worker も含めて、本番と同じ仕組みで動かす |
| `npm run check` | 整形、検査（Oxlint）、型の確認 |
| `npm test` | Vitest。1つだけなら `npx vitest run tests/contact` |
| `npm run verify` | 上のすべてとビルド。**変更を終える前に必ず通す** |
| `npm run format` | 整形を直す（Oxfmt） |

## フォルダ

| 場所 | 置くもの |
| --- | --- |
| `src/pages/` | URL ごとの入口。題名、説明、どの部品を動かすかだけ |
| `src/layouts/Base.astro` | head、ヘッダー、フッターの枠 |
| `src/features/<題材>/` | ページの中身（`〜Page.tsx`）と、その題材だけの部品、計算 |
| `src/components/` | 複数の題材で使う部品。`ui/` は React Aria、`site/` はヘッダーとフッター |
| `src/data/` | 文言と会社情報。題材ごとに1ファイル |
| `src/lib/` | 画像の変換、SEO、本公開前の確認 |
| `src/styles/` | CSS。`index.css` の読み込み順が優先順位になる。1つのページでしか使わない短い名前は、`stage.css` のように外側のクラスの中に入れ子で書く |
| `shared/` | 画面と Worker の両方で使うもの（入力の確認、公開の状態） |
| `build/` | ビルドのときだけ動く処理（書体をサイトで使う字に絞る） |
| `worker/` | 問い合わせの受付とメール、動画の配信 |
| `public/` | 変換せずにそのまま配るもの。キャッシュの期間は `_headers` |
| `tests/` | `.test.ts` は node、`.test.tsx` は jsdom で動く |
| `assets-src/` | 素材の元データ。サイトからは読み込まない |
| `docs/` | 設計の記録と画面の記録 |

参照の向きは `pages → features → components → lib / data → shared`。`worker/` が参照してよいのは `shared/` だけ。

## 守ること

### React と Astro
- HTML は `.tsx` に書く。`.astro` を増やすのは、新しい URL を足すときだけ。
- 部品は、何もしなければビルド時に HTML になり、ブラウザに JavaScript を送らない。動きが必要な部品だけに、`src/pages/` で `client:load`（最初の画面ですぐ使う）、`client:idle`（なくても読める。絞り込みなど）、`client:visible`（下のほうにある）を付ける。
- 動く部品は、ページ部品に名前付きスロットで渡す（例：`<ContactForm slot="form" client:load />` が `ContactPage` の `form` に入る）。`.tsx` の中に直接置いても動かない。
- 動く部品は、いちばん外側を `UiProvider` で包む。
- `Photo` と `optimize` はビルド専用。動く部品には、変換した結果の `Picture` を props で渡す。

### React Aria
- 入力、選択、日付、絞り込みは `src/components/ui/` の部品を使う。なければそこに足す。`react-aria-components` の見た目は `src/styles/ui.css` に、`data-*` の状態で書く。
- ヘッダーのメニュー（`site/menu.ts`）と `Faq`（`<details>`）は、わざと React Aria にしていない。全ページで React を読み込むことになるため。

### 表示の速さ
- 日本語の書体は、ビルドのたびに `build/siteFonts.ts` が文言から使う字を集めて作る。文言を変えても手作業はいらない。太さを増やすと、全ページで1つ約110KB増える。
- 最初の画面に入る写真は `eager`、それより下は遅延読み込みのままにする。
- トップの写真は AVIF と WebP の両方を出す（古いブラウザは WebP）。`public/house/` の写真を替えるときは、同じ名前で `.webp` と `.avif`（画質58）の両方を置く。`-m` はスマホ用、`m-` は形だけの画像。作り方は README の「トップの家を直すとき」。`houseShape.json` は書き出されるものなので、手で直さない。
- 押すまで見えない写真や動画は、見そうになってから読む（例：`PhotoHouse` の開いた家と停電の写真）。

### 文言と数字
- 文言、数字、許可番号、実績を推測で作らない。未定のものは `src/data/site.ts` で `null` のままにすると「準備中」と出る。
- 施工例の `sample: true` は生成画像の印。本物に替えるまで外さない。
- 発電の計算（`src/features/solar/calculateSolar.ts`）を変えたら試験も直す。`EstimatePage.tsx` の説明には単価と価格が自動で入るが、割合と年度は手で直す。
- クーリング・オフや訪問販売の説明は法律に関わる。根拠を確かめずに変えない。

### 問い合わせと公開
- 入力の決まりは `shared/inquiry.ts` の1か所。画面と Worker の両方に効く。
- `shared/status.ts` の `provisional` と `accepting` は、依頼者の指示なしに変えない。
- 受け取るメールアドレスなどの秘密は、ファイルに書かない（リポジトリは公開）。Cloudflare のシークレットに入れる。
- `main` に push すると本番に反映される。作業は別のブランチで行い、push は指示を受けてから。

### 書き方
- ファイル名は、部品が `PascalCase.tsx`、関数が `camelCase.ts`。大文字と小文字だけが違う名前を並べない（macOS で衝突する）。
- コメントは日本語で、「なぜ」を書く。
- TypeScript は 6 のまま使う。`@astrojs/check` が 7 に対応したら上げる。
