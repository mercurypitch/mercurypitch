# sheet.py <out.png> <cols> <scale> <png>...: a contact sheet with file names.
import sys
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
ims = []
for p in sys.argv[4:]:
    im = Image.open(p).convert('RGB')
    ims.append((p.split('/')[-1][:-4], im.resize((int(im.width*scale), int(im.height*scale)), Image.LANCZOS)))
w = max(i.width for _, i in ims); h = max(i.height for _, i in ims)
rows = (len(ims)+cols-1)//cols
sheet = Image.new('RGB', (cols*(w+8), rows*(h+24)), (40,40,40))
d = ImageDraw.Draw(sheet)
for k,(n,i) in enumerate(ims):
    x, y = (k%cols)*(w+8), (k//cols)*(h+24)
    d.text((x+4,y+6), n, fill=(255,255,255)); sheet.paste(i,(x,y+22))
sheet.save(out)
print(sheet.size)
