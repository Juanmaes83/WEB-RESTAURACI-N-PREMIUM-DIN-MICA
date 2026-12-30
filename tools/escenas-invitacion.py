# Escenas de la invitación (E1, 30/12/2026): tarta y copas de nuestra biblioteca sobre la barra de noche. Uso: python3 tools/escenas-invitacion.py [vista.jpg]
from PIL import Image,ImageFilter,ImageEnhance,ImageChops
A='assets/biblioteca/'
bg=Image.open('assets/momentos/vela-fondo-ancho.webp').convert('RGB').crop((250,0,1650,1086))
def pon(base,f,h,x,suelo,luz=.86):
    m=Image.open(f).convert('RGBA');m=m.crop(m.getbbox());w=round(m.width*h/m.height);m=m.resize((w,h),Image.LANCZOS);a=m.getchannel('A')
    rgb=ImageEnhance.Brightness(m.convert('RGB')).enhance(luz);t=Image.new('RGB',rgb.size,(255,214,170));rgb=ImageChops.multiply(rgb,Image.blend(Image.new('RGB',rgb.size,'white'),t,.7))
    L=x-w//2;T=suelo-h
    # reflejo tenue en la madera
    r=rgb.transpose(1).crop((0,0,w,min(h,150)));ra=a.transpose(1).crop((0,0,w,min(h,150)));g=Image.linear_gradient('L').transpose(1).resize(r.size);ra=ImageChops.multiply(ra,g.point(lambda v:int(v*.16)))
    base.paste(r.filter(ImageFilter.GaussianBlur(5)),(L,suelo-12),ra.filter(ImageFilter.GaussianBlur(4)))
    # la sombra sale de la propia silueta: así sigue la curva de la base
    corte=a.crop((0,int(h*.6),w,h))
    for dx,dy,bl,k in ((0,26,20,.8),(0,11,8,.9),(0,4,3,.95)):
        s=Image.new('L',base.size,0);s.paste(corte,(L+dx,T+int(h*.6)+dy));base.paste((7,4,2),(0,0),s.filter(ImageFilter.GaussianBlur(bl)).point(lambda v,k=k:int(v*k)))
    base.paste(rgb,(L,T),a)
c=bg.copy();pon(c,A+'pasteleria/tarta-fresas.webp',560,700,915,.9);c.save(A+'celebraciones/tarta-en-barra.webp',quality=84,method=6)
c=bg.copy()
for f,x,y in (('blanco',430,900),('rosado',970,900),('tinto',700,945)):pon(c,A+f'bebidas-vinos/copa-{f}.webp',640 if f!='tinto' else 690,x,y,.95)
c.save(A+'celebraciones/tres-copas.webp',quality=84,method=6)
import sys
if len(sys.argv)<2:sys.exit()
W=Image.new('RGB',(1400,543));[W.paste(Image.open(A+'celebraciones/'+n).resize((700,543)),(i*700,0)) for i,n in enumerate(('tarta-en-barra.webp','tres-copas.webp'))];W.save(sys.argv[1])
