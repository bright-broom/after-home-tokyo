"""1番目。元の写真（このフォルダの .jpg）を、質感を保って2倍に拡大し、out/ に置く。

python enlarge.py <拡大のモデル（Real-ESRGAN x2 の .onnx）>
"""

import sys, time
from pathlib import Path
import cv2, numpy as np, onnxruntime as o

HERE = Path(__file__).parent
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
so = o.SessionOptions()
so.intra_op_num_threads = 2
s = o.InferenceSession(sys.argv[1], so)
for path in sorted(HERE.glob("*.jpg")):
    im = cv2.imread(str(path))
    x = im[..., ::-1].astype(np.float32) / 255
    h, w = x.shape[:2]
    T = 208
    P = 16
    out = np.zeros((h * 2, w * 2, 3), np.float32)
    t = time.time()
    pad = np.pad(x, ((P, P + T), (P, P + T), (0, 0)), "reflect")
    for y in range(0, h, T):
        for xx in range(0, w, T):
            p = pad[y : y + T + 2 * P, xx : xx + T + 2 * P].transpose(2, 0, 1)[None]
            r = s.run(None, {"input": p})[0][0].transpose(1, 2, 0)[2 * P : -2 * P, 2 * P : -2 * P]
            hh = min(2 * T, 2 * h - 2 * y)
            ww = min(2 * T, 2 * w - 2 * xx)
            out[2 * y : 2 * y + hh, 2 * xx : 2 * xx + ww] = r[:hh, :ww]
    # 質感が消えすぎないよう、元の写真を少し混ぜる
    base = cv2.resize(x, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC)
    o2 = np.clip(out * 0.8 + base * 0.2, 0, 1)
    cv2.imwrite(str(OUT / f"{path.stem}.png"), (o2[..., ::-1] * 255).round().astype(np.uint8))
    print(path.stem, im.shape, round(time.time() - t), flush=True)
