import sys, json
from PIL import Image
d = sys.argv[1]; z = int(sys.argv[2]); m = json.load(open(f'{d}/index.json'))['sprites']
cols = max(s['col'] for s in m)+1; rows = max(s['row'] for s in m)+1
cw = max(s['w'] for s in m)*z+8; ch = max(s['h'] for s in m)*z+8
sh = Image.new('RGBA', (cols*cw, rows*ch), (132, 198, 105, 255))
for s in m:
    t = Image.open(f"{d}/{s['file']}"); t = t.resize((t.width*z, t.height*z), Image.NEAREST)
    sh.alpha_composite(t, (s['col']*cw+4, s['row']*ch+4))
sh.save(f'{d}/_contact.png'); print(sh.size, cols, rows)
