import sys
from PIL import Image
p,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
n=['0','a-250','a-620','a-900','a-1180','1','b-620','2-mano','3-suena'];o=Image.new('RGB',(w*3,h*3))
for i,k in enumerate(n):o.paste(Image.open(p+k+'.png').convert('RGB').resize((w,h)),(i%3*w,i//3*h))
o.save('j.png')
