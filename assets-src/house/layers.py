"""2番目。拡大した写真から、パネル、屋根、2階を切り分ける。export.py が読み込んで使う。

python layers.py だけで動かすと、閉じた家が元の写真と合うかを out/check.png で見比べられる
"""

from pathlib import Path
import cv2, numpy as np

OUT = Path(__file__).parent / "out"
S = 2  # 下に書く座標は、拡大する前の写真（1456×818）で数える
# 階ごとに持ち上げる高さ
LIFTS = dict(f2=58, roof=146, pv=176)
I = lambda n: cv2.imread(str(OUT / f"{n}.png"))
day, op, clean, bare = I("day"), I("open"), I("clean"), I("bare")
H, W = day.shape[:2]


def poly(ps, soft=1.1):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.round(np.float32(ps) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m, (0, 0), soft).astype(np.float32) / 255


# 2階：分解した写真の2階を、元の写真の窓に合わせて重ねる
g = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
sf = cv2.SIFT_create(6000)
mk = (poly([(813, 345), (1101, 410), (1275, 352), (1268, 460), (1101, 540), (818, 455)], 0.1) * 255).astype(
    np.uint8
)
ka, da = sf.detectAndCompute(
    g(day),
    (poly([(813, 360), (1101, 440), (1275, 380), (1268, 500), (1101, 590), (818, 490)], 0.1) * 255).astype(
        np.uint8
    ),
)
kb, db = sf.detectAndCompute(g(op), mk)
m = [a for a, b in cv2.BFMatcher().knnMatch(db, da, k=2) if a.distance < 0.75 * b.distance]
P = np.float32([kb[x.queryIdx].pt for x in m])
Q = np.float32([ka[x.trainIdx].pt for x in m])
M, inl = cv2.findHomography(P, Q, cv2.RANSAC, 4)
k = inl.ravel() > 0
cp = np.float32([(811, 341), (1101.5, 408), (1277, 349)]) * S
cq = np.float32([(812, 352), (1103, 435.5), (1278.5, 358)]) * S
M, _ = cv2.findHomography(np.vstack([P[k]] + [cp] * 12), np.vstack([Q[k]] + [cq] * 12), 0)
pt = lambda ps: (cv2.perspectiveTransform((np.float32(ps) * S)[None], M)[0] / S).round(1)
print(
    "2階の上の線",
    pt([(811, 341), (1101, 408), (1277, 349), (965, 304), (1115, 327), (1150, 317), (1033, 288)]).tolist(),
)
top = cv2.warpPerspective(op, M, (W, H), flags=cv2.INTER_CUBIC)
L, F, R, b1, b2, b3, bk = pt(
    [(811, 341), (1101, 408), (1277, 349), (965, 304), (1115, 327), (1150, 317), (1033, 288)]
)
# 隠れていた奥の壁を、近くの色で塗る
fill = poly([b1, bk, b3, b2], 0.6)
wall = np.float32([150, 172, 188])
top = top * (1 - fill[..., None]) + wall * fill[..., None]
rim = np.zeros((H, W), np.uint8)
cv2.polylines(rim, [np.int32(np.float32([b1, bk, b3]) * S * 16)], False, 255, 5, cv2.LINE_AA, 4)
r = rim[..., None] / 255.0
top = top * (1 - r) + np.float32([112, 150, 186]) * r
eave = lambda o: poly([(740, 325 + o), (1108, 437 + o), (1290, 354 + o), (1330, 1000), (700, 1000)], 6)
low = eave(9)[..., None]
f2 = top * (1 - low) + day * low
cutL, cutF, cutR = (820.5, 495), (1099.5, 599), (1266.5, 507)
af2 = poly([L, b1, bk, b3, R, (1276.5, 362), cutR, cutF, cutL, (813, 360)])
# 屋根（妻側の壁の三角を含む）とパネル
aroof = poly(
    [
        (884.5, 186),
        (892, 186.5),
        (1231, 258),
        (1236, 262),
        (1325.5, 340.5),
        (1323, 347),
        (1312, 345),
        (1280, 338),
        (1278.5, 358),
        (1104, 437),
        (1107, 436),
        (1103, 438.5),
        (764.5, 334.5),
        (765, 329),
    ]
)
pvp = [(903, 183.5), (910, 183.5), (1181, 243), (1180, 250), (1107, 356), (1099, 362), (822, 291), (820, 286)]
d = cv2.GaussianBlur(np.abs(day.astype(np.float32) - bare).max(2), (0, 0), 1.2)
apv = poly(pvp, 1.0) * np.clip((d - 7) / 14, 0, 1)
apv = np.maximum(cv2.erode(cv2.morphologyEx(apv, cv2.MORPH_CLOSE, np.ones((31, 31))), np.ones((3, 3))), apv)
apv = cv2.GaussianBlur(apv, (0, 0), 0.8)
lay = {"pv": (day, apv), "roof": (bare, aroof), "f2": (f2, af2)}


def over(bg, lifts):
    o = bg.astype(np.float32).copy()
    for n in ("f2", "roof", "pv"):
        c, a = lay[n]
        y = int(lifts[n] * S)
        T = np.float32([[1, 0, 0], [0, 1, -y]])
        c2 = cv2.warpAffine(c.astype(np.float32), T, (W, H), borderMode=cv2.BORDER_REPLICATE)
        a2 = cv2.warpAffine(a, T, (W, H))[..., None]
        o = o * (1 - a2) + c2 * a2
    return o


if __name__ == "__main__":
    o0 = over(clean, dict(f2=0, roof=0, pv=0))
    o1 = over(clean, LIFTS)
    o2 = over(clean, dict(f2=20, roof=50, pv=62))
    print("閉じた差", np.abs(o0 - day).mean())
    cv2.imwrite(
        str(OUT / "check.png"),
        np.vstack(
            [
                np.hstack([x[200:1400, 1300:2760] for x in (o0, o2)]),
                np.hstack([x[0:1200, 1300:2760] for x in (o1, day)]),
            ]
        )[::2, ::2],
    )
