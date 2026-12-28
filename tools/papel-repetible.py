"""Deja un papel de Blender (cuerda-pinza-papel o papeles-entrada) con luz pareja y bordes que encajan, para poder repetirlo sin que se note.
     python tools/papel-repetible.py <papel.png> <papel.webp>"""
import sys
import numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((1152,1152),Image.LANCZOS),float)
low=np.stack([np.asarray(Image.fromarray(a[:,:,i].astype('float32')).resize((6,6),Image.BOX).resize((1152,1152),Image.BICUBIC),float) for i in range(3)],2)  # en decimales: en un papel oscuro, 256 pasos dejan bandas
a=a/low*a.mean((0,1))                                   # fuera la luz ancha; queda el grano
n,m=1024,128;w=np.linspace(0,1,m)
b=a[:, :n].copy();b[:, :m]=a[:, :m]*w[None,:,None]+a[:, n:n+m]*(1-w)[None,:,None]
c=b[:n].copy();c[:m]=b[:m]*w[:,None,None]+b[n:n+m]*(1-w)[:,None,None]
Image.fromarray(c.clip(0,255).astype('uint8')).save(sys.argv[2],quality=86,method=6)
