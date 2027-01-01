/* B58 · La tarjeta que avisa de que las fotos ya están: una imagen con el QR del álbum, para mandarla o imprimirla. La manda la persona, no la web.
   Lleva la foto de la invitación, nunca una de las de la fiesta: la tarjeta acaba en sitios donde no hay permiso. Ver docs/CAMARA-DE-LA-FIESTA.md */
import {h} from './celebraciones-api.mjs';
import {FONTS,PHOTOS,inkOn} from './commerce/invitacion.mjs';
import {archivoDe} from './commerce/camara-fiesta.mjs';
import {rotulo} from './camara-tira.mjs';
const I=window.RestaurantIdiomas,t=I.t,W=1080,H=1920,FOTO=720,TIRA=64;
I.add({'La tarjeta para avisar':'The card to let people know','Mándala por donde habléis. El QR abre este álbum.':'Send it wherever you chat. The QR opens this album.','Quien la reciba ve las fotos aprobadas. Mándala solo a gente de la fiesta.':'Whoever gets it sees the approved photos. Only send it to people from the party.',
  'Guardar la tarjeta':'Save the card','Copiar el enlace':'Copy the link','Enlace copiado.':'Link copied.','No se ha podido copiar. Guarda la tarjeta.':'It could not be copied. Save the card.','No se ha podido hacer la tarjeta. Copia el enlace.':'The card could not be made. Copy the link.','Tarjeta de {f}, con el QR del álbum':'Card for {f}, with the album QR','Escanea y míralas':'Scan to see them','Preparando la tarjeta…':'Getting the card ready…','Las fotos de {f} ya están reveladas:':'The photos from {f} are ready:'});
const espera=ms=>new Promise(ok=>setTimeout(ok,ms)),carga=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)}),foto=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
/* película: una banda negra con sus agujeros */
function banda(c,y){c.fillStyle='#0d0a08';c.fillRect(0,y,W,TIRA);c.fillStyle='#fbf7ee';for(let x=18;x<W;x+=60){c.beginPath();c.rect(x,y+16,32,32);c.fill()}}
export async function tarjeta(c0,url){
  if(!window.qrcode)await carga('./vendor/qrcode-generator.js');const letra=FONTS[c0.font],familia=`"${letra}","Playfair Display",Georgia,serif`,sans='"Instrument Sans",system-ui,sans-serif',marca=c0.color||c0.brand||'#5b2230',tinta=inkOn(marca),grande=t('Ya están reveladas');
  const [f]=await Promise.all([foto('./'+(c0.photo||PHOTOS[c0.look]||PHOTOS.comedor)),Promise.race([document.fonts.load(`400 40px "${letra}"`,c0.title+grande).catch(()=>{}),espera(1500)])]);
  const n=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=n.getContext('2d');c.fillStyle=marca;c.fillRect(0,0,W,H);
  if(f){const e=Math.max(W/f.naturalWidth,FOTO/f.naturalHeight),w=f.naturalWidth*e,a=f.naturalHeight*e;c.save();c.beginPath();c.rect(0,TIRA,W,FOTO);c.clip();c.drawImage(f,(W-w)/2,TIRA+(FOTO-a)/2,w,a);c.restore()}
  banda(c,0);banda(c,TIRA+FOTO);c.fillStyle=tinta;c.textAlign='center';c.textBaseline='middle';
  let y=TIRA*2+FOTO+56;
  const pon=(texto,tope,alto)=>{c.save();let r=rotulo(c,texto,familia,W-140);/* rotulo mide hasta 54 px: en una tarjeta cabe más */if(r.l.length===1){let px=r.px;for(;px<tope;px+=2){c.font=`400 ${px+2}px ${familia}`;if(c.measureText(texto).width>W-140)break}r={px,l:r.l}}c.font=`400 ${r.px}px ${familia}`;r.l.forEach((x,i)=>c.fillText(x,W/2,y+r.px*.5+i*r.px*1.14));y+=r.l.length*r.px*1.14+alto;c.restore()};
  pon(grande,104,18);pon(c0.title,54,34);
  const q=window.qrcode(0,'M');q.addData(url);q.make();const m=q.getModuleCount(),celda=Math.floor((H-y-120)/(m+8)),lado=celda*(m+8),x0=(W-lado)/2;c.fillStyle='#fff';c.fillRect(x0,y,lado,lado);c.fillStyle='#000';
  for(let r=0;r<m;r++)for(let k=0;k<m;k++)if(q.isDark(r,k))c.fillRect(x0+(k+4)*celda,y+(r+4)*celda,celda,celda);
  c.fillStyle=tinta;c.font=`600 38px ${sans}`;c.fillText(t('Escanea y míralas'),W/2,y+lado+(H-y-lado)/2);return n;
}
export function avisa({c,enlace,vuelve}){
  let src='',file=null,vivo=true;const dice=h('p',{class:'ct-dice',role:'status'},t('Preparando la tarjeta…')),di=k=>{dice.textContent=k?t(k):''},caja=h('div',{class:'ca-hoja'}),B=(k,fn,x={})=>h('button',{type:'button',class:'cb-sec',onclick:fn,...x},t(k)),
    guarda=h('button',{type:'button',class:'cm-abre','data-aviso-guarda':'',disabled:true,onclick:()=>h('a',{href:src,download:file.name}).click()},t('Guardar la tarjeta')),
    manda=B('Compartir',async()=>{try{await navigator.share({files:[file],text:t('Las fotos de {f} ya están reveladas:',{f:c.title})+' '+enlace})}catch(e){if(e.name!=='AbortError')di('No se ha podido guardar. Prueba otra vez.')}},{hidden:true}),
    D=h('dialog',{class:'ca',style:`--letra:"${FONTS[c.font]}"`,'aria-labelledby':'ca-t',onclose:()=>{vivo=false;URL.revokeObjectURL(src);D.remove();vuelve()}},caja,h('div',{class:'ct-lado'},h('h2',{id:'ca-t',tabIndex:-1},t('La tarjeta para avisar')),h('p',{class:'cm-dice'},t('Mándala por donde habléis. El QR abre este álbum.')),guarda,h('div',{class:'cb-fila'},manda,B('Copiar el enlace',async()=>{try{await navigator.clipboard.writeText(enlace);di('Enlace copiado.')}catch{di('No se ha podido copiar. Guarda la tarjeta.')}},{'data-aviso-copia':''}),B('Cerrar',()=>D.close(),{'data-aviso-cierra':''})),dice,h('p',{class:'cm-nota'},t('Quien la reciba ve las fotos aprobadas. Mándala solo a gente de la fiesta.'))));
  document.body.append(D);D.showModal();D.querySelector('h2').focus();
  tarjeta(c,enlace).then(n=>new Promise((ok,no)=>n.toBlob(b=>b?ok(b):no(Error('formato')),'image/png'))).then(b=>{if(!vivo)return;src=URL.createObjectURL(b);file=new File([b],`${archivoDe.titulo(c.title)}-ya-estan.png`,{type:'image/png'});caja.replaceChildren(h('img',{src,alt:t('Tarjeta de {f}, con el QR del álbum',{f:c.title}),width:String(W),height:String(H)}));guarda.disabled=false;manda.hidden=!navigator.canShare?.({files:[file]});di('')}).catch(()=>{if(vivo)di('No se ha podido hacer la tarjeta. Copia el enlace.')});
}
