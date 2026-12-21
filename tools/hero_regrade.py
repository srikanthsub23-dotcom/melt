"""Puts the melting-ice-cream footage (Pexels 8093893) on strawberry pink.
Nothing in the shot moves except the camera, so one cut-out is made on a stitched view and tracked through every frame.

python hero_regrade.py SOURCE.mp4 WORKDIR     (needs numpy, opencv-python-headless, scipy)
Writes WORKDIR/wide/%04d.png and WORKDIR/tall/%04d.png; hero-video.sh turns those into the loops.
"""
import sys, os, pickle, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
SRC, WD = sys.argv[1], sys.argv[2]
TARGET = np.array([0xBB, 0x9E, 0xFF], 'float32') / 255      # strawberry, BGR
c = cv2.VideoCapture(SRC); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
n = len(F); S = np.array([[1, 0, 1080], [0, 1, 80], [0, 0, 1.]]); W, H = 3040, 1240

def track():
    g = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]; A, key = [np.eye(3)], 0
    lk = dict(winSize=(41, 41), maxLevel=5)
    for i in range(1, n):
        p = cv2.goodFeaturesToTrack(g[key], 900, .004, 9)
        q, s, _ = cv2.calcOpticalFlowPyrLK(g[key], g[i], p, None, **lk); r, _, _ = cv2.calcOpticalFlowPyrLK(g[i], g[key], q, None, **lk)
        ok = (s[:, 0] == 1) & (np.abs(p - r).max((1, 2)) < .5)
        M, _ = cv2.findHomography(q[ok], p[ok], cv2.RANSAC, 1.0); A.append(A[key] @ M)
        if abs((M @ [960, 540, 1])[0] - 960) > 120: key = i
    return [S @ (a / a[2, 2]) for a in A]
memo = f'{WD}/A.pkl'
A = pickle.load(open(memo, 'rb')) if os.path.exists(memo) else track()
pickle.dump(A, open(memo, 'wb'))

acc = []
for i in range(0, n, 24):
    w = cv2.warpPerspective(F[i], A[i], (W, H)).astype('float32'); m = cv2.warpPerspective(np.full(F[0].shape[:2], 255, 'uint8'), A[i], (W, H)); w[m < 250] = np.nan; acc.append(w)
P = np.nanmedian(np.stack(acc), 0); seen = np.isfinite(P[..., 0]); P = np.nan_to_num(P)

# rough outline on a 1900px copy, tightened by grab-cut
O = [(268,640),(280,612),(320,590),(380,570),(450,545),(560,518),(640,490),(725,464),(770,440),(830,408),(880,370),(940,333),(1000,315),(1060,302),(1137,293),(1134,262),(1145,225),(1175,200),(1225,188),(1235,185),(1230,160),(1245,130),(1290,80),(1320,20),(1592,20),(1560,130),(1530,235),(1560,255),(1595,280),(1615,325),(1640,332),(1690,355),(1722,390),(1732,420),(1715,455),(1670,485),(1600,510),(1500,533),(1400,547),(1250,556),(1100,553),(980,556),(900,570),(820,590),(750,612),(680,635),(600,655),(500,675),(400,688),(340,686),(295,670)]
poly = np.zeros((H, W), 'uint8'); cv2.fillPoly(poly, [(np.array(O) * W / 1900).astype(int)], 1)
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
inn, out = cv2.erode(poly, el(30)), cv2.dilate(poly, el(16))
gr = ((out == 0) & seen).astype('float32')
# light and shadow of the bare ground, carried under the subject
fill = lambda im, s: cv2.GaussianBlur(im * gr, (0, 0), s) / np.maximum(cv2.GaussianBlur(gr, (0, 0), s), 1e-4)
near_ok = cv2.GaussianBlur(gr, (0, 0), 9) > .15
def ground(ch): return np.where(near_ok, fill(ch, 9), np.where(cv2.GaussianBlur(gr, (0, 0), 60) > .02, fill(ch, 60), fill(ch, 200)))
G = np.dstack([ground(P[..., i]) for i in range(3)]).astype('float32')
# the ground is one colour under changing light, so anything whose colour ratio to it shifts is subject
R = cv2.GaussianBlur(P, (0, 0), 1.0) / np.maximum(G, 1); dev = (R.max(-1) - R.min(-1)) / R.mean(-1)
K = (((dev > .085) | (inn > 0)) & (out > 0)).astype('uint8')
K = cv2.morphologyEx(cv2.morphologyEx(K, cv2.MORPH_CLOSE, el(5)), cv2.MORPH_OPEN, el(7))
m, lab, st, _ = cv2.connectedComponentsWithStats(K); K = (lab == 1 + st[1:, 4].argmax()).astype('uint8')
cn, _ = cv2.findContours(K, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); K = cv2.fillPoly(np.zeros_like(K), cn, 1)
pad = cv2.copyMakeBorder(K, 90, 90, 90, 90, cv2.BORDER_REPLICATE); full = cv2.morphologyEx(pad, cv2.MORPH_CLOSE, el(60))[90:-90, 90:-90] & cv2.dilate(poly, el(2))
full[:, 1980:] = 0; K = K | full                                             # neutral streaks at the rim read as ground: bridge them
K = (cv2.GaussianBlur(K.astype('float32'), (0, 0), 5) > .5).astype('uint8')     # liquid has no ragged edge
K = cv2.erode(K, el(2)).astype('float32')
# the lens blurs toward the tip, so the edge softens there too
near, soft = cv2.GaussianBlur(K, (0, 0), 1.3), cv2.GaussianBlur(cv2.erode(K, el(2)), (0, 0), 4)
t = np.clip((np.arange(W, dtype='float32') - 520) / 620, 0, 1)[None]; K = near * t + soft * (1 - t)
L = G.mean(-1); shade = np.clip(L / np.percentile(L[gr > 0], 60), 0, 1.04); shade = cv2.GaussianBlur(shade, (0, 0), 12)
# open ground is exactly strawberry, so there is no faint gradient to band; only the real shadow remains
dark = np.clip((.93 - shade) / .5, 0, 1); shade = 1 - .5 * dark * dark * (3 - 2 * dark)
shade = cv2.GaussianBlur(shade.astype('float32'), (0, 0), 14)

def grade(x):
    x = x * np.array([.93, 1.0, 1.05], 'float32')                      # take the cyan cast off
    y = x.mean(-1, keepdims=True); x = y + (x - y) * 1.32
    return np.clip(x, 0, 1) ** .96
def frame(i):
    B = np.linalg.inv(A[i]); wp = lambda m: cv2.warpPerspective(m, B, (1920, 1080), flags=cv2.INTER_CUBIC if m.ndim == 2 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    a = F[i].astype('float32') / 255; k = np.clip(wp(K), 0, 1)[..., None]; g = wp(G) / 255; s = 1 - (1 - wp(shade)[..., None]) * .5      # studio shadows, halved
    fg = np.clip((a - (1 - k) * g) / np.maximum(k, .3), 0, 1)
    bg = TARGET * s ** np.array([1.0, 1.35, .75], 'float32')           # shadows go to a deeper pink, never to grey
    return np.clip(grade(fg) * k + bg * (1 - k), 0, 1)
def job(a):
    j, i = a; r = (frame(i) * 255 + .5).astype('uint8')[:, ::-1].copy()      # flipped, so the light comes from the left as it does in the photos
    cv2.imwrite(f'{WD}/wide/{j:04d}.png', r, [cv2.IMWRITE_PNG_COMPRESSION, 1])
    # phones: a quarter turn, so the melt runs down the screen
    cv2.imwrite(f'{WD}/tall/{j:04d}.png', cv2.resize(cv2.rotate(r, cv2.ROTATE_90_CLOCKWISE), (900, 1600), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_PNG_COMPRESSION, 1])
os.makedirs(f'{WD}/wide', exist_ok=True); os.makedirs(f'{WD}/tall', exist_ok=True)
# the glide eases in and out and stops while the whole cone is still in shot
N, REACH = 135, 158
pick = [round(REACH * (1 - np.cos(np.pi * j / (N - 1))) / 2) for j in range(N)] if len(sys.argv) < 4 else [int(x) for x in sys.argv[3].split(',')]
with ThreadPoolExecutor(4) as ex: list(ex.map(job, enumerate(pick)))
print(len(pick), 'frames')
