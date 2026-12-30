/* Compartir un plato (C11, 30/12/2026) · el cliente abre la ficha de un plato, toca «Compartir» y sale una imagen lista para historias o WhatsApp.
   · La imagen se hace en su móvil. No se sube, no se guarda y no se manda nada: la manda él, a quien quiera.
   · Sin precio: la imagen sigue dando vueltas cuando la carta ya ha cambiado.
   · Si la foto no es del local, lleva escrito «Imagen orientativa».
   · El enlace es el de la web, limpio: sin mesa, sin campaña y sin nada de quien comparte.
   DORMIDO: solo se descarga si la publicación dice compartir:true, o desde el Studio (COMPARTIR_PLATO_TEST). Ver docs/COMPARTIR-UN-PLATO.md */
import {normalize,font,palette} from './marca-datos.mjs';
const D=document,I=window.RestaurantIdiomas,C=()=>window.RestaurantStudioConfig,t=(s,v)=>I.t(s,v);
I.add({'Compartir':'Share','Compartir este plato':'Share this dish','Historia':'Story','Mensaje':'Message','Descargar':'Download','Forma de la imagen':'Image shape','Compartir imagen':'Share image','Descargar imagen':'Download image','Copiar enlace':'Copy link','Enlace copiado':'Link copied',
  'No se ha podido copiar. El enlace es: {url}':'It could not be copied. The link is: {url}','Preparando la imagen…':'Preparing the image…','Imagen descargada':'Image downloaded','No se ha podido preparar la imagen. Puedes copiar el enlace.':'The image could not be prepared. You can copy the link.',
  'No se ha podido compartir. Prueba a descargarla.':'It could not be shared. Try downloading it.','La foto no se ha podido usar: sale sin ella.':'The photo could not be used, so the image goes without it.','Cerrar':'Close','Imagen orientativa':'Illustrative image','{plato}, en {local}':'{plato}, at {local}','Imagen para compartir: {texto}':'Image to share: {texto}'});
export const FORMAS=Object.freeze({historia:Object.freeze({w:1080,h:1920,foto:1090,pie:290}),mensaje:Object.freeze({w:1080,h:1350,foto:800,pie:76})});
const texto=v=>String(v??'').replace(/\s+/g,' ').trim(),lienzo=(w,h)=>Object.assign(D.createElement('canvas'),{width:w,height:h});

/* ───────── el plato que se está viendo: lo mismo que enseña la ficha, en su idioma ───────── */
export function plato(){
  const p=D.querySelector('#product-detail[aria-hidden="false"]'),d=p?null:D.querySelector('#dish-detail.is-open,#dish-detail[aria-hidden="false"]');if(!p&&!d)return null;
  const img=p?p.querySelector('.upd-image:not([hidden])'):d.querySelector('#detail-visual img'),src=img?.currentSrc||img?.src||'',m=normalize(C()?.get?.('brand'));
  /* del local es solo la que ha subido él: la de su aparato o la de su almacén. Si no se sabe, se avisa */
  let ajena=!!src;try{const u=new URL(src,location.href);ajena=!!src&&!/^(blob|data):$/.test(u.protocol)&&!/\/storage\/v1\/object\//.test(u.pathname)}catch{}
  return {ficha:p||d,nombre:texto((p||d).querySelector(p?'#upd-title':'#detail-title')?.textContent),linea:texto((p||d).querySelector(p?'[data-upd="description"]':'#detail-description')?.textContent),src,ajena,marca:m,local:m.name};
}
/* solo se conserva lo que hace falta para llegar a la web */
export function enlace(href=location.href){const u=new URL(href),r=u.searchParams.get('restaurantSite'),e=new URL(u.pathname,u.origin);if(r)e.searchParams.set('restaurantSite',r);return e.href}
/* la dirección solo se escribe en la imagen si, tecleada tal cual, lleva a la web */
export const direccion=(href=location.href)=>{const u=new URL(enlace(href));return u.search?'':(u.host+u.pathname).replace(/\/(index\.html)?$/,'')};

/* ───────── la imagen ───────── */
async function foto(src){
  if(!src)return null;
  const r=await fetch(src);if(!r.ok)throw new Error('foto');const u=URL.createObjectURL(await r.blob());
  try{const i=new Image();i.src=u;await i.decode();
    /* ¿plato recortado o foto entera? Se mira si las esquinas son transparentes */
    const c=lienzo(24,24),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,24,24);const a=[[0,0],[23,0],[0,23],[23,23]].filter(([X,Y])=>x.getImageData(X,Y,1,1).data[3]<40).length;
    return {i,w:i.naturalWidth,h:i.naturalHeight,recorte:a>=3,suelta:()=>URL.revokeObjectURL(u)};
  }catch(e){URL.revokeObjectURL(u);throw e}
}
const letras=new Map();
async function letra(f){if(f.file&&!letras.has(f.family)){const l=new FontFace(f.family,`url("${f.file}")`,{weight:String(f.weight),sizeAdjust:f.size+'%'});letras.set(f.family,l.load().then(()=>D.fonts.add(l)).catch(()=>{}))}await letras.get(f.family)}
/* parte por palabras; si una sola no cabe, por letras */
function parte(x,s,max){const L=[];let l='';for(const w of s.split(' ')){const q=l?l+' '+w:w;if(x.measureText(q).width<=max){l=q;continue}if(l)L.push(l);l='';for(const c of w){if(l&&x.measureText(l+c).width>max){L.push(l);l=''}l+=c}}if(l)L.push(l);return L}
function cabe(x,s,css,desde,min,filas,max){for(let k=desde;;k-=4){x.font=css(k);const L=parte(x,s,max);if(L.length<=filas||k<=min){if(L.length>filas){let z=L[filas-1];while(z&&x.measureText(z+'…').width>max)z=z.slice(0,-1);L.length=filas;L[filas-1]=z.trimEnd()+'…'}return {k,L}}}}
export async function dibuja(p,forma='historia',dir=direccion()){
  const F=FORMAS[forma],f=font(p.marca.font),g=palette(p.marca,'oscuro'),c=lienzo(F.w,F.h),x=c.getContext('2d',{alpha:false}),M=84,max=F.w-M*2,sans=(k,w=500)=>`${w} ${k}px system-ui,-apple-system,"Segoe UI",sans-serif`;
  await letra(f);let m=null,sin=!p.src;try{m=await foto(p.src)}catch{sin=true}
  x.imageSmoothingQuality='high';x.fillStyle=g.bg;x.fillRect(0,0,F.w,F.h);
  if(m){x.save();x.beginPath();x.rect(0,0,F.w,F.foto);x.clip();
    if(m.recorte){const cy=F.foto*.54,luz=x.createRadialGradient(F.w/2,cy,60,F.w/2,cy,F.w*.72);luz.addColorStop(0,g.line);luz.addColorStop(1,g.bg);x.fillStyle=luz;x.fillRect(0,0,F.w,F.foto);const k=Math.min((F.w-90)/m.w,F.foto*.78/m.h);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=60;x.shadowOffsetY=34;x.drawImage(m.i,(F.w-m.w*k)/2,cy-m.h*k/2,m.w*k,m.h*k)}
    else{const k=Math.max(F.w/m.w,F.foto/m.h);x.drawImage(m.i,(F.w-m.w*k)/2,(F.foto-m.h*k)/2,m.w*k,m.h*k)}
    x.restore();m.suelta();
    if(p.ajena){const s=t('Imagen orientativa');x.font=sans(30,600);const w=x.measureText(s).width+44;x.fillStyle='rgba(8,8,7,.78)';x.fillRect(M,F.foto-86,w,58);x.fillStyle='#fff';x.textBaseline='middle';x.fillText(s,M+22,F.foto-56)}}
  /* el texto, de abajo arriba: la dirección queda fija y el nombre crece hacia la foto lo que necesite */
  x.textBaseline='alphabetic';x.textAlign='left';const fin=F.h-F.pie,techo=m?F.foto+64:260;x.fillStyle=g.brand;x.fillRect(M,m?F.foto-5:techo-40,m?120:120,10);
  const hueco=fin-techo,local=p.local?cabe(x,p.local,k=>sans(k,600),38,28,1,max):null;let y=techo;
  if(local){x.font=sans(local.k,600);x.fillStyle=g.brandText;y+=local.k;x.fillText(local.L[0],M,y);y+=26}
  const n=cabe(x,p.nombre,k=>`${f.weight} ${k}px ${f.stack}`,m?112:150,56,m?2:4,max);x.font=`${f.weight} ${n.k}px ${f.stack}`;x.fillStyle=g.fg;for(const l of n.L){y+=n.k*1.02;x.fillText(l,M,y)}
  const queda=fin-(dir?64:0)-y-34,filas=Math.min(3,Math.floor(queda/50));
  if(p.linea&&filas>0){const l=cabe(x,p.linea,k=>sans(k),38,34,filas,max);x.font=sans(l.k);x.fillStyle=g.mute;y+=18;for(const s of l.L){y+=48;x.fillText(s,M,y)}}
  if(dir){const d=cabe(x,dir,k=>sans(k,600),36,26,1,max);x.font=sans(d.k,600);x.fillStyle=g.fg;x.fillText(d.L[0],M,fin)}
  const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('imagen')),'image/jpeg',.92));c.width=c.height=0;
  return {blob,w:F.w,h:F.h,sinFoto:sin&&!!p.src,medida:{y,fin,hueco,filas:n.L.length,letra:n.k}};
}
const nombre=(p,forma)=>[p.local,p.nombre,forma].map(s=>texto(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)).filter(Boolean).join('-')+'.jpg';

/* ───────── la ventana ───────── */
const CSS=`.cpl-abre{font:600 16px/1 system-ui,sans-serif;min-height:48px;padding:0 20px;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;cursor:pointer}
.detail-bottom .cpl-abre{color:var(--paper,#ece6da)}.upd-copy .cpl-abre{margin-top:18px;color:#151513}
.cpl{box-sizing:border-box;width:min(440px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);margin:auto;padding:20px;border:1px solid var(--cpl-line);border-radius:20px;background:var(--cpl-bg);color:var(--cpl-fg);font:500 16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:auto;overscroll-behavior:contain}
.cpl::backdrop{background:rgba(0,0,0,.72)}.cpl *{box-sizing:border-box;letter-spacing:normal;text-transform:none}.cpl-cab{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}.cpl h2{margin:0;font:600 22px/1.2 system-ui,sans-serif}
.cpl button{font:600 16px/1.2 system-ui,sans-serif;min-height:48px;padding:10px 16px;border:1px solid var(--cpl-edge);border-radius:12px;background:transparent;color:inherit;cursor:pointer}.cpl .cpl-x{flex:none;width:48px;padding:0;font-size:24px;border-color:transparent}
.cpl-formas,.cpl-mas{display:grid;grid-template-columns:repeat(auto-fit,minmax(116px,1fr));gap:8px}.cpl-formas [aria-pressed=true]{background:var(--cpl-fg);color:var(--cpl-bg)}
.cpl-vista{display:grid;place-items:center;height:min(46vh,430px);min-height:180px;margin:14px 0}.cpl-vista img{display:block;max-width:100%;max-height:100%;min-height:0;border-radius:10px}
.cpl .cpl-si{width:100%;margin-bottom:8px;border-color:var(--cpl-brand-edge);background:var(--cpl-brand);color:var(--cpl-on)}.cpl button:disabled{opacity:.55;cursor:default}.cpl-di{min-height:24px;margin:10px 0 0;overflow-wrap:anywhere}
.cpl :focus-visible,.cpl-abre:focus-visible{outline:3px solid var(--cpl-foco,currentColor);outline-offset:3px}`;
let ventana=null;
const pon=(tag,cls,s)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(s)n.textContent=s;return n},boton=(cls,s,f)=>{const b=pon('button',cls,s);b.type='button';b.addEventListener('click',f);return b};
export function abre(vuelve){
  const p=plato();if(!p||ventana)return;const g=palette(p.marca,p.marca.tone),d=pon('dialog','cpl'),url=enlace(),frase=p.local?t('{plato}, en {local}',{plato:p.nombre,local:p.local}):p.nombre,hechas=new Map();let forma='historia',lista=null,vista='';
  for(const [k,v] of Object.entries({bg:g.bg,fg:g.fg,line:g.line,edge:g.edge,brand:g.brand,'brand-edge':g.brandEdge,on:g.onBrand,foco:g.focus}))d.style.setProperty('--cpl-'+k,v);
  const h=pon('h2','',t('Compartir este plato')),marco=pon('div','cpl-vista'),di=pon('p','cpl-di');h.id='cpl-t';d.setAttribute('aria-labelledby','cpl-t');di.setAttribute('role','status');const dice=s=>{di.textContent=s};
  const cierra=()=>d.close(),cab=pon('div','cpl-cab'),x=boton('cpl-x','×',cierra);x.setAttribute('aria-label',t('Cerrar'));cab.append(h,x);
  const formas=pon('div','cpl-formas');formas.setAttribute('role','group');formas.setAttribute('aria-label',t('Forma de la imagen'));for(const [k,s] of [['historia','Historia'],['mensaje','Mensaje']]){const b=boton('',t(s),()=>elige(k));b.dataset.forma=k;formas.append(b)}
  const puede=f=>{try{return !!navigator.share&&navigator.canShare?.({files:[f]})===true}catch{return false}};
  const baja=()=>{if(!lista)return;const a=pon('a'),u=URL.createObjectURL(lista);a.href=u;a.download=lista.name;D.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);dice(t('Imagen descargada'))};
  /* la imagen ya está hecha cuando se toca: Safari solo deja compartir justo después del toque */
  const manda=async()=>{if(!lista)return;if(!puede(lista))return baja();try{await navigator.share({files:[lista],text:frase+'\n'+url})}catch(e){if(e?.name!=='AbortError')dice(t('No se ha podido compartir. Prueba a descargarla.'))}};
  const copia=async()=>{try{await navigator.clipboard.writeText(url);dice(t('Enlace copiado'))}catch{dice(t('No se ha podido copiar. El enlace es: {url}',{url}))}};
  const si=boton('cpl-si',t('Compartir imagen'),manda),mas=pon('div','cpl-mas'),bj=boton('',t('Descargar'),baja),cp=boton('',t('Copiar enlace'),copia);si.dataset.cpl='compartir';bj.dataset.cpl='bajar';cp.dataset.cpl='copiar';mas.append(bj,cp);
  async function elige(k){
    forma=k;for(const b of formas.children)b.setAttribute('aria-pressed',String(b.dataset.forma===k));lista=null;si.disabled=bj.disabled=true;d.dataset.estado='haciendo';dice(t('Preparando la imagen…'));
    try{if(!hechas.has(k))hechas.set(k,dibuja(p,k));const r=await hechas.get(k);if(forma!==k||ventana!==d)return;
      lista=new File([r.blob],nombre(p,k),{type:'image/jpeg'});URL.revokeObjectURL(vista);vista=URL.createObjectURL(r.blob);const i=pon('img');i.alt=t('Imagen para compartir: {texto}',{texto:frase});i.src=vista;marco.replaceChildren(i);
      const s=puede(lista);si.textContent=t(s?'Compartir imagen':'Descargar imagen');bj.hidden=!s;si.disabled=bj.disabled=false;d.dataset.estado='lista';dice(r.sinFoto?t('La foto no se ha podido usar: sale sin ella.'):'');
    }catch(e){console.error('[compartir]',e);hechas.delete(k);if(forma!==k||ventana!==d)return;d.dataset.estado='fallo';dice(t('No se ha podido preparar la imagen. Puedes copiar el enlace.'))}
  }
  /* Escape cierra esta ventana y no la ficha de debajo, que escucha en el documento */
  const tecla=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cierra()}};window.addEventListener('keydown',tecla,true);
  d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cierra()}});
  d.addEventListener('close',()=>{window.removeEventListener('keydown',tecla,true);URL.revokeObjectURL(vista);ventana=null;d.remove();if(vuelve?.isConnected)vuelve.focus()});
  d.append(cab,formas,marco,si,mas,di);D.body.append(d);ventana=d;d.showModal();elige('historia');
}

/* ───────── el botón, en la ficha abierta ───────── */
function monta(){
  if(!D.getElementById('cpl-css'))D.head.append(Object.assign(pon('style'),{id:'cpl-css',textContent:CSS}));
  const p=plato(),sitio=p?.ficha.querySelector('.detail-bottom,.upd-copy');if(!sitio||!p.nombre||sitio.querySelector('.cpl-abre'))return;
  const b=boton('cpl-abre',t('Compartir'),()=>abre(b)),r=sitio.querySelector('.detail-reserve');b.setAttribute('aria-haspopup','dialog');r?r.before(b):sitio.append(b);
}
for(const e of ['restaurant:dish-detail-open','restaurant:product-detail-open'])window.addEventListener(e,()=>setTimeout(monta,40));
for(const e of ['restaurant:dish-detail-close','restaurant:product-detail-close'])window.addEventListener(e,()=>ventana?.close());
I.onChange(()=>{for(const b of D.querySelectorAll('.cpl-abre'))b.textContent=t('Compartir');ventana?.close()});
monta();D.documentElement.dataset.compartirPlato='listo';
