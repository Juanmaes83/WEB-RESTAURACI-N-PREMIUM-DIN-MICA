import numpy as np,sys
from PIL import Image
D='/tmp/claude-0/s/483935404854/scratchpad/pas/'+sys.argv[1]+'/';o=Image.new('RGB',(1900,1240));x=0
for n,w,h in (('ext',400,600),('int',400,600),('suelo',400,400),('cuadro',500,500)):
    a=np.load(D+n+'.npy');b=1-np.exp(-a*float(sys.argv[2]));o.paste(Image.fromarray((np.clip(b,0,1)**(1/2.2)*255).astype('uint8')).resize((w,h)),(x,0));x+=w+10;print(n,a.mean((0,1)).round(4),np.percentile(a,99.5).round(3))
x=0
for n,w,h in (('ext0',400,600),('int0',400,600),('techo',400,400)):
    a=np.load(D+n+'.npy');b=1-np.exp(-a*float(sys.argv[2]));o.paste(Image.fromarray((np.clip(b,0,1)**(1/2.2)*255).astype('uint8')).resize((w,h)),(x,620));x+=w+10;print(n,a.mean((0,1)).round(4))
o.paste(Image.open(D+'laton.png').convert('RGB'),(x,620));o.save(D+'v.png')
