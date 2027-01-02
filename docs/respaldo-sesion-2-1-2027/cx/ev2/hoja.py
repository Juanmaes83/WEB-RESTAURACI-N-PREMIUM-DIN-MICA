import sys;from PIL import Image
o,h,*k=sys.argv[1:];h=int(h);L=[Image.open(x+'.png').convert('RGB') for x in k];L=[i.resize((i.width*h//i.height,h)) for i in L];c=Image.new('RGB',(sum(i.width+8 for i in L),h));x=0
for i in L:c.paste(i,(x,0));x+=i.width+8
c.save(o+'.png')
