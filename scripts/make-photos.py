"""Builds the web photos from photos/masters (Gemini mark already removed, camera already cut out).

usage: python3 scripts/make-photos.py [--force] [slot ...]

For every master `N-slot.jpg` (or .png) it writes public/img/photos/slot-W.avif and slot-W.webp at several widths,
never wider than the master. Quality is chosen by measurement, not by eye: the lowest quality whose SSIM against the
resized master is at least 0.97 (high, so the photos stay crisp), searched once at the largest width and reused for the
smaller ones. It also writes public/img/photos.json with each slot's widths, size, a tiny inline preview and its two
main colours, which scripts/gen.mjs reads to write <picture> elements.
Needs Pillow 11+ (AVIF and WebP built in) and numpy.
"""
import base64, io, json, os, re, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'photos', 'masters')
OUT = os.path.join(ROOT, 'public', 'img', 'photos')
MANIFEST = os.path.join(ROOT, 'public', 'img', 'photos.json')
WIDTHS = [480, 800, 1200, 1600]
TARGET = 0.97
QUALITY = {'avif': list(range(56, 93, 4)), 'webp': list(range(76, 97, 3))}
TEXTURES = ('tex-paper', 'tex-cloth', 'tex-reed', 'tex-night')

def box(a, k=8):
    c = a.cumsum(0).cumsum(1)
    c = np.pad(c, ((1, 0), (1, 0)))
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

def lum(im):
    return np.asarray(im.convert('L'), dtype=np.float64)

def ssim(a, b):
    mx, my = box(a), box(b)
    vx, vy, cv = box(a * a) - mx ** 2, box(b * b) - my ** 2, box(a * b) - mx * my
    return float((((2 * mx * my + 6.5025) * (2 * cv + 58.5225)) / ((mx ** 2 + my ** 2 + 6.5025) * (vx + vy + 58.5225))).mean())

def encode(im, ext, q):
    b = io.BytesIO()
    if ext == 'avif': im.save(b, 'AVIF', quality=q, speed=4)
    else: im.save(b, 'WEBP', quality=q, method=6)
    return b.getvalue()

def pick_q(ref, ext):
    r = lum(ref)
    for q in QUALITY[ext]:
        data = encode(ref, ext, q)
        if ssim(r, lum(Image.open(io.BytesIO(data)))) >= TARGET: return q
    return QUALITY[ext][-1]

def tints(im):
    small = np.asarray(im.convert('RGB').resize((8, 8), Image.LANCZOS), dtype=np.float64)
    top, bottom = small[:4].mean((0, 1)), small[4:].mean((0, 1))
    return ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in (top, bottom)]

def lqip(im):
    s = im.copy(); s.thumbnail((24, 24), Image.LANCZOS)
    s = s.filter(ImageFilter.GaussianBlur(0.6))
    b = io.BytesIO(); s.save(b, 'WEBP', quality=40)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def build(path, man):
    m = re.match(r'^(\d+)-(.+)\.(jpg|jpeg|png)$', os.path.basename(path))
    if not m: return
    num, key = int(m.group(1)), m.group(2)
    im = Image.open(path)
    alpha = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
    im = im.convert('RGBA' if alpha else 'RGB')
    W, H = im.size
    if key in TEXTURES:
        widths = [W]
    else:
        widths = [w for w in WIDTHS if w < W - 120] + [W]
    big = im
    # Textures sit at a few percent opacity behind the page, so they get a fixed lighter quality.
    q = {'avif': 50, 'webp': 72} if key in TEXTURES else {ext: pick_q(big, ext) for ext in ('avif', 'webp')}
    sizes = {}
    for w in widths:
        h = round(H * w / W)
        r = im if w == W else im.resize((w, h), Image.LANCZOS)
        for ext in ('avif', 'webp'):
            if ext == 'webp' and w not in (800, W): continue  # WebP is only the fallback for browsers without AVIF: two widths are enough
            data = encode(r, ext, q[ext])
            with open(os.path.join(OUT, f'{key}-{w}.{ext}'), 'wb') as f: f.write(data)
            sizes[f'{w}.{ext}'] = len(data) // 1024
    man[key] = {'n': num, 'w': W, 'h': H, 'widths': widths, 'webp': [w for w in widths if w in (800, W)], 'alpha': alpha, 'q': q,
                'tints': tints(im), 'lqip': None if alpha or key in TEXTURES else lqip(im.convert('RGB'))}
    print(f'{num:>3} {key:32s} {W}x{H} q avif {q["avif"]} webp {q["webp"]}  ' + ' '.join(f'{k}:{v}K' for k, v in sizes.items() if k.endswith('avif')))

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    os.makedirs(OUT, exist_ok=True)
    # Always start from the existing list, so rebuilding one slot never drops the others.
    man = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    files = sorted(os.listdir(SRC), key=lambda f: int(f.split('-')[0]) if f[0].isdigit() else 0)
    for f in files:
        key = re.sub(r'^\d+-|\.(jpg|jpeg|png)$', '', f)
        if args and key not in args: continue
        if not args and key in man and '--force' not in sys.argv: continue
        build(os.path.join(SRC, f), man)
    json.dump(dict(sorted(man.items(), key=lambda kv: kv[1]['n'])), open(MANIFEST, 'w'), indent=1)

if __name__ == '__main__':
    main()
