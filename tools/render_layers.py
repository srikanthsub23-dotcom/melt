"""Renders the sundae parts no free photo provides: bowls, sauces, toppings.

pip install bpy   (Python 3.13)
python tools/render_layers.py OUT_DIR [name ...]

Every part shares one orthographic camera and one light rig, so layers line up
and match the scoop photograph. One unit is one scoop radius.
"""
import os, sys, math, random
import bpy
from mathutils import Vector, noise

OUT = sys.argv[1]
ONLY = sys.argv[2:]
ELEV = math.radians(13)
FRAME_W, FRAME_H = 4.4, 5.8      # units seen by the camera for bowls
PX = int(os.environ.get('PX', 260))   # pixels per unit; PX=80 SAMPLES=16 gives a quick preview


def reset(w, h, cz):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = int(os.environ.get('SAMPLES', 64))
    s.cycles.use_denoising = True
    s.cycles.transparent_max_bounces = 16
    s.render.film_transparent = True
    s.cycles.film_transparent_glass = True
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.resolution_x, s.render.resolution_y = int(w * PX), int(h * PX)
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(w, h)
    o = bpy.data.objects.new('c', cam)
    s.collection.objects.link(o)
    d = 20
    o.location = (0, -d * math.cos(ELEV), cz + d * math.sin(ELEV))
    o.rotation_euler = (math.pi / 2 - ELEV, 0, 0)
    s.camera = o
    world = bpy.data.worlds.new('w')
    s.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs[0].default_value = (1, .98, .96, 1)
    bg.inputs[1].default_value = .55
    # key: large soft window, upper left, in front. fill: low right.
    for loc, size, power in (((-4.5, -6, 7), 3.5, 620), ((5, -5, 2), 5, 110), ((1, 5, 6), 3, 200)):
        l = bpy.data.lights.new('l', 'AREA')
        l.energy, l.size = power, size
        lo = bpy.data.objects.new('l', l)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        s.collection.objects.link(lo)
    return s


def srgb(h):
    h = h.lstrip('#')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (1,)


def mat(name, color, rough=.4, sss=0, sss_col=None, coat=0, trans=0, ior=1.45, attr=None, bump=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['IOR'].default_value = ior
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = sss_col or (1, .5, .35)
    b.inputs['Subsurface Scale'].default_value = .12
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .08
    b.inputs['Transmission Weight'].default_value = trans
    if attr:
        a = nt.nodes.new('ShaderNodeVertexColor')
        a.layer_name = attr
        nt.links.new(a.outputs[0], b.inputs['Base Color'])
    if bump:
        scale, strength = bump
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 6
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = strength
        bp.inputs['Distance'].default_value = .03
        nt.links.new(n.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m


def add(name, verts, faces, m, colors=None, smooth=True, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if colors:
        ca = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT')
        ca.data.foreach_set('color', [c for col in colors for c in col])
    me.materials.append(m)
    me.update()
    o = bpy.data.objects.new(name, me)
    o.location = loc
    bpy.context.scene.collection.objects.link(o)
    return o


def grid(fn, nu, nv, wrap=True):
    """fn(u in 0..1, v in 0..1) -> (x,y,z)"""
    vs = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + (0 if wrap else 1))]
    w = nu + (0 if wrap else 1)
    fs = []
    for j in range(nv):
        for i in range(nu):
            a, b = j * w + i, j * w + (i + 1) % w if wrap else j * w + i + 1
            fs.append((a, b, b + w, a + w))
    return vs, fs


def catmull(pts, n=16):
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for k in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[k - 1:k + 3]
        for i in range(n):
            t = i / n
            out.append(tuple(.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
                                   + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3) for a in (0, 1)))
    return out + [pts[-1]]


def lathe(profile, nu, mod=None, front=False):
    nv = len(profile) - 1

    def fn(u, v):
        r, z = profile[round(v * nv)]
        ang = (math.pi + math.pi * u) if front else 2 * math.pi * u
        if mod:
            r, z = mod(r, z, ang, round(v * nv))
        return (r * math.cos(ang), r * math.sin(ang), z)
    return grid(fn, nu, nv, wrap=not front)


def render(name):
    bpy.context.scene.render.filepath = f'{OUT}/{name}.png'
    bpy.ops.render.render(write_still=True)
    print('rendered', name, flush=True)


# ---------- bowls: scoops rest at z = 0 ----------
def bowl_scene():
    reset(FRAME_W, FRAME_H, .55)


def coupe(front):
    bowl_scene()
    outer = catmull([(.02, -2.22), (.72, -2.2), (.78, -2.15), (.4, -2.07), (.13, -1.95), (.1, -1.7), (.14, -1.52), (.55, -1.36),
                     (1.05, -1.05), (1.4, -.6), (1.6, -.08), (1.68, .12)], 14)
    inner = catmull([(1.65, .15), (1.61, .1), (1.52, -.1), (1.32, -.58), (.98, -.98), (.5, -1.24), (.02, -1.3)], 14)

    def flute(r, z, a, k):
        amt = max(0, min(1, (z + 1.4) / .5)) * max(0, min(1, (.02 - z) / .3))
        return r * (1 + (.018 * amt * math.cos(a * 22) if k < len(outer) else 0)), z
    v, f = lathe(outer + inner, 264, flute)
    add('coupe', v, f, mat('glass', '#ffffff', .02, trans=1, ior=1.3))
    fill = catmull([(.02, -1.27), (.48, -1.21), (.95, -.96), (1.25, -.62), (1.2, -.58), (.02, -.56)], 10)
    v, f = lathe(fill, 160, lambda r, z, a, k: (r, z + (.03 * math.sin(a * 7) if k > 42 else 0)))
    add('fill', v, f, mat('fill', '#c4164a', .15, sss=.3, coat=.5))


def tub(front):
    bowl_scene()
    prof = catmull([(1.0, -1.72), (1.12, -1.74), (1.2, -1.66), (1.3, -1.0), (1.4, -.3), (1.46, -.2), (1.56, -.14), (1.58, .02), (1.52, .1),
                    (1.42, .08), (1.36, -.1), (1.28, -.6), (1.15, -1.3), (.9, -1.5), (.02, -1.52)], 12)

    def ribs(r, z, a, k):
        if k < 60 and -1.62 < z < -.3:
            e = min(1, (z + 1.62) / .08, (-.3 - z) / .08)
            r -= .05 * e * abs(math.cos(a * 15)) ** 6
        return r, z
    v, f = lathe(prof, 720, ribs, front)
    add('tub', v, f, mat('ceramic', '#fff6ee', .22, sss=.15, coat=.6))


def wafer(front):
    bowl_scene()
    H0, H1, N = -1.75, .25, 170
    out = [(1.0 + .62 * ((i / N) ** .8), H0 + (H1 - H0) * i / N) for i in range(N + 1)]
    inn = [(r - .1, z) for r, z in reversed(out)] + [(.02, H0 + .12)]
    gold, pale, brown = srgb('#e0a257'), srgb('#f3cb8b'), srgb('#a9642a')
    cols = []

    def ridge(a, t):
        # diagonal waffle lattice
        k = 0
        for sgn in (1, -1):
            x = (a / (2 * math.pi) * 26 + sgn * t * 5.2) % 1
            k = max(k, math.exp(-((x - .5) / .13) ** 2))
        return k

    def mod(r, z, a, k):
        t = (z - H0) / (H1 - H0)
        n = noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, t * 2)))
        wave = .1 * t ** 2 * (math.sin(a * 5 + .7) + .6 * math.sin(a * 8 + 2))
        jag = .035 * max(0, t - .9) * 10 * noise.noise(Vector((math.cos(a) * 14, math.sin(a) * 14, 3)))
        if k <= N:
            h = ridge(a, t)
            if t > .955 or t < .03:
                h = .7
            r += .055 * h
        else:
            h = .4
        c = min(1, max(0, .25 + .75 * h + n * .35))
        edge = max(0, (t - .86) / .14) * .75 + .25 * max(0, n)
        base = [gold[i] * (1 - c) + pale[i] * c for i in range(3)]
        cols.append(tuple(base[i] * (1 - edge) + brown[i] * edge for i in range(3)) + (1,))
        return r + wave * .6 + .02 * n, z + wave + jag
    v, f = lathe(out + inn, 900, mod, front)
    add('wafer', v, f, mat('wafer', '#e0a257', .62, sss=.12, attr='col', bump=(38, .35)), cols)


# ---------- parts that sit on a scoop of radius 1 at the origin ----------
def scoop_scene():
    reset(3.2, 4.2, .65)
    v, f = grid(lambda u, t: (math.sin(math.pi * t) * math.cos(2 * math.pi * u) * .985, math.sin(math.pi * t) * math.sin(2 * math.pi * u) * .985,
                              math.cos(math.pi * t) * .985), 96, 48)
    o = add('hold', v, f, mat('hold', '#ffffff'))
    o.is_holdout = True


def sauce(color, rough, seed, sss=0., trans=0.):
    scoop_scene()
    rnd = random.Random(seed)
    drips = []
    a = rnd.random()
    while a < 2 * math.pi + .2:
        drips.append((a, rnd.choice((.08, .18, .3, .5, .8)) * rnd.uniform(.8, 1.1), rnd.uniform(.085, .15)))
        a += rnd.uniform(.3, .8)

    def reach(ang):
        base = 1.12 + .13 * math.sin(ang * 2 + seed) + .08 * math.sin(ang * 5 + 1.3 * seed)
        d = 0
        for c, l, w in drips:
            x = (ang - c + math.pi) % (2 * math.pi) - math.pi
            d = max(d, l * math.exp(-(x / w) ** 4 * .7))
            d = max(d, .45 * l * math.exp(-(x / (w * 2.8)) ** 2))
        return base + d

    def fn(u, v):
        ang = 2 * math.pi * u
        R = reach(ang)
        th = R * v
        # thickness: thin film, a fat bead at the lip, rounded to nothing at the end
        s = (1 - v) * R
        lip = math.sqrt(max(0, 1 - (1 - min(1, s / .1)) ** 2))
        bead = .055 * math.exp(-((s - .1) / .09) ** 2)
        d = Vector((math.sin(th) * math.cos(ang), math.sin(th) * math.sin(ang), math.cos(th)))
        n = .03 * noise.noise(d * 2.3 + Vector((seed, 0, 0)))
        r = .985 + lip * (.022 + bead * .8 + n) * (1.0)
        return tuple(d * r)
    v, f = grid(fn, 720, 150)
    add('sauce', v, f, mat('sauce', color, rough, sss=sss, coat=.8, trans=trans))


def on_sphere(rnd, tmax):
    t = math.acos(1 - rnd.random() * (1 - math.cos(tmax)))
    a = rnd.random() * 2 * math.pi
    return Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)))


def scatter(rnd, n, tmax, mind):
    pts = []
    tries = 0
    while len(pts) < n and tries < n * 60:
        tries += 1
        p = on_sphere(rnd, tmax)
        if all((p - q).length > mind for q in pts):
            pts.append(p)
    return pts


def place(o, p, rnd, lift):
    q = p.to_track_quat('Z', 'Y')
    o.rotation_mode = 'QUATERNION'
    from mathutils import Quaternion
    o.rotation_quaternion = q @ Quaternion((0, 0, 1), rnd.random() * 6.28) @ Quaternion((1, 0, 0), rnd.uniform(-.35, .35))
    o.location = p * lift


def sprinkles():
    scoop_scene()
    rnd = random.Random(4)
    ms = [mat('s%d' % i, c, .28, sss=.2, coat=.4) for i, c in enumerate(('#ff6f9c', '#ffd23f', '#8fce6a', '#a98bff', '#fffdfb', '#ff8a5c'))]

    def cap(u, v):
        L, r = .085, .024
        t = v * math.pi
        x = -math.cos(t) * r + (L if v > .5 else -L)
        rr = math.sin(t) * r
        return (x, rr * math.cos(2 * math.pi * u), rr * math.sin(2 * math.pi * u))
    v, f = grid(cap, 14, 15)
    for p in scatter(rnd, 190, 1.28, .1):
        place(add('s', v, f, rnd.choice(ms)), p, rnd, 1.05)


def chunk(rnd, sx, sy, sz, sub=3, rough=.35, depth=(.45, .8), cuts=7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1)
    o = bpy.context.object
    off = Vector((rnd.random() * 50, rnd.random() * 50, 0))
    # clip by random planes for a broken, faceted look
    planes = [(Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(), rnd.uniform(*depth)) for _ in range(cuts)]
    for vt in o.data.vertices:
        c = vt.co.copy()
        for n, d in planes:
            e = c.dot(n) - d
            if e > 0:
                c -= n * e
        c *= 1 + rough * .3 * noise.noise(c * 3 + off)
        vt.co = Vector((c.x * sx, c.y * sy, c.z * sz))
    return o


def pistachio():
    scoop_scene()
    rnd = random.Random(9)
    ms = [mat('p%d' % i, c, .55, sss=.15, bump=(20, .3)) for i, c in enumerate(('#9dba4e', '#b9cc66', '#83a03c', '#c9d383', '#8a5a4a'))]
    for p in scatter(rnd, 150, 1.22, .1):
        s = rnd.uniform(.04, .1)
        o = chunk(rnd, s * rnd.uniform(1, 1.7), s, s * .75, 2)
        o.data.materials.append(rnd.choice(ms))
        place(o, p, rnd, 1.03)


def honeycomb():
    scoop_scene()
    rnd = random.Random(21)
    m = mat('h', '#e8982a', .32, sss=.45, sss_col=(1, .5, .1), coat=.3)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    vor = nt.nodes.new('ShaderNodeTexVoronoi')
    vor.inputs['Scale'].default_value = 26
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['Object'], vor.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = .9
    bp.inputs['Distance'].default_value = .02
    nt.links.new(vor.outputs['Distance'], bp.inputs['Height'])
    nt.links.new(bp.outputs[0], b.inputs['Normal'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = srgb('#b9661a')
    ramp.color_ramp.elements[1].color = srgb('#f7bf4f')
    ramp.color_ramp.elements[1].position = .55
    nt.links.new(vor.outputs['Distance'], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], b.inputs['Base Color'])
    big = [(-.4, -.45, .98, .5), (.34, -.42, 1.02, .56), (-.02, .05, 1.28, .62), (.72, -.4, .66, .32), (-.76, -.35, .6, .3), (-.02, -.86, .62, .27)]
    for x, y, z, s in big:
        o = chunk(rnd, s, s * .8, s * .5, 5, .1, (.2, .5), 9)
        o.data.materials.append(m)
        o.location = (x, y, z)
        o.rotation_euler = (rnd.random() * 3, rnd.random() * 3, rnd.random() * 3)
    for p in scatter(rnd, 34, 1.2, .16):
        s = rnd.uniform(.03, .07)
        o = chunk(rnd, s * 1.3, s, s, 3, .2, (.2, .6), 8)
        o.data.materials.append(m)
        place(o, p, rnd, 1.02)


def cherry():
    scoop_scene()

    def body(u, v):
        t = math.pi * v
        r = .37 * (1 - .32 * math.exp(-(t / .42) ** 2)) * (1 + .03 * math.sin(2 * math.pi * u * 2) * math.sin(t))
        return (r * math.sin(t) * math.cos(2 * math.pi * u), r * math.sin(t) * math.sin(2 * math.pi * u), r * math.cos(t) * .95)
    v, f = grid(body, 96, 64)
    o = add('cherry', v, f, mat('cherry', '#b3122b', .12, sss=.35, sss_col=(1, .1, .08), coat=1), loc=(.04, -.18, 1.2))
    o.rotation_euler = (.25, .15, 0)

    def stem(u, v):
        c = Vector((.06 + .42 * v ** 2, -.16 - .05 * v, 1.42 + .85 * v - .12 * v * v))
        r = .02 + .016 * max(0, v - .9) * 10
        return (c.x + r * math.cos(6.283 * u), c.y + r * math.sin(6.283 * u), c.z)
    v, f = grid(stem, 12, 40)
    add('stem', v, f, mat('stem', '#7d8f3a', .5))


def curl():
    scoop_scene()
    L, turns, R0 = 1.75, 2.6, .17
    a0, a1 = srgb('#efc07c'), srgb('#8a4a22')
    cols = []

    def fn(u, v):
        t = u * turns * 2 * math.pi
        r = R0 - .05 * (1 - u) - .02
        s = (u * turns + v * 5.0) % 1
        k = 1 if s < .32 else 0
        cols.append(tuple(a0[i] * (1 - k) + a1[i] * k for i in range(3)) + (1,))
        return (r * math.cos(t), r * math.sin(t), (v - .5) * L)
    v, f = grid(fn, 260, 220, wrap=False)
    for i, (x, tilt, lean) in enumerate(((.61, .42, 0), (.95, .62, 0))):
        o = add('curl', v, f, mat('curl%d' % i, '#efc07c', .55, sss=.1, attr='col', bump=(60, .2)), cols, loc=(x, .05 - i * .28, 1.6 - i * .26))
        o.rotation_euler = (lean, tilt, i * 1.3)
        so = o.modifiers.new('s', 'SOLIDIFY')
        so.thickness = .018


JOBS = {
    'base-coupe-back': lambda: coupe(False),
    'base-tub-back': lambda: tub(False), 'base-tub-front': lambda: tub(True),
    'base-wafer-back': lambda: wafer(False), 'base-wafer-front': lambda: wafer(True),
    'sauce-fudge': lambda: sauce('#3b1a0e', .2, 3), 'sauce-raspberry': lambda: sauce('#c4103f', .1, 8, .3),
    'sauce-caramel': lambda: sauce('#c4711a', .12, 5, .35), 'sauce-condensed': lambda: sauce('#fff1d6', .2, 12, .3),
    'topping-sprinkles': sprinkles, 'topping-pistachio': pistachio, 'topping-honeycomb': honeycomb,
    'topping-cherry': cherry, 'topping-curl': curl,
}
for k, job in JOBS.items():
    if not ONLY or k in ONLY:
        job()
        render(k)
