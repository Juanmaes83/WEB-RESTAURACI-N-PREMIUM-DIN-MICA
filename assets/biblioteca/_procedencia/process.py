# uso: python -I process.py JOBSFILE  (JOBSFILE: líneas "id job_id url")
import sys,json,os,hashlib,urllib.request
from PIL import Image
import os as _o
B=_o.environ.get('BIB_WORK','bib-work')  # carpeta de trabajo (raw/, manifest.json, jobs.json)
OUT=_o.environ.get('BIB_OUT','assets/biblioteca')
man={i['id']:i for i in json.load(open(B+'/manifest.json',encoding='utf-8'))}
jobs=json.load(open(B+'/jobs.json',encoding='utf-8')) if os.path.exists(B+'/jobs.json') else {}
sess=None
SESS={}
ISNET_FAM={k:'isnet-general-use' for k in ('asiatico-compartir','postres','pasteleria','bebidas-vinos','bebidas-cocteles','bebidas-copas','bebidas-champagne','bebidas-cervezas')}  # vistas a 35° y cristal
NOPLATE={'postres','pasteleria','hamburgueseria','asiatico-compartir','pasteleria-piezas','chocolateria','bodega','bebidas','anatomia-club','heladeria'}
OVR=json.load(open(B+'/overrides.json')) if os.path.exists(B+'/overrides.json') else {}
FOODONLY=set(open(B+'/foodonly.txt').read().split()) if os.path.exists(B+'/foodonly.txt') else set()
for line in open(sys.argv[1]):
    if not line.strip(): continue
    iid,job,url=line.split()
    it=man[iid]; jobs[iid]={'job':job,'url':url}
    raw=f'{B}/raw/{iid}.png'
    if not os.path.exists(raw): urllib.request.urlretrieve(url,raw)
    im=Image.open(raw)
    os.makedirs(f"{OUT}/{it['family']}",exist_ok=True)
    dst=f"{OUT}/{it['family']}/{iid}.webp"
    if it['cutout']:
        mname=ISNET_FAM.get(it['family'],'birefnet-general-lite')
        if mname not in SESS:
            from rembg import new_session
            SESS[mname]=new_session(mname)
        sess=SESS[mname]
        from rembg import remove
        import numpy as np,sys as _s; _s.path.insert(0,B); from plate import plate_mask
        rgb=im.convert('RGB'); food=np.array(remove(rgb,session=sess))[:,:,3]
        pm=plate_mask(raw,food) if it.get('aspect','1:1')=='1:1' and it['family'] not in NOPLATE else None
        def save(alpha,path):
            a=Image.fromarray(alpha); cut=rgb.copy(); cut.putalpha(a)
            bb=a.point(lambda v:255 if v>24 else 0).getbbox(); cut=cut.crop(bb)
            w,h=cut.size; side=int(max(w,h)*1.04)
            if it.get('aspect','1:1')=='1:1':
                sq=Image.new('RGBA',(side,side),(0,0,0,0)); sq.paste(cut,((side-w)//2,(side-h)//2)); sq=sq.resize((900,900),Image.LANCZOS)
            else:
                sc=900/max(w,h); sq=cut.resize((round(w*sc),round(h*sc)),Image.LANCZOS)
            sq.save(path,'WEBP',quality=84,method=6); return sq.size
        if pm is not None:
            save(pm,dst); post='recorte local: plato detectado (círculo de Hough + GrabCut con OpenCV) unido a la máscara de comida de rembg · BiRefNet general lite; ajuste al contenido, lienzo cuadrado con margen del 2 %, 900×900, WebP calidad 84 con transparencia'
            if iid in FOODONLY:
                fd=dst.replace('.webp','-sin-plato.webp'); save(food,fd)
                jobs[iid]['sinPlato']={'file':fd.replace('\\','/').split('assets/biblioteca/')[-1].join(['assets/biblioteca/','']),'post':'sólo la comida (máscara rembg · BiRefNet general lite, sin plato), 900×900, WebP calidad 84','sha256':hashlib.sha256(open(fd,'rb').read()).hexdigest(),'bytes':os.path.getsize(fd)}
        else:
            save(food,dst); post=f'recorte local de fondo (rembg · {mname}), ajuste al contenido, margen del 2 %, 900 px en el lado mayor, WebP calidad 84 con transparencia'
    else:
        im=im.convert('RGB'); s=min(1,OVR.get(iid,{}).get('maxSide',1400)/max(im.size)); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
        im.save(dst,'WEBP',quality=84,method=6)
        post=f'sin recorte (fondo de escena), {im.width}×{im.height}, WebP calidad 84'
    data=open(dst,'rb').read()
    jobs[iid].update({'file':dst.replace('\\','/').split('assets/biblioteca/')[-1].join(['assets/biblioteca/','']),'post':post,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'size':list(Image.open(dst).size)})
    print(iid,jobs[iid]['size'],len(data))
json.dump(jobs,open(B+'/jobs.json','w',encoding='utf-8'),indent=1,ensure_ascii=False)
