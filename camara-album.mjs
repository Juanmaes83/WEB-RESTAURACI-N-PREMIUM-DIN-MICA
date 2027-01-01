/* B22 · El álbum para imprimir: quien revisa elige sus fotos, las ordena en un libro y lo imprime o lo guarda en PDF desde su navegador.
   Solo entran las aprobadas, y la lista se vuelve a pedir antes de imprimir: una foto retirada no sale. Ver docs/CAMARA-DE-LA-FIESTA.md */
import {h} from './celebraciones-api.mjs';
import {ALBUM,muestra,pliegos} from './commerce/camara-fiesta.mjs';
import {FONTS,inkOn} from './commerce/invitacion.mjs';
import {aprobadas} from './camara-rollo.mjs';
const I=window.RestaurantIdiomas,t=I.t,K='fs-camara:album:';
I.add({'Hacer el álbum':'Make the album','El álbum para imprimir':'The album to print','Elige hasta {n} fotos. Entran solo las que se ven.':'Choose up to {n} photos. Only the shown ones can go in.','Elegir unas por mí':'Choose some for me','Vaciar':'Clear','{n} de {m}':'{n} of {m}','Ver el álbum':'See the album','Cambiar las fotos':'Change the photos','Ya van {n}. Quita alguna para poner otra.':'There are {n} already. Remove one to add another.',
  'Hoja {n} de {m}':'Page {n} of {m}','Hojas {a} y {b} de {m}':'Pages {a} and {b} of {m}','Portada':'Cover','Hoja anterior':'Previous page','Hoja siguiente':'Next page','Toca una foto para moverla o quitarla.':'Tap a photo to move or remove it.','Antes':'Earlier','Después':'Later','Sola en su hoja':'Alone on its page','Con otra':'With another','Quitar del álbum':'Remove from the album',
  'Imprimir o guardar en PDF':'Print or save as PDF','Preparando {n} hojas…':'Getting {n} pages ready…','Elige papel A4 y sin márgenes. Son {n} hojas.':'Choose A4 paper with no margins. It is {n} pages.','Alguna foto no ha podido bajar. Prueba otra vez.':'Some photo could not be downloaded. Try again.','{n} se han retirado y ya no están en el álbum.':'{n} were withdrawn and are no longer in the album.','1 se ha retirado y ya no está en el álbum.':'1 was withdrawn and is no longer in the album.',
  'Las fotos son de quien las hizo. Imprímelo para los tuyos; para venderlo o publicarlo, pídeles permiso.':'The photos belong to whoever took them. Print it for your people; to sell or publish it, ask them first.','Las fotos son de':'The photos are by','y de quien prefirió no firmar':'and of those who chose not to sign','Gracias por hacerlas.':'Thank you for taking them.','Tu elección se guarda en este aparato.':'Your choice is kept on this device.','Todavía no hay ninguna aprobada.':'None has been approved yet.'});
const ancha=matchMedia('(min-width:900px)');
/* una hoja, igual en la pantalla y en el papel: todo se mide en anchos de hoja */
function hoja(p,{c,event,alt,toca,sel}){
  if(p.tipo==='portada')return h('div',{class:'cl-pg cl-tapa'},h('div',{},h('b',{},c.title),event?h('span',{},new Date(event+'T12:00:00Z').toLocaleDateString(I.lang()==='en'?'en-GB':'es-ES',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})):null));
  if(p.tipo==='fin')return h('div',{class:'cl-pg cl-fin'},h('div',{},h('p',{},t('Las fotos son de')),h('b',{class:p.autores.join().length>420?'muchos':p.autores.join().length>140?'bastantes':null},p.autores.join(', ')),p.nadie?h('p',{},t('y de quien prefirió no firmar')):null,h('p',{},t('Gracias por hacerlas.'))));
  return h('div',{class:'cl-pg cl-'+p.fotos.length},p.fotos.map(f=>{const i=h('img',{src:f.url||'',alt:alt(f),style:`--r:${f.w/f.h||1.33}`});return toca?h('button',{type:'button','data-foto':f.id,'aria-pressed':String(sel===f.id),onclick:()=>toca(f.id)},i):h('div',{},i)}));
}
export function album(ctx,{hora,alCerrar}){
  const {call,c,id}=ctx,marca=c.color||c.brand||'#5b2230';let todas=[],ids=[],solas=new Set(),vista='elige',en=0,sel='',dice='Buscando las fotos…',datos={},ocupado=false,papel=null,listo=false;
  try{const x=JSON.parse(localStorage.getItem(K+id));if(Array.isArray(x?.ids)){ids=x.ids.slice(0,ALBUM);solas=new Set(x.solas||[])}}catch{}
  const D=h('dialog',{class:'cm-rollo cl','aria-labelledby':'cl-t'}),off=I.onChange(()=>pinta()),alt=f=>f.author?t('Foto de {q}, a las {h}',{q:f.author,h:hora(f.at)}):t('Foto a las {h}',{h:hora(f.at)});
  const quitaPapel=()=>{papel?.forEach(n=>n.remove());papel=null},gira=()=>{if(vista==='libro')pinta()};ancha.addEventListener('change',gira);
  D.addEventListener('close',()=>{off();ancha.removeEventListener('change',gira);quitaPapel();D.remove();alCerrar?.()});
  const guarda=()=>{try{localStorage.setItem(K+id,JSON.stringify({ids,solas:[...solas].filter(x=>ids.includes(x))}))}catch{}},di=(k,v={})=>{dice=k;datos=v;const p=D.querySelector('[data-dice]');if(p)p.textContent=k?t(k,v):''};
  const fotos=()=>{const m=new Map(todas.map(f=>[f.id,f]));return ids.map(x=>m.get(x)).filter(Boolean)},libro=()=>pliegos(fotos(),solas),B=(k,fn,x={})=>h('button',{type:'button',class:'cb-sec',onclick:fn,...x},t(k));
  /* deja en la elección solo lo que sigue aprobado, y dice cuántas se han caído */
  const poda=()=>{const hay=new Set(todas.map(f=>f.id)),n=ids.filter(x=>!hay.has(x)).length;if(n){ids=ids.filter(x=>hay.has(x));guarda()}return n},caidas=n=>n?di(n===1?'1 se ha retirado y ya no está en el álbum.':'{n} se han retirado y ya no están en el álbum.',{n}):di('');
  const minis=new Map(),mini=f=>{if(!minis.has(f.id))minis.set(f.id,h('img',{src:f.url||'',alt:'',loading:'lazy',onerror:e=>{e.target.hidden=true}}));return minis.get(f.id)};
  const pon=f=>{if(ids.includes(f.id))ids=ids.filter(x=>x!==f.id);else if(ids.length>=ALBUM)return di('Ya van {n}. Quita alguna para poner otra.',{n:ALBUM});else{/* entra en su hora, sin deshacer el orden que ya se haya puesto */const l=fotos(),k=l.findIndex(x=>x.at>f.at);ids.splice(k<0?ids.length:k,0,f.id)}dice='';guarda();pinta(`[data-una="${f.id}"]`)};
  /* dónde está una foto: la hoja de la izquierda si se ven dos */
  const par=n=>ancha.matches&&n?n-(n+1)%2:n,donde=x=>par(Math.max(0,libro().findIndex(p=>p.fotos?.some(f=>f.id===x))));
  const mueve=k=>{const i=ids.indexOf(sel),j=i+k;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];guarda();en=donde(sel);pinta(k<0?'[data-antes]':'[data-despues]')};
  const pasa=k=>{const n=libro().length,x=par(en+(ancha.matches&&!(k>0&&en===0)?2*k:k));if(x<0||x>=n)return;en=x;sel='';pinta(k<0?'[data-atras]':'[data-alante]',k)};
  function elige(){
    const n=ids.length;return [h('header',{},h('h2',{id:'cl-t',tabIndex:-1},t('El álbum para imprimir')),h('p',{class:'cm-nota'},t('Elige hasta {n} fotos. Entran solo las que se ven.',{n:ALBUM}),' ',t('Tu elección se guarda en este aparato.')),
        h('div',{class:'cm-rollo-f'},n?B('Vaciar',()=>{ids=[];solas.clear();dice='';guarda();pinta('[data-pormi]')},{'data-vacia':''}):todas.length>1?B('Elegir unas por mí',()=>{ids=muestra(todas,24).map(f=>f.id);dice='';guarda();pinta('[data-vacia]')},{'data-pormi':''}):null)),
      h('div',{class:'cm-rollo-c'},h('ul',{},[...todas].sort((a,b)=>a.at-b.at).map(f=>{const k=ids.indexOf(f.id);return h('li',{},h('button',{type:'button','data-una':f.id,'aria-pressed':String(k>=0),'aria-label':alt(f),onclick:()=>pon(f)},mini(f),k>=0?h('b',{'aria-hidden':'true'},String(k+1)):null))}))),
      h('footer',{},h('p',{'data-dice':'',role:'status'},dice?t(dice,datos):''),h('div',{class:'cb-fila'},h('button',{type:'button',class:'cm-abre','data-libro':'',disabled:!n,onclick:()=>{vista='libro';en=0;sel='';dice='';pinta('h2')}},t('Ver el álbum')),B('Cerrar',()=>D.close(),{'data-cierra':''}),h('span',{class:'cl-van'},t('{n} de {m}',{n,m:ALBUM}))))];
  }
  function abierto(paso){
    const l=libro(),n=l.length;en=par(Math.min(en,n-1));const dos=ancha.matches&&en>0&&en+1<n,i=ids.indexOf(sel),op={c,event:ctx.d.event,alt,sel,toca:x=>{sel=sel===x?'':x;pinta(`[data-foto="${x}"]`)}},sola=sel&&l.find(p=>p.fotos?.some(f=>f.id===sel))?.fotos.length===1;
    const f=fotos()[i],apaisada=f&&f.w>=f.h;
    return [h('header',{},h('h2',{id:'cl-t',tabIndex:-1},c.title),h('p',{class:'cm-nota'},en===0?t('Portada'):dos?t('Hojas {a} y {b} de {m}',{a:en+1,b:en+2,m:n}):t('Hoja {n} de {m}',{n:en+1,m:n}))),
      h('div',{class:'cl-mesa'+(dos?' dos':'')+(paso?paso>0?' va':' viene':'')},hoja(l[en],op),dos?hoja(l[en+1],op):null),
      h('footer',{},h('div',{class:'cb-fila cl-manda'},B('Hoja anterior',()=>pasa(-1),{'data-atras':'',disabled:en===0}),B('Hoja siguiente',()=>pasa(1),{'data-alante':'',disabled:en+(dos?2:1)>=n})),
        sel?h('div',{class:'cb-fila cl-foto',role:'group','aria-label':f?alt(f):''},B('Antes',()=>mueve(-1),{'data-antes':'',disabled:i<1}),B('Después',()=>mueve(1),{'data-despues':'',disabled:i>=ids.length-1}),apaisada&&(!sola||solas.has(sel))?B(solas.has(sel)?'Con otra':'Sola en su hoja',()=>{solas.has(sel)?solas.delete(sel):solas.add(sel);guarda();en=donde(sel);pinta('[data-sola]')},{'data-sola':''}):null,B('Quitar del álbum',()=>{ids=ids.filter(x=>x!==sel);sel='';guarda();if(!ids.length){vista='elige';return pinta('h2')}pinta('h2')},{'data-quita':''})):h('p',{class:'cm-nota cl-pista'},l[en].fotos||dos&&l[en+1].fotos?t('Toca una foto para moverla o quitarla.'):''),
        h('p',{'data-dice':'',role:'status'},dice?t(dice,datos):t('Elige papel A4 y sin márgenes. Son {n} hojas.',{n})),
        h('div',{class:'cb-fila'},h('button',{type:'button',class:'cm-abre','data-imprime':'',disabled:ocupado,onclick:imprime},t('Imprimir o guardar en PDF')),B('Cambiar las fotos',()=>{vista='elige';dice='';pinta('h2')},{'data-cambia':''}),B('Cerrar',()=>D.close(),{'data-cierra':''})),h('p',{class:'cm-nota'},t('Las fotos son de quien las hizo. Imprímelo para los tuyos; para venderlo o publicarlo, pídeles permiso.')))];
  }
  function pinta(foco,paso){
    const arriba=D.querySelector('.cm-rollo-c')?.scrollTop||0;D.dataset.ve=vista;
    D.replaceChildren(...(listo&&!todas.length?[h('header',{},h('h2',{id:'cl-t',tabIndex:-1},t('El álbum para imprimir')),h('p',{class:'cm-nota'},t('Todavía no hay ninguna aprobada.'))),h('div'),h('footer',{},h('div',{class:'cb-fila'},B('Cerrar',()=>D.close(),{'data-cierra':''})))]:vista==='libro'?abierto(paso):elige()));
    const r=D.querySelector('.cm-rollo-c');if(r)r.scrollTop=arriba;if(foco){const x=D.querySelector(foco);(x&&!x.disabled?x:D.querySelector('h2')).focus({preventScroll:true})}
  }
  async function imprime(){
    ocupado=true;dice='Preparando {n} hojas…';datos={n:libro().length};pinta();let nota=null;
    try{
      todas=[...(await aprobadas(call)).values()];const n=poda();if(!ids.length){vista='elige';sel='';ocupado=false;caidas(n);return pinta('h2')}if(!ids.includes(sel))sel='';
      quitaPapel();const op={c,event:ctx.d.event,alt},hojas=h('div',{id:'cl-papel',style:estilo},libro().map(p=>hoja(p,op)));
      /* el papel va aparte y manda sobre los márgenes de la página solo mientras está puesto */
      papel=[h('style',{},'@media print{@page{size:A4 portrait;margin:0}body>*:not(#cl-papel){display:none!important}}'),hojas];document.head.append(papel[0]);document.body.append(hojas);
      await Promise.all([document.fonts.ready,...[...hojas.querySelectorAll('img')].map(i=>i.decode())]);if(!D.open)return;
      ocupado=false;caidas(n);pinta('[data-imprime]');window.print();
    }catch(e){ocupado=false;quitaPapel();if(e.x){D.close();return ctx.fuera(e.x)}dice=e instanceof TypeError?'No hay conexión. Prueba otra vez.':'Alguna foto no ha podido bajar. Prueba otra vez.';datos={};pinta('[data-imprime]')}
  }
  D.addEventListener('keydown',e=>{if(vista==='libro'&&!ocupado&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();pasa(e.key==='ArrowLeft'?-1:1)}});
  const estilo=`--marca:${marca};--sobre-marca:${inkOn(marca)};--letra:"${FONTS[c.font]}"`;D.setAttribute('style',estilo);D.style.setProperty('--tit',getComputedStyle(ctx.main).getPropertyValue('--tit'));pinta();document.body.append(D);D.showModal();D.querySelector('h2').focus();
  aprobadas(call).then(m=>{todas=[...m.values()];listo=true;caidas(poda());if(D.open)pinta('h2')}).catch(e=>{if(e.x){D.close();ctx.fuera(e.x)}else di('No hay conexión. Prueba otra vez.')});
}
