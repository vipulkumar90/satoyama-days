"""Builds Kenney-palette terrain autotiles: water, soil, wet soil, path.
Each material -> 256 tiles indexed by mask: sides touching GRASS (N=1,E=2,S=4,W=8) + inner-corner grass diagonals (NE=16,SE=32,SW=64,NW=128)."""
from PIL import Image
import sys
HERE = sys.argv[1]
k = Image.open(f'{HERE}/x_tt/Tilemap/tilemap.png').convert('RGBA')
tile = lambda cx, cy: k.crop((cx*17, cy*17, cx*17+16, cy*17+16))
GRASS = {(0x84,0xc6,0x69),(0x65,0xa5,0x56),(0x8b,0xd8,0x7d)}
def plain(t): return all(p[3]==255 and p[:3] in GRASS for p in t.getdata())
grass = [tile(x,y) for y in range(11) for x in range(12) if plain(tile(x,y))]
assert grass, 'no plain grass tile'
G = grass[0].load()
H = lambda s: tuple(int(s[i:i+2],16) for i in (1,3,5))
MAT = {  # base, speckle, rim (inner edge line), shore (outer ring 1px)
 'water':   (H('#009adc'), H('#76e4ff'), H('#76e4ff'), H('#3f2631')),
 'soil':    (H('#bd6c4a'), H('#a45a3c'), H('#8e4a33'), H('#3f2631')),
 'soilwet': (H('#a45a3c'), H('#8e4a33'), H('#763b36'), H('#3f2631')),
 'path':    (H('#eaa56c'), H('#fdbe53'), H('#cf8254'), H('#bd6c4a')),
}
L = 4  # grass margin on a shore side
R = 3  # corner radius (3 keeps 8px-wide dead ends round, not pointed)
def make(mat, mask):
    base, spk, rim, shore = MAT[mat]
    img = Image.new('RGBA', (16,16)); px = img.load()
    N, E, S, W = (mask&1, mask&2, mask&4, mask&8)
    NE, SE, SW, NW = (mask&16, mask&32, mask&64, mask&128)  # inner corners: both sides material, diagonal is grass
    def inside(x, y):  # is pixel part of the material shape
        if N and y < L: return False
        if S and y > 15-L: return False
        if W and x < L: return False
        if E and x > 15-L: return False
        if NE and x > 15-L and y < L: return False
        if SE and x > 15-L and y > 15-L: return False
        if SW and x < L and y > 15-L: return False
        if NW and x < L and y < L: return False
        # round corners where two land sides meet
        for cond, cx, cy in ((N and W,L,L),(N and E,15-L,L),(S and W,L,15-L),(S and E,15-L,15-L)):
            if cond:
                dx = (L + R - x) if cx < 8 else (x - (15 - L - R))
                dy = (L + R - y) if cy < 8 else (y - (15 - L - R))
                if dx > 0 and dy > 0 and dx*dx + dy*dy > R*R + 1: return False
        return True
    for y in range(16):
        for x in range(16):
            if not inside(x, y): px[x,y] = G[x,y][:3] + (255,); continue
            edge = any(not inside(x+dx, y+dy) for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)) if 0 <= x+dx < 16 and 0 <= y+dy < 16) or (N and y==L) or (S and y==15-L) or (W and x==L) or (E and x==15-L)
            c = base
            if edge: c = rim
            elif (x*7 + y*13) % 29 == 0 or (mat == "water" and (x + 3*y) % 17 == 0 and y % 4 == 1): c = spk
            px[x,y] = c + (255,)
    # 1px outline in the land just outside the shape (dark ground edge, like Kenney props)
    out = img.copy(); op = out.load()
    for y in range(16):
        for x in range(16):
            if not inside(x, y):
                if any(0 <= x+dx < 16 and 0 <= y+dy < 16 and inside(x+dx, y+dy) for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))): op[x,y] = shore + (255,)
    return out
# 256 masks per material, 16 per row: tile for mask m of material r is at column m%16, row r*16 + m//16
sheet = Image.new('RGBA', (16*16, 16*16*len(MAT)))
for r, mat in enumerate(MAT):
    for m in range(256): sheet.paste(make(mat, m), ((m % 16)*16, (r*16 + m//16)*16))
sheet.save(f'{HERE}/gen/terrain.png')
sheet.resize((sheet.width*5, sheet.height*5), Image.NEAREST).save(f'{HERE}/gen/terrain_5x.png')
print('ok', len(grass), 'plain grass tiles')
