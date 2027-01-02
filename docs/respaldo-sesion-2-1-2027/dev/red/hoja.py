import sys
from PIL import Image
out,h,*fs=sys.argv[1:];h=int(h);I=[]
for f in fs:
    f,_,c=f.partition('@');i=Image.open(f).convert('RGB')
    if c:i=i.crop(tuple(int(v) for v in c.split(',')))
    I.append(i.resize((round(i.width*h/i.height),h),Image.LANCZOS))
c=Image.new('RGB',(sum(i.width+12 for i in I),h),'#888');x=0
for i in I:c.paste(i,(x,0));x+=i.width+12
c.save(out)
