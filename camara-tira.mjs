/* B24 · El fotomatón: cuenta atrás, cuatro fotos y una tira para llevarse en el acto. Todo pasa en el móvil: la tira no sube a ningún sitio
   si no se pide, y entonces entra en la cámara como una foto más, con su revisión. Ver docs/CAMARA-DE-LA-FIESTA.md */
import {h} from './celebraciones-api.mjs';
import {FONTS,inkOn} from './commerce/invitacion.mjs';
import {archivoDe} from './commerce/camara-fiesta.mjs';
import {revela} from './camara-foto.mjs';
const I=window.RestaurantIdiomas,t=I.t,calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const FOTOS=4;
const A=540,B=405,M=30,G=16,PIE=210,W=A+2*M,H=M+FOTOS*(B+G)-G+PIE;
I.add({'El fotomatón':'The photo booth','Cuatro fotos seguidas. La tira sale en el acto y no gasta tu carrete.':'Four photos in a row. The strip comes out at once and doesn’t use up your film.','Empezar':'Start','Foto {n} de {m}':'Photo {n} of {m}','¡Ya!':'Now!','Parar':'Stop','Preparando la cámara…':'Getting the camera ready…',
  'No tenemos permiso para usar la cámara. Actívalo en los ajustes del navegador.':'We don’t have permission to use the camera. Allow it in your browser settings.','Este móvil no nos deja abrir la cámara aquí.':'This phone won’t let us open the camera here.','Vuestra tira':'Your strip','Está solo en este móvil. Si sales sin guardarla, se pierde.':'It is only on this phone. If you leave without saving it, it is gone.',
  'Color':'Colour','Blanco y negro':'Black and white','Guardar en el móvil':'Save to my phone','Compartir':'Share','Imprimir':'Print','Ponerla en el álbum':'Add it to the album','Gasta una foto de tu carrete. Alguien de la fiesta la revisa antes de que se vea.':'It uses one photo from your film. Someone from the party checks it before it is shown.','Va camino del álbum. Se verá con las demás.':'It is on its way to the album. It will be shown with the rest.','Otra tira':'Another strip','Volver a la cámara':'Back to the camera','Volver':'Back',
  'Tira de cuatro fotos de {f}':'Strip of four photos from {f}','No se ha podido hacer. Prueba otra vez.':'It didn’t work. Try again.','No se ha podido guardar. Prueba otra vez.':'It could not be saved. Try again.','Se ha parado. Empieza cuando quieras.':'It stopped. Start again whenever you like.'});
const lienzo=(w,a)=>Object.assign(document.createElement('canvas'),{width:w,height:a}),espera=ms=>new Promise(ok=>setTimeout(ok,ms));
/* lo que se ve en el marco es lo que sale: mismo recorte y mismo espejo */
function captura(v,espejo){const n=lienzo(A,B),c=n.getContext('2d'),e=Math.max(A/v.videoWidth,B/v.videoHeight),w=v.videoWidth*e,a=v.videoHeight*e;if(espejo){c.translate(A,0);c.scale(-1,1)}c.drawImage(v,(A-w)/2,(B-a)/2,w,a);return n}
/* a mano, porque Safari no tiene filtros en el lienzo */
function gris(c,x,y){const d=c.getImageData(x,y,A,B),p=d.data;for(let i=0;i<p.length;i+=4){const l=.3*p[i]+.59*p[i+1]+.11*p[i+2],v=255/(1+Math.exp(-(l-122)/42));p[i]=v;p[i+1]=v*.985;p[i+2]=v*.95}c.putImageData(d,x,y)}
/* el nombre de la fiesta, en una o dos líneas, tan grande como quepa */
export function rotulo(c,texto,familia,ancho){
  for(let px=54;px>=26;px-=2){c.font=`400 ${px}px ${familia}`;if(c.measureText(texto).width<=ancho)return {px,l:[texto]};if(px>44)continue;const p=texto.split(' '),ancha=l=>Math.max(...l.map(x=>c.measureText(x).width)),l=p.slice(1).map((_,i)=>[p.slice(0,i+1).join(' '),p.slice(i+1).join(' ')]).sort((x,y)=>ancha(x)-ancha(y))[0];if(l&&ancha(l)<=ancho)return {px,l}}
  c.font=`400 26px ${familia}`;const p=[...texto],l=['',''];let k=0;for(const x of p){if(c.measureText(l[k]+x).width>ancho-(k?24:0)){if(k){l[1]+='…';break}k=1}l[k]+=x}return {px:26,l:l.map(x=>x.trim()).filter(Boolean)};
}
export async function compone(fotos,{titulo,fecha,letra,marca,bn}){
  const familia=`"${letra}","Playfair Display",Georgia,serif`;await Promise.race([document.fonts.load(`400 40px "${letra}"`,titulo).catch(()=>{}),espera(1500)]);
  const n=lienzo(W,H),c=n.getContext('2d',{willReadFrequently:true});c.fillStyle='#fbf7ee';c.fillRect(0,0,W,H);
  fotos.forEach((f,i)=>{const y=M+i*(B+G);c.drawImage(f,M,y);if(bn)gris(c,M,y)});
  const y=H-PIE+18,tinta=inkOn(marca);c.fillStyle=marca;c.fillRect(0,y,W,H-y);c.fillStyle=tinta;c.textAlign='center';c.textBaseline='middle';
  const {px,l}=rotulo(c,titulo,familia,W-2*M),medio=y+(H-y)/2-18;l.forEach((x,i)=>c.fillText(x,W/2,medio+(i-(l.length-1)/2)*px*1.12));
  c.font='500 24px "Instrument Sans",system-ui,sans-serif';c.fillText(fecha,W/2,H-34);return n;
}
const blob=n=>new Promise((ok,no)=>n.toBlob(b=>b?ok(b):no(Error('formato')),'image/jpeg',.92));
/* m guarda lo hecho aunque la página se repinte al cambiar de idioma */
export function tira(ctx,{libres,guarda,vuelve,haCamara}){
  const m=ctx.tira??={fotos:[],bn:false,puesta:false},c=ctx.c,marca=c.color||c.brand||'#5b2230';let vivo=true,flujo=null,turno=0,url='';
  const dice=h('p',{class:'ct-dice',role:'status'}),di=x=>{dice.textContent=x},caja=h('section',{class:'ct'}),B_=(k,fn,x={})=>h('button',{type:'button',class:'cb-sec',onclick:fn,...x},t(k));
  const suelta=()=>{turno++;flujo?.getTracks().forEach(x=>x.stop());flujo=null};
  const sale=()=>B_(haCamara()?'Volver a la cámara':'Volver',()=>{ctx.tira=null;vuelve()},{'data-sale':''});
  function cabina(){
    const v=h('video',{autoplay:true,muted:true,playsinline:'','aria-hidden':'true',class:'espejo'}),num=h('b',{class:'ct-num','aria-hidden':'true'}),luces=h('ol',{class:'ct-luces','aria-hidden':'true'},...Array.from({length:FOTOS},()=>h('li',{}))),marco=h('div',{class:'ct-marco'},v,num,h('i',{class:'ct-flash','aria-hidden':'true'})),
      b=h('button',{type:'button',class:'cm-abre','data-empieza':'',disabled:true,onclick:()=>marcha?para():empieza()},t('Empezar'));let marcha=false;
    const quieto=x=>{marcha=false;turno++;num.textContent='';caja.classList.remove('ct-va');b.textContent=t('Empezar');for(const l of luces.children)l.className='';di(x||'')},para=()=>{quieto(t('Se ha parado. Empieza cuando quieras.'))};
    async function empieza(){
      if(!flujo||!v.videoWidth)return;marcha=true;const yo=++turno,hechas=[];caja.classList.add('ct-va');b.textContent=t('Parar');
      try{for(let i=0;i<FOTOS;i++){
        luces.children[i].className='va';di(t('Foto {n} de {m}',{n:i+1,m:FOTOS}));
        for(const k of i?[2,1]:[3,2,1]){num.textContent=String(k);num.classList.remove('late');void num.offsetWidth;num.classList.add('late');await espera(900);if(yo!==turno)return}
        num.textContent='';if(!v.videoWidth)throw Error('sin imagen');hechas.push(captura(v,true));luces.children[i].className='ya';navigator.vibrate?.(18);marco.classList.remove('clic');void marco.offsetWidth;marco.classList.add('clic');await espera(420);if(yo!==turno)return}
        m.fotos=hechas;m.puesta=false;suelta();pinta(true);
      }catch{quieto(t('No se ha podido hacer. Prueba otra vez.'))}
    }
    const sin=k=>{marco.classList.add('sin');marco.replaceChildren(h('p',{},t(k)));b.hidden=true;di('')};
    async function abre(){
      if(!navigator.mediaDevices?.getUserMedia)return sin('Este móvil no nos deja abrir la cámara aquí.');di(t('Preparando la cámara…'));
      try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}}});if(!vivo||document.hidden||m.fotos.length)return s.getTracks().forEach(x=>x.stop());flujo=s;v.srcObject=s;await v.play().catch(()=>{});b.disabled=false;di('')}
      catch(e){if(vivo)sin(e.name==='NotAllowedError'?'No tenemos permiso para usar la cámara. Actívalo en los ajustes del navegador.':'Este móvil no nos deja abrir la cámara aquí.')}
    }
    caja.ojo=()=>{if(document.hidden){if(marcha)para();suelta();v.srcObject=null;b.disabled=true}else if(!flujo&&!marco.classList.contains('sin'))abre()};abre();
    return [h('div',{class:'ct-cabina'},marco,luces),h('div',{class:'ct-lado'},h('p',{class:'cm-fiesta'},c.title),h('h1',{tabIndex:-1},t('El fotomatón')),h('p',{class:'cm-dice'},t('Cuatro fotos seguidas. La tira sale en el acto y no gasta tu carrete.')),b,dice,sale())];
  }
  function hecha(nueva){
    caja.ojo=()=>{};const img=h('img',{class:'ct-tira'+(nueva&&!calma?' sale':''),alt:t('Tira de cuatro fotos de {f}',{f:c.title}),width:String(W),height:String(H)}),fecha=()=>new Date(Date.now()+ctx.desfase).toLocaleDateString(I.lang()==='en'?'en-GB':'es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'long',year:'numeric'});let hoja,file;
    const monta=async()=>{hoja=await compone(m.fotos,{titulo:c.title,fecha:fecha(),letra:FONTS[c.font],marca,bn:m.bn});const b=await blob(hoja);if(!vivo)return;URL.revokeObjectURL(url);url=URL.createObjectURL(b);img.src=url;file=new File([b],`${archivoDe.titulo(c.title)}-tira.jpg`,{type:'image/jpeg'});comparte.hidden=!navigator.canShare?.({files:[file]});for(const x of caja.querySelectorAll('[data-con]'))x.disabled=false};
    const tono=(k,bn)=>h('button',{type:'button','aria-pressed':String(m.bn===bn),onclick:e=>{m.bn=bn;for(const x of e.currentTarget.parentNode.children)x.setAttribute('aria-pressed',String(x===e.currentTarget));monta().catch(fallo)}},t(k)),fallo=()=>di(t('No se ha podido guardar. Prueba otra vez.'));
    const comparte=B_('Compartir',async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')fallo()}},{hidden:true,'data-con':'',disabled:true});
    const album=libres()>0&&!m.puesta?h('div',{class:'ct-album'},B_('Ponerla en el álbum',async e=>{const b=e.currentTarget;b.disabled=true;try{await guarda(await revela(hoja,W,H,'natural'));m.puesta=true;b.parentNode.remove();di(t('Va camino del álbum. Se verá con las demás.'));caja.querySelector('h1')?.focus()}catch{b.disabled=false;fallo()}},{'data-con':'','data-album':'',disabled:true}),h('p',{class:'cm-nota'},t('Gasta una foto de tu carrete. Alguien de la fiesta la revisa antes de que se vea.'))):null;
    monta().catch(()=>di(t('No se ha podido hacer. Prueba otra vez.')));
    return [h('div',{class:'ct-sale'},img),h('div',{class:'ct-lado'},h('p',{class:'cm-fiesta'},c.title),h('h1',{tabIndex:-1},t('Vuestra tira')),h('div',{class:'ct-tono',role:'group'},tono('Color',false),tono('Blanco y negro',true)),
      h('button',{type:'button',class:'cm-abre','data-con':'','data-guarda':'',disabled:true,onclick:()=>{h('a',{href:url,download:file.name}).click()}},t('Guardar en el móvil')),h('div',{class:'cb-fila'},comparte,B_('Imprimir',()=>print(),{'data-con':'','data-imprime':'',disabled:true})),dice,h('p',{class:'cm-nota'},t('Está solo en este móvil. Si sales sin guardarla, se pierde.')),album,h('div',{class:'cb-fila'},B_('Otra tira',()=>{m.fotos=[];m.puesta=false;pinta(true)},{'data-otra':''}),sale()))];
  }
  function pinta(foco){di('');caja.className='ct'+(m.fotos.length?' ct-hecha':'');caja.replaceChildren(...(m.fotos.length?hecha(foco):cabina()));if(foco){scrollTo(0,0);caja.querySelector('h1').focus({preventScroll:true})}}
  const ojo=()=>caja.ojo?.();document.addEventListener('visibilitychange',ojo);pinta();
  return {node:caja,cierra(){vivo=false;suelta();URL.revokeObjectURL(url);document.removeEventListener('visibilitychange',ojo)}};
}
