#!/usr/bin/env python3
"""columns.py <out.png> <column height> <scale> <long.png>... : cut long page
pictures into columns side by side."""
import sys
from PIL import Image
out, h, scale, files = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4:]
cols = []
for f in files:
    im = Image.open(f).convert('RGB')
    y = 0
    while y < im.height:
        cols.append(im.crop((0, y, im.width, min(im.height, y + h))))
        y += h - 60
        if im.height - y < 80: break
w = max(c.width for c in cols)
sheet = Image.new('RGB', (len(cols) * (w + 12), h), (60, 60, 60))
for i, c in enumerate(cols):
    sheet.paste(c, (i * (w + 12), 0))
sheet = sheet.resize((int(sheet.width * scale), int(sheet.height * scale)), Image.LANCZOS)
sheet.save(out); print(sheet.size, len(cols), 'columns')
