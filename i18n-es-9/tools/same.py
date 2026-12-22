"""same.py <before dir> <after dir>: which pictures of two walks differ, and where."""
import sys, os
from PIL import Image, ImageChops
a, b = sys.argv[1:3]
A = {f for f in os.listdir(a) if f.endswith('.png')}; B = {f for f in os.listdir(b) if f.endswith('.png')}
print('only before:', sorted(A - B)); print('only after:', sorted(B - A))
for f in sorted(A & B):
    x, y = Image.open(f'{a}/{f}').convert('RGB'), Image.open(f'{b}/{f}').convert('RGB')
    if x.size != y.size: print(f, 'size', x.size, y.size); continue
    box = ImageChops.difference(x, y).getbbox()
    if box: print(f, box)
