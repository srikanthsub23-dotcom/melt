"""Regrades the licensed photos: swaps the flat studio ground for a brand colour
(keeping its shadows) and cuts out the scoop used by the sundae builder.

python tools/photos.py SOURCE_DIR OUT_DIR      (needs numpy, pillow, scipy)
Source files are listed in CREDITS.md. Nothing is ever enlarged.
"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
SRC, OUT = sys.argv[1], sys.argv[2]
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float) / 255
load = lambda n: np.asarray(Image.open(f'{SRC}/{n}.jpg').convert('RGB'), float) / 255
def save(a, n):
    Image.fromarray((a.clip(0, 1) * 255 + .5).astype('uint8')).save(f'{OUT}/{n}.png'); print(n, a.shape)

def ground(a):
    """smooth estimate of the empty studio ground, fitted on the border"""
    h, w, _ = a.shape; y, x = np.mgrid[0:h:16, 0:w:16]; s = a[::16, ::16]
    m = np.zeros(y.shape, bool); b = 10; m[:h//16//4] = 1; m[:, :b] = 1; m[: h//16//2, -b:] = 1
    X = lambda y, x: np.stack([np.ones_like(x), x, y, x*x, y*y, x*y], -1)
    fy, fx = y / h, x / w
    for _ in range(4):
        c = np.linalg.lstsq(X(fy, fx)[m], s[m], rcond=None)[0]
        m = np.abs(X(fy, fx) @ c - s).max(-1) < .07
    Y, Xx = np.mgrid[0:h, 0:w]
    return (X(Y / h, Xx / w) @ c).clip(.02, 1)

def key(a, g, lo, hi):
    """0 on the ground, 1 on the subject. Works on colour, so ground shadows stay ground."""
    n = lambda v: v / v.sum(-1, keepdims=True)
    d = np.abs(n(a) - n(g)).sum(-1)
    return ((nd.gaussian_filter(d, 1.2) - lo) / (hi - lo)).clip(0, 1)

def solid(k, thr=.5, small=20000, close=4, trim=0):
    """keep the big connected subject, fill holes, feather back to the soft key at the rim"""
    b = nd.binary_closing(k > thr, iterations=close); b = nd.binary_fill_holes(b)
    l, n = nd.label(b); sz = nd.sum(b, l, range(1, n + 1)); b = np.isin(l, 1 + np.flatnonzero(sz > small))
    if trim: return nd.gaussian_filter(nd.binary_erosion(b, iterations=trim).astype(float), 1.6)
    inner = nd.binary_erosion(b, iterations=5)
    outer = nd.binary_dilation(b, iterations=3)
    return np.where(inner, 1, np.where(outer, k, 0))

def recolour(a, k, g, target, flat=False):
    """replace ground colour, carry its light and shadow across, clean spill from the edge"""
    shade = (a.mean(-1) / g.mean(-1))[..., None]
    shade = nd.gaussian_filter(shade, (2, 2, 0)).clip(.3, 1.12)
    shade = np.where(shade > .93, 1, shade / .93)   # flat ground is exactly the brand colour, so a photo can sit flush on the page
    shade = nd.gaussian_filter(shade, (3, 3, 0))
    if flat: shade = np.ones_like(shade)      # drop a stray cast shadow
    new = np.where(shade < 1, target * shade ** .9, target)
    k = k[..., None]
    fg = ((a - (1 - k) * g) / np.maximum(k, .25)).clip(0, 1)
    fg = np.where(k > .98, a, fg)
    return fg * k + new * (1 - k)

# rough outlines, on a 1000 x 1500 copy, for the two subjects close in colour to their ground
OUTLINE = {
    'pot': [(232,650),(236,615),(257,588),(288,569),(322,556),(352,541),(400,519),(440,512),(480,514),(520,530),(545,535),(600,533),(660,540),(720,560),
            (765,590),(788,625),(792,650),(788,682),(776,705),(768,722),(765,760),(756,840),(746,900),(735,940),(715,975),(670,1010),(620,1032),(560,1045),
            (510,1049),(450,1045),(400,1035),(350,1015),(320,990),(305,960),(290,910),(278,850),(268,790),(262,750),(245,720),(236,690)],
    'cone': [(335,590),(333,570),(340,540),(352,510),(368,490),(400,485),(440,472),(480,469),(490,480),(502,485),(512,500),(525,520),(535,535),(550,540),
             (557,560),(555,585),(566,586),(563,605),(558,620),(556,650),(545,720),(532,790),(545,795),(570,820),(600,830),(640,850),(690,870),(725,885),
             (745,905),(765,950),(785,995),(805,1020),(850,1045),(910,1060),(960,1072),(1010,1080),(1010,1290),(950,1274),(900,1257),(850,1243),(800,1230),
             (750,1223),(680,1216),(620,1205),(560,1175),(510,1145),(480,1115),(450,1095),(420,1080),(395,1065),(388,1040),(395,1010),(380,990),(368,965),
             (375,940),(395,930),(380,930),(358,915),(352,890),(365,870),(395,862),(390,850),(360,840),(340,820),(334,800),(350,793),(382,792),(375,740),
             (355,680),(342,640),(332,610)],
}

def guided(a, name, band):
    """grab-cut inside a narrow band around the rough outline"""
    import cv2
    small = cv2.resize((a * 255).astype('uint8'), (1000, 1500), interpolation=cv2.INTER_AREA)
    m = Image.new('L', (1000, 1500)); ImageDraw.Draw(m).polygon(OUTLINE[name], fill=1); m = np.asarray(m).astype(bool)
    inn, out = nd.binary_erosion(m, iterations=band), nd.binary_dilation(m, iterations=band)
    far = nd.binary_dilation(m, iterations=60)
    gc = np.where(inn, 1, np.where(out, np.where(m, 3, 2), 0)).astype('uint8')
    y0, y1 = np.nonzero(far.any(1))[0][[0, -1]]
    sub = gc[y0:y1].copy(); cv2.grabCut(cv2.cvtColor(small[y0:y1], cv2.COLOR_RGB2BGR), sub, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    r = np.zeros(m.shape, 'uint8'); r[y0:y1] = np.isin(sub, (1, 3))
    r = nd.binary_fill_holes(nd.binary_opening(r, iterations=1)).astype('float32')
    l, c = nd.label(r > .5); r = (l == 1 + np.argmax(nd.sum(r, l, range(1, c + 1)))).astype('float32')      # drop stray flecks
    r = cv2.resize(cv2.GaussianBlur(r, (0, 0), 3.2), (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC)      # skin and stoneware have smooth outlines
    f = a.shape[1] / 1000
    return ((r - .5) * 6.5 / 1.0 * 2.2 / f + .38).clip(0, 1)

def photo(src, name, colour, lo=.03, hi=.1, maxw=2400, outline=None, band=5, lift=1., crop=None, close=4, trim=0, flat=False, rim=0, finish=None, patch=None, heal=()):
    im = Image.open(f'{SRC}/{src}.jpg').convert('RGB')
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    a = np.asarray(im, 'float32') / 255
    g = ground(a).astype('float32'); k = guided(a, outline, band) if outline else solid(key(a, g, lo, hi), close=close, trim=trim)
    if patch:    # hand-traced where shaded ice cream is the same blue as the ground
        m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(patch, fill=255); k = np.maximum(k, nd.gaussian_filter(np.asarray(m, float) / 255, 1.8))
    if crop: a, k, g = (v[crop[1]:crop[3], crop[0]:crop[2]].astype('float32') for v in (a, k, g))
    r = recolour(a, k, g, hexc(colour), flat)
    spill = np.maximum(0, np.minimum(r[..., 1], r[..., 2]) - r[..., 0]) * k      # blue bounce on skin and wafer
    if src == '9227762': r = r + spill[..., None] * np.array([.8, -.12, -.35])
    r = r * (1 - k[..., None]) + r.clip(0, 1) ** lift * k[..., None]
    if rim:      # blue studio light wraps round the edge: keep its brightness, take its colour from further in
        core = nd.binary_erosion(k > .9, iterations=rim); ix = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
        d = nd.distance_transform_edt(k > .5); w = np.clip(1.25 - d / rim, 0, 1)[..., None] * (k[..., None] > 0)
        sm = nd.gaussian_filter(r * core[..., None], (6, 6, 0)) / np.maximum(nd.gaussian_filter(core.astype(float), 6), 1e-3)[..., None]
        ref = sm[ix[0], ix[1]]; fg = ref * (r.mean(-1, keepdims=True) / np.maximum(ref.mean(-1, keepdims=True), .05)).clip(.75, 1.15)
        fg = np.where(k[..., None] > .02, fg, r); r = r * (1 - w) + (fg * k[..., None] + hexc(colour) * (1 - k[..., None])) * w
    if finish is not None: r = r * (1 - k[..., None]) + finish(r).clip(0, 1) * k[..., None]
    for x, y, q in heal:      # slivers of pale studio ground caught between cone and hand
        import cv2
        b = (r[y-q:y+q, x-q:x+q].clip(0, 1) * 255).astype('uint8'); m = (b.min(-1) > np.median(b.min(-1)) + 45).astype('uint8')
        r[y-q:y+q, x-q:x+q] = cv2.inpaint(b, cv2.dilate(m, np.ones((9, 9), 'uint8')), 7, cv2.INPAINT_TELEA) / 255
    save(r, name)

def ramp(L, stops):
    """photo luminance -> flavour colour, so crumb and shine survive the tint"""
    xs = [s[0] for s in stops]; cs = np.array([hexc(s[1]) for s in stops])
    return np.stack([np.interp(L, xs, cs[:, i]) for i in range(3)], -1)

FLAVOURS = {   # shadow, mid, light, shine
    'strawberry': ('#c4476b', '#f08ba6', '#fcb9c8', '#fff0f1'),
    'pistachio':  ('#7f9447', '#b3c877', '#d3e2a4', '#f8fbe9'),
    'clotted':    ('#d9c39c', '#efe2c6', '#fbf5e6', '#fffefa'),
    'chocolate':  ('#2f160e', '#5f3524', '#875340', '#d9b7a4'),
    'blackcurrant': ('#471b48', '#884283', '#ba7cb2', '#f5e0ef'),
    'custard':    ('#d99a1f', '#f7c948', '#ffe08a', '#fff8dc'),
}

def scoop():
    a = load('9227956')[2450:3350, 2250:3450]
    g = np.ones_like(a) * a[20:80, 20:80].reshape(-1, 3).mean(0)
    k = solid(key(a, g, .03, .12))
    # lower edge follows the natural melted lip of the upper scoop
    P = [(0, 0), (800, 0), (800, 380), (655, 455), (640, 520), (612, 536), (575, 520), (548, 541), (522, 525), (508, 492), (470, 499),
         (430, 519), (385, 534), (345, 541), (300, 536), (262, 532), (250, 560), (238, 578), (218, 566), (205, 545), (185, 515), (165, 482), (140, 440), (0, 440)]
    m = Image.new('L', (2400, 1800)); ImageDraw.Draw(m).polygon([(x * 3, y * 3) for x, y in P], fill=255)
    m = np.asarray(m.resize((1200, 900), Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)), float) / 255
    k = k * ((m - .42) / .16).clip(0, 1)
    L = a.mean(-1)
    # pull a little more shape out of a very white subject
    lo, hi = np.percentile(L[k > .9], (1, 99.7)); L = (.16 + .74 * (L - lo) / (hi - lo)).clip(0, 1)
    # rim pixels carry the old ground: borrow light from just inside
    core = nd.binary_erosion(k > .98, iterations=5); ix = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); L = np.where(core, L, L[ix[0], ix[1]])
    big = nd.gaussian_filter(L, 22); L = (L + (L - big) * .5).clip(0, 1)
    y, x = np.mgrid[0:900, 0:1200]
    L = L * (1 - .3 * ((y - 520) / 330).clip(0, 1) ** 1.5) * (1 - .1 * ((x - 640) / 420).clip(0, 1) ** 2)
    ys, xs = np.nonzero(k > .5); x0, x1, y0, y1 = xs.min() - 8, xs.max() + 8, ys.min() - 8, ys.max() + 8
    rng = np.random.default_rng(5)
    for n, c in FLAVOURS.items():
        r = ramp(L, list(zip((0, .5, .82, 1), c)))
        if n in ('pistachio', 'strawberry'):   # nut, fruit pip
            fl = np.zeros(L.shape); cnt, s = {'pistachio': (150, 2.6), 'strawberry': (70, 1.8)}[n]
            for _ in range(cnt):
                cy, cx = rng.integers(60, 760), rng.integers(140, 1040); q = s * rng.uniform(.6, 1.3)
                yy, xx = np.mgrid[-12:13, -12:13]; t = rng.uniform(0, 3.14)
                u, v = xx * np.cos(t) + yy * np.sin(t), -xx * np.sin(t) + yy * np.cos(t)
                fl[cy-12:cy+13, cx-12:cx+13] = np.maximum(fl[cy-12:cy+13, cx-12:cx+13], np.exp(-((u / (1.9 * q)) ** 2 + (v / q) ** 2)))
            col = hexc({'pistachio': '#6f7f2c', 'strawberry': '#b8264d'}[n])
            f = (fl * (.45 + .55 * L) * .8)[..., None]; r = r * (1 - f) + col * f
        out = np.dstack([r, k])[y0:y1, x0:x1]
        im = Image.fromarray((out.clip(0, 1) * 255 + .5).astype('uint8'), 'RGBA'); im.save(f'{OUT}/scoop-{n}.png')
    print('scoop box', x0, y0, x1, y1, im.size)

def coupe():
    """splits the glass at its front rim: far side goes behind the scoops, near side in front"""
    im = Image.open(f'{SRC}/base-coupe-back.png').convert('RGBA'); a = np.asarray(im).copy(); h, w = a.shape[:2]
    u = w / 4.4; y, x = np.mgrid[0:h, 0:w]; x = (x - w / 2) / u; v = (h / 2 - y) / u
    arc = (.14 - .55) * .974 - .373 * np.sqrt(np.clip(1 - (x / 1.67) ** 2, 0, 1)) + .035
    m = ((arc - v) * u / 2 + .5).clip(0, 1)
    for n, k in (('back', 1 - m), ('front', m)):
        b = a.copy(); b[..., 3] = b[..., 3] * k; Image.fromarray(b).save(f'{OUT}/base-coupe-{n}.png')

UNDERSIDE = [(1700 + x / 1.5, 3400 + y / 1.5) for x, y in [(138,0),(142,40),(165,80),(210,118),(300,130),(440,136),(470,165),(500,188),(515,200),(530,230),(560,250),(585,285),(610,320),(640,340),(670,344),(705,332),(740,300),(765,262),(800,262),(900,280),(900,0)]]
step = lambda v, lo, hi: np.clip((v - lo) / (hi - lo), 0, 1)
def warm(r):
    """the ripple cone was lit cooler than the rest: neutral cream, golden wafer, a ripple you can see"""
    y = r.mean(-1, keepdims=True); R, G, B = r[..., 0], r[..., 1], r[..., 2]
    row = np.arange(r.shape[0])[:, None] / r.shape[0]
    fruit = nd.gaussian_filter(step((R + B) / 2 - G, .012, .05) * step(.16 - (R - B), 0, .04) * step(.44 - row, 0, .03), 10)[..., None]
    wafer = nd.gaussian_filter(step(R - B, .07, .14), 3)[..., None]
    cream = y + (r - y) * .3; cream = cream * np.array([1.03, 1.0, .965])
    gold = r.copy(); gold[..., 0] = np.maximum(R, G * 1.09)
    out = (cream * (1 - wafer) + gold * np.array([1.03, 1, .96]) * wafer)
    out = out * (1 - fruit) + (y + (r - y) * 1.5).clip(0, 1) ** 1.3 * np.array([.98, .76, .86]) * fruit
    return 1 - (1 - out.clip(0, 1)) ** 1.2
CHOC = [(280,600),(300,560),(360,525),(440,500),(500,500),(585,540),(650,600),(730,660),(735,715),(660,735),(590,755),(556,825),(505,850),(500,915),(437,915),(430,855),(372,835),(368,868),(328,865),(318,800),(288,740)]
def dark_chocolate(r):
    """take the ice cream to dark chocolate and the pot back to plain white stoneware"""
    import cv2
    h, w, _ = r.shape; m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([(x * w / 1000, y * w / 1000) for x, y in CHOC], fill=255)
    y = r.mean(-1, keepdims=True); sat = (r.max(-1) - r.min(-1)) / np.maximum(r.max(-1), .05)
    k = (np.asarray(m) > 0) & (r.mean(-1) < .56) & (sat > .16)
    k = nd.zoom(cv2.morphologyEx(cv2.resize(k.astype('uint8'), (w // 2, h // 2)), cv2.MORPH_CLOSE, np.ones((41, 41), 'uint8')).astype('float32'), 2, order=1)[:h, :w]
    choc = nd.gaussian_filter(k, 2.5)[..., None]
    glaze = cv2.bilateralFilter(y[..., 0].astype('float32'), 0, .07, 9)[..., None]                # blotches out, ribs stay
    white = 1 - (1 - glaze * np.array([1.05, 1.035, 1.01])).clip(0, 1) ** 1.55
    brown = nd.gaussian_filter(r, (1.6, 1.6, 0)); by = brown.mean(-1, keepdims=True); brown = by + (brown - by) * .82
    return brown ** 1.38 * np.array([.82, .75, .72]) * choc + white * (1 - choc)

def true_pot(path):
    """The cut-out leaves a wobbly rim. A pot is a simple shape, so redraw its outline from a fitted ellipse and
    smooth sides, then give the run of chocolate some roundness and a shadow on the stoneware."""
    im = Image.open(path).convert('RGB'); a = np.asarray(im, 'float32') / 255; f = 2300 / 1500
    P = lambda q: [(50 + x * f, 1100 + y * f) for x, y in q]
    zone = Image.new('L', im.size); ImageDraw.Draw(zone).polygon(P([(395, 60), (820, 60), (1130, 300), (1110, 410), (880, 470), (830, 590), (760, 720), (640, 720), (640, 590), (550, 640), (480, 640), (440, 540), (395, 420)]), fill=1)
    choc = (np.asarray(zone) > 0) & (a[..., 0] > a[..., 1] * 1.12) & (a.mean(-1) < .62)
    choc = nd.binary_fill_holes(nd.binary_closing(choc, iterations=6)); choc = nd.binary_opening(choc, nd.generate_binary_structure(2, 1), iterations=7)
    l, c = nd.label(choc); choc = l == 1 + np.argmax(nd.sum(choc, l, range(1, c + 1)))
    ck = nd.gaussian_filter(choc.astype('float32'), 1.4)
    from scipy.interpolate import make_interp_spline
    def curve(q, n=80):
        q = np.array(q, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; return [tuple(v) for v in make_interp_spline(t, q, k=min(3, len(q) - 1))(np.linspace(0, t[-1], n))]
    th = np.linspace(np.pi, 2 * np.pi, 160); rim = [(767 + 438 * np.cos(t), 292 + 179 * np.sin(t)) for t in th]
    right = curve([(1205, 292), (1200, 350), (1186, 410), (1174, 452)], 40) + curve([(1172, 470), (1162, 600), (1136, 740)], 40)
    bottom = curve([(1136, 740), (1100, 800), (1030, 851), (900, 900), (760, 918), (620, 904), (520, 863), (455, 805), (432, 740)], 160)
    left = curve([(432, 740), (408, 600), (393, 515)], 40) + curve([(382, 497), (352, 425), (337, 355), (329, 292)], 40)
    sh = Image.new('L', (im.width * 2, im.height * 2)); ImageDraw.Draw(sh).polygon([(2 * x, 2 * y) for x, y in P(rim + right + bottom + left)], fill=255)
    pot = nd.gaussian_filter(np.asarray(sh.resize(im.size, Image.LANCZOS), 'float32') / 255, .9)
    old = nd.binary_opening((a[..., 1] - (a[..., 0] + a[..., 2]) / 2 < .06) & (a.mean(-1) > .5) | choc, iterations=2); old = nd.binary_fill_holes(old)
    def spread(ok, blur):      # carry good pixels outwards over the ones being replaced
        ix = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); return nd.gaussian_filter(a[ix[0], ix[1]], (blur, blur, 0))
    hair = np.zeros(old.shape, bool); (hx, hy), (kx, ky) = P([(396, 280), (428, 330)]); hair[int(hy):int(ky), int(hx):int(kx)] = 1
    inside = ~nd.binary_dilation(hair, iterations=4) & nd.binary_erosion(old, iterations=7) & ~nd.binary_dilation(choc, iterations=7); stone = spread(inside, 3)
    outside = ~nd.binary_dilation(old | (pot > .02), iterations=7); ground_ = spread(outside, 5)
    keep = nd.gaussian_filter(nd.binary_erosion(old, iterations=10).astype('float32'), 2)[..., None]
    stray = nd.gaussian_filter(nd.binary_dilation(((a.mean(-1) < .72) & (a[..., 0] > a[..., 2] * 1.05) | hair) & ~nd.binary_dilation(choc, iterations=3), iterations=5).astype('float32'), 1.5)[..., None]; keep = keep * (1 - stray)
    body = a * keep + stone * (1 - keep)
    away = nd.gaussian_filter(nd.binary_dilation(old | (pot > .02), iterations=7).astype('float32'), 2)[..., None]; back = a * (1 - away) + ground_ * away
    # the pour: soft shadow to the lower right, then a rounded edge on the parts that hang over the side
    y0 = int(1100 + 470 * f); sc = nd.shift(nd.gaussian_filter(choc.astype('float32'), 11), (12, 14), order=1); ramp = np.clip((np.arange(im.height) - (1100 + 400 * f)) / 120, 0, 1)[:, None]
    body = body * (1 - .3 * sc * ramp)[..., None]
    d = nd.distance_transform_edt(choc); hang = np.clip((np.arange(im.height) - y0) / 90, 0, 1)[:, None]
    gy, gx = np.gradient(nd.gaussian_filter(np.minimum(d, 34), 7)); lit = nd.gaussian_filter((gx * .75 + gy * .5), 3)
    cix = nd.distance_transform_edt(~nd.binary_erosion(choc, iterations=5), return_distances=False, return_indices=True); solid_ = nd.gaussian_filter(a[cix[0], cix[1]], (1, 1, 0))
    ke = nd.gaussian_filter(nd.binary_erosion(choc, iterations=5).astype('float32'), 1.5)[..., None]; ch = a * ke + solid_ * (1 - ke)
    ch = ch * (1 + .42 * (lit * hang).clip(-1, 1))[..., None]
    spec = np.exp(-((lit - .62) / .13) ** 2) * hang * nd.gaussian_filter((d > 9).astype('float32'), 3); ch = ch + (spec * .16)[..., None] * np.array([1, .93, .88])
    out = back * (1 - pot[..., None]) + body * pot[..., None]; out = out * (1 - ck[..., None]) + ch * ck[..., None]
    Image.fromarray((out.clip(0, 1) * 255 + .5).astype('uint8')).save(path, quality=93, subsampling=0)

def clotted(path):
    """clotted cream is a warm white: the same cream as the builder's scoop"""
    im = Image.open(path).convert('RGB'); a = np.asarray(im, 'float32') / 255; sat = (a.max(-1) - a.min(-1)) / np.maximum(a.max(-1), .05)
    row = np.arange(a.shape[0])[:, None] / a.shape[0]
    k = nd.gaussian_filter(step(.2 - sat, 0, .06) * step(a.mean(-1), .4, .5) * step(.515 - row, 0, .01), 3)[..., None]; y = a.mean(-1, keepdims=True)
    tint = np.array([1.06, 1.0, .885]) + (np.array([1.01, 1, .965]) - np.array([1.06, 1.0, .885])) * step(y, .72, 1)
    a = a * (1 - k) + (y * tint).clip(0, 1) * k
    # fingertips picked up a grey fringe from the old ground: take their edge colour from further in
    pink = hexc('#ff9ebb').astype('float32'); sub = np.abs(a - pink).max(-1) > .07; sub = nd.binary_opening(sub, iterations=2); d = nd.distance_transform_edt(sub)
    col = np.arange(a.shape[1])[None, :] / a.shape[1]; band = np.where((col > .6) & (row > .74), 30, 13)
    ix = nd.distance_transform_edt(~(d >= band), return_distances=False, return_indices=True); ref = nd.gaussian_filter(a[ix[0], ix[1]], (4, 4, 0))
    al = nd.gaussian_filter(nd.binary_erosion(sub, iterations=2).astype('float32'), 1.2)[..., None]; w = nd.gaussian_filter(((d < band) & (d > -1) & nd.binary_dilation(sub, iterations=5)).astype('float32'), 2)[..., None] * (row > .55)[..., None]
    a = a * (1 - w) + (ref * al + pink * (1 - al)) * w
    Image.fromarray((a.clip(0, 1) * 255 + .5).astype('uint8')).save(path, quality=93, subsampling=0)

JOBS = {
    'coupe': coupe,
    'scoop': scoop,
    'menu-ripple': lambda: photo('9227762', 'menu-ripple', '#ffe27a', maxw=5264, crop=(900, 2150, 4100, 5150), close=6, trim=5, rim=26, finish=warm, patch=UNDERSIDE),
    'menu-cone': lambda: photo('9227956', 'menu-cone', '#ff9ebb', maxw=5492, close=8, crop=(1960, 2330, 3760, 4730)) or clotted(f'{OUT}/menu-cone.png'),
    'menu-pot': lambda: photo('9227710', 'menu-pot', '#bfe3a1', outline='pot', band=4, lift=.86, finish=dark_chocolate) or true_pot(f'{OUT}/menu-pot.png'),
    'story': lambda: photo('9227705', 'story', '#cdb8ff', maxw=3200, outline='cone', band=9, flat=True, heal=[(1647, 2893, 45)]),
}
if __name__ == '__main__':
    for n, j in JOBS.items():
        if len(sys.argv) < 4 or n in sys.argv[3:]: j()
