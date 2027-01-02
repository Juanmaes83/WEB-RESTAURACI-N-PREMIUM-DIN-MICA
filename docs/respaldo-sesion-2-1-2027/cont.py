from PIL import Image
d='fot-ar2/';ks=['lista','nueva','cuando','premio','leer','cupon']
W=Image.new('RGB',(6*400,844),'#888')
for k,n in enumerate(ks):W.paste(Image.open(d+n+'-390.png').convert('RGB').resize((390,844)),(k*400,0))
W.save('ar3.png')
W=Image.new('RGB',(1366*2+10,960*2+10),'#888')
for k,n in enumerate(['lista','nueva','premio','cupon']):W.paste(Image.open(d+n+'-1366.png').convert('RGB'),((k%2)*1376,(k//2)*970))
W.resize((W.width*2//3,W.height*2//3)).save('ar4.png')
