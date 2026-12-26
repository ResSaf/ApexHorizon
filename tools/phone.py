# Makes models/phone: the pictures of models/ for phones and tablets, which cannot read S3TC. Half the size, in ASTC 4x4, with the same mip levels less the largest; plain pictures are halved too.
# Run: python3 tools/phone.py <path to astcenc>   (needs numpy, pillow and texture2ddecoder; astcenc is ARM's encoder, github.com/ARM-software/astc-encoder)
import sys, os, gzip, subprocess, tempfile, glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np, texture2ddecoder as dec
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ENC, HERE = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'); OUT = os.path.join(HERE, 'phone'); os.makedirs(OUT, exist_ok=True)
SIZE = dict(front0_a=(4096, 2048), front0_b=(4096, 2048), front1_a=(4096, 2048), front1_b=(4096, 2048), firs=(1024, 1024), oaks=(1024, 1024), b_place=(4096, 4096), b_road=(4096, 4096), people_c=(2048, 1024), people_n=(2048, 1024), b_pass=(2048, 1024), b_coast=(2048, 1024),
            p_city=(8192, 2048), n_city=(4096, 1024), p_corniche=(4096, 2048), n_corniche=(2048, 1024), **{f'p_{k}': (8192, 4096) for k in ('pass', 'coast', 'mesa', 'wood')}, **{f'n_{k}': (4096, 2048) for k in ('pass', 'coast', 'mesa', 'wood')})
def pack(f):
    n = os.path.basename(f)[:-7]; w, h = SIZE.get(n) or ((8192, 768) if n.startswith('far_') else sys.exit('no size known for ' + n)); d = gzip.open(f).read(); mode = '-cs' if n.startswith(('p_', 'b_', 'people_c')) else '-cl'; o, out = 0, []
    first = True
    while True:
        l = w * h; bit = d[o:o + l]; o += l
        if not first: # decoded BGRA -> RGBA -> ASTC blocks without the 16-byte header
            im = np.frombuffer(dec.decode_bc3(bit, w, h), np.uint8).reshape(h, w, 4)[..., [2, 1, 0, 3]]
            with tempfile.TemporaryDirectory() as t:
                Image.fromarray(im).save(t + '/a.png', compress_level=1); subprocess.run([ENC, mode, t + '/a.png', t + '/a.astc', '4x4', '-medium', '-j', '1', '-silent'], check=True); q = open(t + '/a.astc', 'rb').read()[16:]
            assert len(q) == l, (n, w, h, len(q)); out.append(q)
        first = False
        if h <= 4 or (h // 2) % 4: break
        w //= 2; h //= 2
    with open(f'{OUT}/{n}.astc.gz', 'wb') as g: g.write(gzip.compress(b''.join(out), 9, mtime=0))
    return n, len(d), sum(map(len, out)), os.path.getsize(f'{OUT}/{n}.astc.gz')
def halve(f):
    n = os.path.basename(f); im = Image.open(f); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS); im.save(f'{OUT}/{n}', **({'quality': 88} if n.endswith(('.jpg', '.webp')) else {'optimize': True})); return n, os.path.getsize(f), 0, os.path.getsize(f'{OUT}/{n}')
jobs = [(pack, f) for f in sorted(glob.glob(HERE + '/*.bc3.gz'))] + [(halve, f) for k in ('s_*.png', 'c_*.jpg', 't_*.png', 'sky_*.jpg', 'garage_*.png', 'f_*.webp', 'g_*.webp') for f in sorted(glob.glob(f'{HERE}/{k}'))]
tot = 0
with ThreadPoolExecutor(2) as ex:
    for n, a, b, c in ex.map(lambda j: j[0](j[1]), jobs): tot += c; print(f'{n}: {c / 1e6:.2f} MB', flush=True)
print(f'in all {tot / 1e6:.0f} MB')
