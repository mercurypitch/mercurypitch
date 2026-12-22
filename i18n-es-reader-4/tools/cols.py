# cols.py <in.png> <out.png> <slice height> <scale> [from] [to]: a long page cut into columns.
import sys
from PIL import Image, ImageDraw
src, out, h, s = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
im = Image.open(src).convert('RGB')
a = int(sys.argv[5]) if len(sys.argv) > 5 else 0
b = int(sys.argv[6]) if len(sys.argv) > 6 else im.height
b = min(b, im.height)
parts = []
y = a
while y < b:
    parts.append((y, im.crop((0, y, im.width, min(b, y+h)))))
    y += h
w = int(im.width*s)
sheet = Image.new('RGB', (len(parts)*(w+10), int(h*s)+22), (40,40,40))
d = ImageDraw.Draw(sheet)
for k,(y,p) in enumerate(parts):
    p = p.resize((w, int(p.height*s)), Image.LANCZOS)
    d.text((k*(w+10)+4, 5), str(y), fill=(255,255,255))
    sheet.paste(p, (k*(w+10), 22))
sheet.save(out); print(sheet.size)
