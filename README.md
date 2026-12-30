# アフターホーム 東京サイト デザイン案

リフォーム会社「アフターホーム」（仮称）の東京向けホームページのデザイン案です。2026年12月30日時点の内容です。まだ実際のサイトではありません。

トップは、スクロールすると家の3D模型が太陽光パネル、屋根、2階、1階に分かれ、それぞれの工事ページへ進める作りです。

![分解した家](screenshots/トップ_分解後.jpg)

## 中身

| フォルダ | 内容 |
| --- | --- |
| `design/` | デザイン案の本体。PC 7画面、スマホ 3画面、共通部品 4点と配置情報 |
| `images/` | 使用している画像。分解の26コマ（`s00`〜`s25`）、時間帯 4枚（`t07` `t12` `t17` `t21`）、部位の写真など |
| `model/` | 家の3D模型。Blenderファイル（`house.blend`）と、模型を組み立てて撮影するプログラム |
| `screenshots/` | 各画面の見本 |
| `scripts/` | 画面を書き出す `build.py` と、その設定 |

## 作り直すとき

- 画面：`design/` の中で `python3 ../scripts/build.py`
- 模型の撮影：`model/` の中で `pip install bpy pillow numpy` のあと `python render.py`、続けて `python post.py`。CPUだけだと1時間ほどかかります。
- 画像を差し替えたら、キャンバスに登録し直して `scripts/ids.json` の番号を変えます。

## 注意

- `design/` のファイルは Claude のデザインキャンバス用の形式です。`support.js` と画像はキャンバス側にあるため、ブラウザで直接開いても表示されません。見た目は `screenshots/` で確認できます。
- 施工事例の3枚（`i-wsolar` `i-wwater` `i-wyard`）は生成画像で、実際の施工写真ではありません。公開前に差し替えるか外します。
- 外壁の24色と色名は仮の見本です。
- 画面の `[ ]` は未定の項目です。電話番号、住所、代表者名、保証年数などが残っています。
- 以前のイラスト版は、最初のコミットにあります。

## 画像の対応

| デザイン内の参照 | ファイル |
| --- | --- |
| `/_blob/8a1796362aef888e5875810af8e4f50f` | `images/i-wsolar.jpg` |
| `/_blob/4aed8cd54ebc479373077eb11cc68aaf` | `images/i-wwater.jpg` |
| `/_blob/a4b788f02225916e948f8a7226fa129f` | `images/i-wyard.jpg` |
| `/_blob/7b4676a64cdf75b293023ca04d3844e0` | `images/p-tool.jpg` |
| `/_blob/9999a3de2bced8636fdcae4664fdc5f9` | `images/p-shade.jpg` |
| `/_blob/79b17de8ff536ea8d9d6973900d05670` | `images/s00.webp` |
| `/_blob/94cd5cf36b5b7ff9b3a4d09e2502c0ca` | `images/s01.webp` |
| `/_blob/e08f2a92213226ef11a72afb843f8d5f` | `images/s02.webp` |
| `/_blob/c6ca6d6fa09a74ef59f8997c391f9d7e` | `images/s03.webp` |
| `/_blob/ea4b2e96f788a9c55c19142e3fde9ac4` | `images/s04.webp` |
| `/_blob/2852d2fe6f8f36801e960aff2ce9db57` | `images/s05.webp` |
| `/_blob/f9eb3560459dbfb5ff95b56c62e4e0ea` | `images/s06.webp` |
| `/_blob/26256f8072b4a39d33912c0437d0728c` | `images/s07.webp` |
| `/_blob/65b23b58e9f711c3594e810ed64be809` | `images/s08.webp` |
| `/_blob/d6b5d761b70e4021e63237945ce99381` | `images/s09.webp` |
| `/_blob/060d3aea884dfa5124154ed7bdeb9ceb` | `images/s10.webp` |
| `/_blob/75f512052ecd47901a51b1852785a084` | `images/s11.webp` |
| `/_blob/bd95209f3a85a16689612399e26e05e3` | `images/s12.webp` |
| `/_blob/967d01abaef57672982fbaf0f582536d` | `images/s13.webp` |
| `/_blob/e9f79632f0a7da66f1c54ba666be8152` | `images/s14.webp` |
| `/_blob/cf09950c93579d26f86d80ddcf85f034` | `images/s15.webp` |
| `/_blob/3ed7c0fab1df32d6f536c855a2508412` | `images/s16.webp` |
| `/_blob/7348a6a6cd9cbf7657f618f5b02bf2fb` | `images/s17.webp` |
| `/_blob/d2060c571862eeb7380c765be3b82ea4` | `images/s18.webp` |
| `/_blob/9dc048d5b26a98f1194ce46878429401` | `images/s19.webp` |
| `/_blob/72f3935648b4c994cab1fe32832aaab4` | `images/s20.webp` |
| `/_blob/f4ef922c35358debab9be146aa5f6cd8` | `images/s21.webp` |
| `/_blob/13f2eae78a1efb7150f4f1a28119add2` | `images/s22.webp` |
| `/_blob/16ad04e4a18d761e2eb08812e4e29b68` | `images/s23.webp` |
| `/_blob/82575fe90ba536c7d74fca83dfadb63d` | `images/s24.webp` |
| `/_blob/737a4f77ba85b1c2c60507d4e4849584` | `images/s25.webp` |
| `/_blob/26694fe66751c5bdfb37e13620d97e5b` | `images/t07.webp` |
| `/_blob/f3a6c7bc966ec1b89a6f0fc4f000339b` | `images/t12.webp` |
| `/_blob/f05d8d8aa1996bf665be34970c8cd3cc` | `images/t17.webp` |
| `/_blob/723310d9a45d08eaf8b3774fb65325f7` | `images/t21.webp` |
| `/_blob/94045d0af043f0ef99c521de9e207826` | `images/wallcut.webp` |
| `/_blob/5885da7f5b2b926ce3aef0cad3c9ae05` | `images/solar.webp` |
| `/_blob/b550189e2207b528612fc16236c82352` | `images/heat.webp` |
| `/_blob/fc6b97c9a29da8b7bf4679acebb7d99e` | `images/water.webp` |
| `/_blob/afc7517751ef698a6b43c0844a3c1741` | `images/siding.webp` |
| `/_blob/bc87f97c0c96f2109923671fe130f91a` | `images/roof.webp` |
| `/_blob/af9ccff2e1afe68527057737fd5d8ebd` | `images/yard.webp` |
