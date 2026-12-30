# アフターホーム 東京サイト デザイン案

リフォーム会社「アフターホーム」（仮称）の東京向けホームページのデザイン案です。2026年12月30日時点の内容を保存しています。まだ実際のサイトではありません。

![トップ](screenshots/トップ.jpg)

## 中身

| フォルダ | 内容 |
| --- | --- |
| `design/` | デザイン案の本体。PC 7画面、スマホ 3画面、共通部品 4点と配置情報 |
| `images/` | 使用しているイラストと画像 |
| `screenshots/` | 各画面の見本 |
| `scripts/` | 画面を書き出す `build.py`、時間帯や壁の色替え用の画像を作る `layers.py` |

`design/` を書き出し直すときは、`design/` の中で `python3 ../scripts/build.py` を実行します。`layers.py` は `images/` の中で実行します（Pillow と NumPy が必要）。

## 注意

- `design/` のファイルは Claude のデザインキャンバス用の形式です。`support.js` と画像はキャンバス側にあるため、ブラウザで直接開いても表示されません。見た目は `screenshots/` で確認できます。
- 施工事例の3枚（`i-wsolar` `i-wwater` `i-wyard`）は生成画像で、実際の施工写真ではありません。公開前に差し替えるか外します。
- 外壁の24色と色名は仮の見本です。
- 画面の `[ ]` は未定の項目です。電話番号、住所、代表者名、保証年数などが残っています。

## 画像の対応

| デザイン内の参照 | ファイル |
| --- | --- |
| `/_blob/42daa8f6ac5c246b9f21d8dec650b29b` | `images/i-housecut.webp` |
| `/_blob/edd22118d99d55d028f0ffb95be296e7` | `images/i-evening.jpg` |
| `/_blob/a20443e6379e2445cf941970870639cf` | `images/i-morning.jpg` |
| `/_blob/a84b2c2f4a6f6204a2a044373bc9aeb8` | `images/i-wallcut.webp` |
| `/_blob/ed6bcfa16c046be2fc88f7d9a9972229` | `images/i-house.jpg` |
| `/_blob/3cd5ae423f25e34a5ce99adf26cdd8c6` | `images/i-solar.jpg` |
| `/_blob/6ec1fda824ff9f8478298e91602d89ba` | `images/i-heat.jpg` |
| `/_blob/61c233c8708d39f47d0e1c1f43632454` | `images/i-water.jpg` |
| `/_blob/64d0eb2db189012b13463f1729f3388b` | `images/i-wall.jpg` |
| `/_blob/220f400f448a330adcbe23e18d0fba5d` | `images/i-roof.jpg` |
| `/_blob/5ff804087c5b3a62984fe6485e77e735` | `images/i-yard.jpg` |
| `/_blob/8a1796362aef888e5875810af8e4f50f` | `images/i-wsolar.jpg` |
| `/_blob/4aed8cd54ebc479373077eb11cc68aaf` | `images/i-wwater.jpg` |
| `/_blob/a4b788f02225916e948f8a7226fa129f` | `images/i-wyard.jpg` |
| `/_blob/7b4676a64cdf75b293023ca04d3844e0` | `images/p-tool.jpg` |
| `/_blob/9999a3de2bced8636fdcae4664fdc5f9` | `images/p-shade.jpg` |
| `/_blob/eeab58a853c8d9a4b1f0ffbba6b56c04` | `images/i-night.jpg` |
