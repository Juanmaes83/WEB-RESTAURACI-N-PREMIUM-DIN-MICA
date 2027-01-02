import sys
from pathlib import Path
from PIL import Image
S=Path('/tmp/claude-0/s/483935404854/scratchpad');mesa=Image.open(S/'envf/mesa/mesa.png').convert('RGB');rows=[]
for t in sys.argv[1:]:
    ims=[]
    for p in sorted((S/'envq'/t).glob('[0-9][0-9].png')):
        i=Image.open(p).convert('RGBA');b=mesa.resize(i.size).convert('RGBA');b.alpha_composite(i);ims.append(b.convert('RGB'))
    rows.append(ims)
w=max(sum(i.width for i in r) for r in rows);h=sum(r[0].height for r in rows);o=Image.new('RGB',(w,h));y=0
for r in rows:
    x=0
    for i in r:o.paste(i,(x,y));x+=i.width
    y+=r[0].height
o.save(S/'envq/hoja.png')
