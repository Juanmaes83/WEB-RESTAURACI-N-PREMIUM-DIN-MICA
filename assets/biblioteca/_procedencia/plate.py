import cv2,numpy as np
def find_plate(path):
    im=cv2.imread(path); h,w=im.shape[:2]; s=512/w
    g=cv2.cvtColor(cv2.resize(im,(512,round(h*s))),cv2.COLOR_BGR2GRAY); g=cv2.medianBlur(g,5)
    best=None
    for p2 in (40,30,22,16):
        c=cv2.HoughCircles(g,cv2.HOUGH_GRADIENT,dp=1.2,minDist=200,param1=60,param2=p2,minRadius=int(.26*512),maxRadius=int(.5*512))
        if c is not None:
            # el círculo más grande cercano al centro
            cs=[x for x in c[0] if abs(x[0]-256)<70 and abs(x[1]-g.shape[0]/2)<70]
            if cs: best=max(cs,key=lambda x:x[2]); break
    if best is None: return None
    return (best[0]/s,best[1]/s,best[2]/s)

def plate_mask(path,food_alpha=None):
    """Máscara alfa (uint8) del plato: GrabCut sembrado con el círculo detectado, unida a la máscara de comida."""
    im=cv2.imread(path); h,w=im.shape[:2]
    c=find_plate(path)
    if c is None: return None
    cx,cy,r=c
    yy,xx=np.mgrid[0:h,0:w]; d=np.sqrt((xx-cx)**2+(yy-cy)**2)
    m=np.full((h,w),cv2.GC_BGD,np.uint8)
    m[d<r*1.07]=cv2.GC_PR_BGD
    m[d<r*1.00]=cv2.GC_PR_FGD
    m[d<r*0.93]=cv2.GC_FGD
    if food_alpha is not None: m[food_alpha>200]=cv2.GC_FGD
    bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    cv2.grabCut(im,m,None,bg,fg,4,cv2.GC_INIT_WITH_MASK)
    a=np.where((m==cv2.GC_FGD)|(m==cv2.GC_PR_FGD),255,0).astype(np.uint8)
    # quedarse con la componente mayor y rellenar huecos
    n,lab,st,_=cv2.connectedComponentsWithStats(a)
    if n>1: k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); a=np.where(lab==k,255,0).astype(np.uint8)
    inv=255-a; n,lab,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        x,y,ww,hh,ar=st[i]
        if x>0 and y>0 and x+ww<w and y+hh<h: a[lab==i]=255
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    a=cv2.GaussianBlur(a,(0,0),1.2)  # borde suave, sin escalones
    return a
