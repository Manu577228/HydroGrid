"""Monochrome UHD (3840x2160) GIF kit for the HydroGrid README algorithm section."""
import math, os
from PIL import Image, ImageDraw, ImageFont

W, H = 3840, 2160
BG, INK, MID, SOFT, PALE = 255, 0, 96, 176, 232
FD = os.path.join(os.path.dirname(__file__), '..', 'fonts')
_cache = {}


def F(name, size):
    key = (name, size)
    if key not in _cache:
        if name == 'mono':
            p = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
        elif name == 'sans':
            p = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
        else:
            p = os.path.join(FD, name + '.ttf')
        f = ImageFont.truetype(p, size)
        if name.startswith('Noto') and name != 'NotoSymbols':
            try:
                f.set_variation_by_axes([100, 500])
            except Exception:
                pass
        _cache[key] = f
    return _cache[key]

LANGS = [('ಕನ್ನಡ', 'NotoKannada'), ('हिन्दी', 'NotoDevanagari'), ('తెలుగు', 'NotoTelugu'),
         ('தமிழ்', 'NotoTamil'), ('മലയാളം', 'NotoMalayalam')]


def lerp(a, b, t):
    return a + (b - a) * t


def ease(t):
    return t * t * (3 - 2 * t)


def fit(d, s, font_name, size, maxw):
    while size > 18:
        f = F(font_name, size)
        if tlen(d, s, f) <= maxw:
            return f
        size -= 2
    return F(font_name, size)


_cm = {}


def _cmap(font):
    p = font.path
    if p not in _cm:
        from fontTools.ttLib import TTFont
        _cm[p] = set(TTFont(p).getBestCmap())
    return _cm[p]


def _runs(s, font):
    fb = [F('NotoSymbols', font.size), F('sans', font.size)]
    out = []
    for ch in s:
        f = font
        if ord(ch) > 32 and ord(ch) not in _cmap(font):
            for c in fb:
                if ord(ch) in _cmap(c):
                    f = c
                    break
        if out and out[-1][1] is f:
            out[-1][0] += ch
        else:
            out.append([ch, f])
    return out


def tlen(d, s, font):
    return sum(d.textlength(seg, font=f) for seg, f in _runs(s, font))


def text(d, xy, s, font, fill=INK, anchor='la'):
    rs = _runs(s, font)
    if len(rs) == 1 and rs[0][1] is font:
        d.text(xy, s, font=font, fill=fill, anchor=anchor)
        return
    x, y = xy
    tot = tlen(d, s, font)
    x -= {'l': 0, 'm': tot / 2, 'r': tot}[anchor[0]]
    yb = y + font.getbbox('H', anchor='l' + anchor[1])[1] - font.getbbox('H', anchor='ls')[1]
    for seg, f in rs:
        d.text((x, yb), seg, font=f, fill=fill, anchor='ls')
        x += d.textlength(seg, font=f)


def dashed(d, p, q, width=8, fill=INK, dash=34, gap=22):
    L = math.dist(p, q)
    if L == 0:
        return
    ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L
    s = 0
    while s < L:
        e = min(s + dash, L)
        d.line([(p[0] + ux * s, p[1] + uy * s), (p[0] + ux * e, p[1] + uy * e)], fill=fill, width=width)
        s += dash + gap


def arrow(d, p, q, width=8, fill=INK, head=40, dash=False, shrink=0, two_way=False, partial=1.0):
    L = math.dist(p, q)
    ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L
    p2 = (p[0] + ux * shrink, p[1] + uy * shrink)
    q2 = (q[0] - ux * shrink, q[1] - uy * shrink)
    q3 = (lerp(p2[0], q2[0], partial), lerp(p2[1], q2[1], partial))
    tip = q3
    base = (tip[0] - ux * head, tip[1] - uy * head)
    if dash:
        dashed(d, p2, base, width, fill)
    else:
        d.line([p2, base], fill=fill, width=width)
    if head:
        nx, ny = -uy, ux
        d.polygon([tip, (base[0] + nx * head * .5, base[1] + ny * head * .5),
                   (base[0] - nx * head * .5, base[1] - ny * head * .5)], fill=fill)


def cross(d, c, r=34, width=12, fill=INK, ring=True):
    x, y = c
    if ring:
        d.ellipse([x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5], fill=BG, outline=fill, width=6)
    d.line([x - r, y - r, x + r, y + r], fill=fill, width=width)
    d.line([x - r, y + r, x + r, y - r], fill=fill, width=width)


def tick(d, c, r=34, width=12, fill=INK, ring=True):
    x, y = c
    if ring:
        d.ellipse([x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5], fill=BG, outline=fill, width=6)
    d.line([(x - r, y), (x - r * .25, y + r * .8), (x + r, y - r * .8)], fill=fill, width=width, joint='curve')


def node(d, c, label, r=78, style='open', sub=None):
    x, y = c
    box = [x - r, y - r, x + r, y + r]
    if style == 'filled':
        d.ellipse(box, fill=INK)
        tf = BG
    elif style == 'ghost':
        d.ellipse(box, fill=BG, outline=SOFT, width=6)
        tf = SOFT
    elif style == 'ring':
        d.ellipse([x - r - 22, y - r - 22, x + r + 22, y + r + 22], outline=INK, width=8)
        d.ellipse(box, fill=PALE, outline=INK, width=10)
        tf = INK
    elif style == 'double':
        d.ellipse([x - r - 16, y - r - 16, x + r + 16, y + r + 16], fill=INK)
        d.ellipse([x - r + 4, y - r + 4, x + r - 4, y + r - 4], fill=INK, outline=BG, width=6)
        tf = BG
    else:
        d.ellipse(box, fill=BG, outline=INK, width=10)
        tf = INK
    text(d, (x, y), label, F('sans', int(r * .78)), tf, 'mm')
    if sub:
        text(d, (x, y + r + 50), sub, F('PlaywriteNG', 44), INK if style != 'ghost' else SOFT, 'mm')


def pill(d, box, label, font, inverted=False, outline=INK, width=6, radius=40):
    d.rounded_rectangle(box, radius=radius, fill=INK if inverted else BG, outline=outline, width=width)
    text(d, ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), label, font, BG if inverted else INK, 'mm')


def hatch_poly(img, pts, spacing=38, width=6, fill=MID, outline=INK):
    mask = Image.new('L', img.size, 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    layer = Image.new('L', img.size, PALE)
    ld = ImageDraw.Draw(layer)
    for k in range(-H, W + H, spacing):
        ld.line([(k, 0), (k + H, H)], fill=fill, width=width)
    img.paste(layer, (0, 0), mask)
    ImageDraw.Draw(img).polygon(pts, outline=outline, width=8)


def dot_on(p, q, t):
    return (lerp(p[0], q[0], t), lerp(p[1], q[1], t))


def wrap(d, s, font, maxw):
    words, lines, cur = s.split(), [], ''
    for w_ in words:
        trial = (cur + ' ' + w_).strip()
        if tlen(d, trial, font) <= maxw:
            cur = trial
        else:
            lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


# --------------------------------------------------------------------------- frame
PANEL_X = 2480


def chrome(img, meta, steps, si, t):
    d = ImageDraw.Draw(img)
    # outer frame + top band
    d.rectangle([24, 24, W - 24, H - 24], outline=INK, width=6)
    d.line([(24, 290), (W - 24, 290)], fill=INK, width=4)
    text(d, (90, 150), meta['badge'], F('NotoSymbols', 170), INK, 'lm')
    text(d, (310, 112), meta['title'], fit(d, meta['title'], 'Isometra', 118, 2700), INK, 'lm')
    text(d, (316, 222), meta['subtitle'], F('PlaywriteNG', 52), MID, 'lm')
    text(d, (W - 90, 112), 'HydroGrid 3.0', F('Isometra', 70), INK, 'rm')
    text(d, (W - 90, 222), f'step {si + 1} of {len(steps)}', F('IndieFlower', 64), MID, 'rm')
    # right panel: step log
    d.line([(PANEL_X - 40, 330), (PANEL_X - 40, 1660)], fill=SOFT, width=4)
    text(d, (PANEL_X, 350), 'Trace', F('Isometra', 70), INK, 'la')
    y = 460
    lf = F('PlaywriteNG', 40)
    for k in range(si + 1):
        s = steps[k]['log']
        if k == si:
            s = s[: max(1, int(len(s) * min(1, t * 1.6)))]
        style_inv = (k == si)
        lines = wrap(d, s, lf, W - PANEL_X - 200)
        num = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫'[k]
        text(d, (PANEL_X, y + 6), num, F('NotoSymbols', 60), INK if style_inv else SOFT, 'la')
        for ln in lines:
            text(d, (PANEL_X + 90, y), ln, lf, INK if style_inv else MID, 'la')
            y += 64
        y += 22
    # note card
    note = steps[si].get('note')
    if note:
        nf = F('IndieFlower', 58)
        lines = wrap(d, note, nf, W - PANEL_X - 170)
        top = 1650 - 76 * len(lines) - 40
        d.rounded_rectangle([PANEL_X - 10, top - 30, W - 80, 1670], radius=30, fill=PALE, outline=INK, width=5)
        d.polygon([(W - 80, top + 40), (W - 80, top - 30), (W - 150, top - 30)], fill=BG)
        d.line([(W - 150, top - 30), (W - 150, top + 40), (W - 80, top + 40)], fill=INK, width=5)
        for i, ln in enumerate(lines):
            text(d, (PANEL_X + 40, top + i * 76), ln, nf, INK, 'la')
    # bottom band: five translations + signature
    d.line([(24, 1720), (W - 24, 1720)], fill=INK, width=4)
    cols = [(90, 1760), (1330, 1760), (2570, 1760), (90, 1910), (1330, 1910)]
    for (lname, fname), (x, yy), tr in zip(LANGS, cols, meta['tr']):
        text(d, (x, yy), lname, F(fname, 34), MID, 'la')
        text(d, (x, yy + 46), tr, fit(d, tr, fname, 48, 1180), INK, 'la')
    text(d, (W - 110, 2000), 'Manu Bharadwaj', F('MrDeHaviland', 150), INK, 'rm')
    # progress bar
    prog = (si + t) / len(steps)
    d.rectangle([24, H - 46, W - 24, H - 24], fill=PALE)
    d.rectangle([24, H - 46, 24 + (W - 48) * prog, H - 24], fill=INK)


QUANT = [i * 255 // 7 for i in range(8)]
PAL = sum(([v, v, v] for v in QUANT), []) + [0] * (768 - 24)


def to_p(img):
    q = img.point(lambda v: min(7, int(round(v / 255 * 7))))
    p = q.convert('P')
    p.putpalette(PAL)
    return p


def render(meta, steps, out, sub=6, fps_ms=70, hold=1700, final_hold=3800, scale=1.0):
    frames, durs = [], []
    for si, st in enumerate(steps):
        n = st.get('sub', sub)
        for k in range(n):
            t = (k + 1) / n
            img = Image.new('L', (W, H), BG)
            st['draw'](img, ImageDraw.Draw(img), ease(t))
            chrome(img, meta, steps, si, t)
            if scale != 1.0:
                img = img.resize((int(W * scale), int(H * scale)), Image.LANCZOS)
            frames.append(to_p(img))
            durs.append(fps_ms if k < n - 1 else (final_hold if si == len(steps) - 1 else hold))
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=durs, loop=0,
                   optimize=False, disposal=1)
    return len(frames)
