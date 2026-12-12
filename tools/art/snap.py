"""Slice an imagegen sprite sheet (magenta bg) into sprites, restore the logical pixel grid,
quantize, and lock the outline colour to Kenney's #3f2631.
usage: snap.py sheet.png outdir [--p N] [--cols N]"""
import sys, os, json
from PIL import Image, ImageFilter
from collections import Counter
src, out = sys.argv[1], sys.argv[2]
args = sys.argv[3:]
opt = lambda k, d=None: (args[args.index(k)+1] if k in args else d)
im = Image.open(src).convert('RGB'); W, H = im.size
px = im.load()
isbg = lambda c: c[0] > 170 and c[2] > 170 and c[1] < min(c[0], c[2]) - 70
# ---- pixel size estimate: most common short run length of near-equal colours
def est_p():
    runs = Counter()
    for y in range(0, H, 7):
        run, prev = 1, px[0, y]
        for x in range(1, W):
            c = px[x, y]
            if sum(abs(a-b) for a, b in zip(c, prev)) < 30: run += 1
            else:
                if 3 <= run <= 40 and not isbg(prev): runs[run] += 1
                run = 1
            prev = c
    top = max(runs.values()); 
    return min(l for l, n in runs.items() if n >= 0.5*top and l >= 4)
P = int(opt('--p') or est_p()); print('pixel size', P)

# ---- grid mode: equal row bands, columns found from x-occupancy (merge smallest gaps until --cols groups remain)
if opt('--rows'):
    R, C = int(opt('--rows')), int(opt('--cols')); rows = []
    def groups(occ, n):
        runs, st = [], None
        for i, o in enumerate(occ + [False]):
            if o and st is None: st = i
            if not o and st is not None: runs.append([st, i]); st = None
        while len(runs) > n:
            g = min(range(len(runs)-1), key=lambda i: runs[i+1][0]-runs[i][1])
            runs[g][1] = runs[g+1][1]; del runs[g+1]
        return runs
    bands = groups([any(not isbg(px[x, y]) for x in range(0, W, 2)) for y in range(H)], R)
    while len(bands) < R:  # touching rows: split the tallest band at its middle
        i = max(range(len(bands)), key=lambda k: bands[k][1]-bands[k][0]); a, b = bands[i]; bands[i:i+1] = [[a, (a+b)//2], [(a+b)//2, b]]
    for y0, y1 in bands:
        runs = groups([any(not isbg(px[x, y]) for y in range(y0, y1, 2)) for x in range(W)], C)
        rows.append([(a, y0, b, y1) for a, b in runs])
    boxes = None
# ---- components on a coarse mask
if not opt('--rows'):
  pass
  S = 6
  mask = Image.new('L', (W//S, H//S))
  mp = mask.load()
  for y in range(H//S):
      for x in range(W//S):
          mp[x, y] = 0 if isbg(px[x*S+S//2, y*S+S//2]) else 255
  mask = mask.filter(ImageFilter.MaxFilter(3)); mp = mask.load()
  w, h = mask.size; seen = set(); boxes = []
  for y in range(h):
      for x in range(w):
          if mp[x, y] and (x, y) not in seen:
              st = [(x, y)]; seen.add((x, y)); x0 = x1 = x; y0 = y1 = y; n = 0
              while st:
                  a, b = st.pop(); n += 1
                  x0, x1, y0, y1 = min(x0, a), max(x1, a), min(y0, b), max(y1, b)
                  for da, db in ((1,0),(-1,0),(0,1),(0,-1)):
                      q = (a+da, b+db)
                      if 0 <= q[0] < w and 0 <= q[1] < h and mp[q] and q not in seen: seen.add(q); st.append(q)
              if n > 2: boxes.append((x0*S, y0*S, (x1+1)*S, (y1+1)*S))
  # ---- order: rows by y-centre, then x
  boxes.sort(key=lambda b: (b[1]+b[3])/2)
  rows, cur = [], []
  for b in boxes:
      if cur and (b[1]+b[3])/2 - sum((c[1]+c[3])/2 for c in cur)/len(cur) > 0.6*(b[3]-b[1]): rows.append(cur); cur = []
      cur.append(b)
  if cur: rows.append(cur)
  rows = [sorted(r) for r in rows]
os.makedirs(out, exist_ok=True)
OUTLINE = (0x3f, 0x26, 0x31); meta = []
for ri, r in enumerate(rows):
    for ci, (x0, y0, x1, y1) in enumerate(r):
        t = im.crop((max(0, x0-P), max(0, y0-P), min(W, x1+P), min(H, y1+P)))
        # trim to non-bg bbox, then snap to logical grid
        a = Image.new('L', t.size); ap = a.load(); tp = t.load()
        for yy in range(t.height):
            for xx in range(t.width): ap[xx, yy] = 0 if isbg(tp[xx, yy]) else 255
        bb = a.getbbox(); t = t.crop(bb); a = a.crop(bb)
        lw, lh = max(1, round(t.width / P)), max(1, round(t.height / P))
        small = t.resize((lw, lh), Image.BOX)
        am = a.resize((lw, lh), Image.BOX).point(lambda v: 255 if v > 127 else 0)
        q = small.quantize(colors=20, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
        sp = q.load(); mpx = am.load()
        pink = lambda c: c[0] > 110 and c[2] > 110 and c[1] < min(c[0], c[2]) - 70 and abs(c[0]-c[2]) < 70
        for _ in range(2):  # strip magenta-tinted edge pixels (interior purples are kept)
            for j in range(lh):
                for i in range(lw):
                    if mpx[i, j] and pink(sp[i, j]) and any(not (0 <= i+a < lw and 0 <= j+b < lh and mpx[i+a, j+b]) for a, b in ((1,0),(-1,0),(0,1),(0,-1))): mpx[i, j] = 0
        # darkest colour present in the sprite = its outline -> Kenney outline
        dark = min((sp[i, j] for i in range(lw) for j in range(lh) if mpx[i, j]), key=lambda c: sum(c), default=None)
        o = Image.new('RGBA', (lw, lh), (0, 0, 0, 0)); op = o.load()
        edge = lambda i, j: any(not (0 <= i+a < lw and 0 <= j+b < lh and mpx[i+a, j+b]) for a, b in ((1,0),(-1,0),(0,1),(0,-1)))
        for j in range(lh):
            for i in range(lw):
                if mpx[i, j]:
                    c = sp[i, j]
                    op[i, j] = (OUTLINE if sum(c) <= sum(dark) + 40 or (edge(i, j) and 0.3*c[0] + 0.59*c[1] + 0.11*c[2] < 110) else c) + (255,)
        name = f'r{ri:02d}c{ci:02d}.png'; o.save(f'{out}/{name}')
        meta.append({'file': name, 'row': ri, 'col': ci, 'w': lw, 'h': lh})
json.dump({'pixel': P, 'sprites': meta}, open(f'{out}/index.json', 'w'), indent=1)
print(len(meta), 'sprites in', len(rows), 'rows')
