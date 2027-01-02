"""3番目。サイトで使う大きさの写真を src/assets/house/ に、家の寸法を houseShape.json に書き出す。

python export.py
"""

import json
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from layers import F, H, I, L, LIFTS, R, S, W, bare, clean, cutF, cutL, cutR, day, f2, lay, over, poly

REPO = Path(__file__).parents[2]
O = f"{REPO}/src/assets/house/"
UP = 180  # 上に継ぎ足す空の高さ
WW = 2400  # 書き出す幅
k = WW / W
rng = np.random.default_rng(3)


def sky(im, stars=False):  # 空を上へ継ぎ足す。いちばん上は1色にそろえる
    n = UP * S
    row = cv2.GaussianBlur(im[:24].astype(np.float32).mean(0)[None], (0, 0), 120)
    slope = (im[:8].astype(np.float32).mean((0, 1)) - im[150:158].astype(np.float32).mean((0, 1))) / 150
    t = np.arange(n, 0, -1)[:, None, None]
    e = row + slope * np.minimum(t, 260) * 0.9
    flat = e[0].mean(0)
    f = np.clip((t / n - 0.25) / 0.75, 0, 1) ** 1.2
    e = e * (1 - f) + flat * f
    hi = im[:n][::-1].astype(np.float32)
    hi = hi - cv2.GaussianBlur(hi, (0, 0), 12)
    e = e + hi * (1 if stars else 0.6) * (1 - f)
    out = np.vstack([e, im.astype(np.float32)])
    return np.clip(out + rng.normal(0, 0.8, out.shape[:2])[..., None], 0, 255).astype(np.uint8), flat


def save(im, n, q=58, w=None):
    h, ww = im.shape[:2]
    w = w or round(ww * k)
    r = cv2.resize(im, (w, round(h * w / ww)), interpolation=cv2.INTER_AREA)
    mode = cv2.COLOR_BGRA2RGBA if r.shape[2] == 4 else cv2.COLOR_BGR2RGB
    p = Image.fromarray(cv2.cvtColor(r, mode))
    p.save(O + n + ".avif", quality=q, speed=5)
    p.save(O + n + ".webp", quality=q + 20, method=5)


night, out, old = I("night"), I("out"), I("old")
# 停電のあと、この家だけに明かりが戻った夜
hm = poly(
    [
        (805, 350),
        (764, 335),
        (885, 180),
        (1236, 255),
        (1330, 345),
        (1290, 350),
        (1300, 520),
        (1420, 570),
        (1420, 800),
        (700, 800),
        (700, 640),
        (805, 560),
    ],
    22,
)[..., None]
self = night * hm + out * (1 - hm)
cols = {}
for n, im in (("day", day), ("clean", clean), ("night", night), ("out", out), ("home", self)):
    e, c = sky(im.astype(np.uint8), n in ("night", "out", "home"))
    cols[n] = "#%02x%02x%02x" % tuple(int(np.clip(v, 0, 255)) for v in c[::-1])
    save(e, n)
    save(e, n + "-m", 58, 1500)
save(old, "old")
save(old, "old-m", 58, 1300)
save(day, "new")
save(day, "new-m", 58, 1300)
box = {}
for n in ("pv", "roof", "f2"):
    c, a = lay[n]
    ys, xs = np.where(a > 0.01)
    x0, x1, y0, y1 = xs.min() // 2 * 2, xs.max() + 2, ys.min() // 2 * 2, ys.max() + 2
    im = np.dstack([np.clip(c, 0, 255), a * 255]).round().astype(np.uint8)[y0:y1, x0:x1]
    save(im, n, 62)
    box[n] = [
        round(float(v), 3) for v in (x0 / W * 100, (y0 + UP * S) / (H + UP * S) * 100, (x1 - x0) / W * 100)
    ] + [x1 - x0, y1 - y0]


# 外壁だけの形
def siding(im, ps):
    f = im.astype(np.float32)
    v = f.max(2)
    s = (v - f.min(2)) / (v + 1)
    m = np.clip((v - 88) / 30, 0, 1) * np.clip((0.36 - s) / 0.08, 0, 1)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7)))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7)))
    return cv2.GaussianBlur(m, (0, 0), 1) * poly(ps, 0.8)


win = [
    [(845, 388), (908, 412), (908, 472), (845, 452)],
    [(976, 430), (1064, 460), (1064, 527), (976, 498)],
    [(1142, 452), (1198, 425), (1198, 496), (1142, 520)],
]
wm = 1 - np.clip(sum(poly(w, 0.8) for w in win), 0, 1)
w2 = siding(f2, [L, F, R, cutR, cutF, cutL]) * wm
f1w = siding(clean, [(822, 501), (961, 552), (961, 668), (826, 612)]) * (
    1 - poly([(845, 518), (942, 556), (942, 652), (845, 618)], 0.8)
) + siding(clean, [(1101, 600), (1265, 513), (1258, 660), (1098, 720)]) * (
    1 - poly([(1122, 606), (1160, 588), (1160, 652), (1122, 668)], 0.8)
) * (
    1 - poly([(1234, 556), (1290, 556), (1290, 670), (1234, 670)], 1)
) * (
    1 - poly([(1165, 570), (1202, 570), (1202, 700), (1140, 720), (1140, 650), (1165, 640)], 1.5)
)
wr = siding(bare, [(1233, 278), (1280, 337), (1278.5, 358), (1104, 437)])
f1d = siding(day, [(820, 490), (961, 545), (961, 668), (826, 612)]) * (
    1 - poly([(845, 518), (942, 556), (942, 652), (845, 618)], 0.8)
) + siding(day, [(1099, 597), (1266, 505), (1258, 660), (1098, 720)]) * (
    1 - poly([(1122, 606), (1160, 588), (1160, 652), (1122, 668)], 0.8)
) * (
    1 - poly([(1234, 556), (1290, 556), (1290, 670), (1234, 670)], 1)
) * (
    1 - poly([(1165, 570), (1202, 570), (1202, 700), (1140, 720), (1140, 650), (1165, 640)], 1.5)
)
wd = np.clip(
    np.maximum(
        np.maximum(siding(day, [(812, 345), (1104, 437), (1279, 357), cutR, cutF, cutL]) * wm, wr), f1d
    ),
    0,
    1,
)
for n, m, b in (("m-f2", w2, "f2"), ("m-roof", wr, "roof"), ("m-f1", f1w, None), ("m-day", wd, None)):
    if b:
        c, a = lay[b]
        ys, xs = np.where(a > 0.01)
        m = m[ys.min() // 2 * 2 : ys.max() + 2, xs.min() // 2 * 2 : xs.max() + 2]
    else:
        m = np.vstack([np.zeros((UP * S, W), np.float32), m])
    al = (m * 255).astype(np.uint8)
    al = cv2.resize(al, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    Image.merge("LA", (Image.new("L", al.shape[::-1], 0), Image.fromarray(al))).convert("RGBA").save(
        O + n + ".webp", quality=60, alpha_quality=70
    )
# 谷を流れる霧（横につながる模様）
w, h = 1400, 260
z = np.zeros((h, w), np.float32)
for s, g in ((90, 1), (44, 0.55), (20, 0.3), (9, 0.14)):
    r = rng.normal(size=(h + 400, w)).astype(np.float32)
    r = np.hstack([r] * 3)
    r = cv2.GaussianBlur(r, (0, 0), s * 1.9, sigmaY=s * 0.55)[200 : 200 + h, w : 2 * w]
    z += g * r / r.std()
z = np.clip((z + 0.1) / 2.6, 0, 1) * np.sin(np.linspace(0, np.pi, h))[:, None] ** 1.3
Image.merge("LA", (Image.new("L", (w, h), 255), Image.fromarray((z * 225).astype(np.uint8)))).convert(
    "RGBA"
).save(O + "m-mist.webp", quality=40, alpha_quality=50)
# 画面で重ねる位置。写真の幅と高さを 100 として数える
full = (H + UP * S) / S
floors = {
    n: dict(left=box[n][0], top=box[n][1], width=box[n][2], rise=round(LIFTS[n] / full * 100, 2))
    for n in ("pv", "roof", "f2")
}
shape = dict(width=W // S, height=int(full), sky=UP, floors=floors)
(REPO / "src/features/home/houseShape.json").write_text(json.dumps(shape, indent=2) + "\n")
print("空のいちばん上の色（stage.css の .stage の背景と同じにする）", cols)
