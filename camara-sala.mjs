/* B40 · La galería en vivo, para la tele o el proyector de la sala. Usa el enlace de los invitados con «vista=sala».
   Antes de la hora: cuánto falta y el QR. Después: las aprobadas, de una en una; una recién aprobada pasa la primera y una retirada se quita sola.
   Si se pierde la conexión un minuto deja de enseñar fotos: podría haberse retirado alguna. Ver docs/CAMARA-DE-LA-FIESTA.md */
import {h} from './celebraciones-api.mjs';
import {falta,PAGINA} from './commerce/camara-fiesta.mjs';
const I=window.RestaurantIdiomas,t=I.t,q=new URLSearchParams(location.search);
I.add({'Haz fotos con tu móvil':'Take photos with your phone','Escanea y tendrás {n} fotos. Aquí se verán todas a la vez.':'Scan and you get {n} photos. They will all be shown here at once.','Las fotos se revelan en':'Photos are developed in','Pásalas a tu móvil':'Get them on your phone','Escanea para verlas y guardarlas.':'Scan to see them and save them.','Aún no hay fotos aprobadas.':'No approved photos yet.','Saldrán aquí solas.':'They will appear here on their own.','Recién llegada':'Just in',
  'Sin conexión':'No connection','Las fotos vuelven solas en cuanto haya red.':'The photos come back on their own as soon as there is a network.','Parar':'Stop','Seguir':'Continue','Pantalla completa':'Full screen','Salir de pantalla completa':'Exit full screen','QR para abrir la cámara de la fiesta':'QR to open the party camera','Foto de {q}, a las {h}':'Photo by {q}, at {h}','Foto a las {h}':'Photo at {h}'});
const need=(src,key)=>new Promise((ok,no)=>{if(window[key])return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
/* el mismo enlace, sin la vista: es el que ya está en las tarjetas de las mesas */
const enlace=()=>{const u=new URL(location.href);u.searchParams.delete('vista');return u.href};
async function codigo(){
  await need('./vendor/qrcode-generator.js','qrcode');const g=window.qrcode(0,'M');g.addData(enlace());g.make();const n=g.getModuleCount(),c=document.createElement('canvas'),k=8,x=c.getContext('2d');c.width=c.height=(n+8)*k;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.width);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let s=0;s<n;s++)if(g.isDark(r,s))x.fillRect((s+4)*k,(r+4)*k,k,k);return c.toDataURL('image/png');
}
export function sala(ctx,{hora}){
  const {main,c,call}=ctx,seg=(k,n)=>ctx.demo&&Number(q.get(k))||n,CADA=seg('cada',15),PASO=seg('paso',8),CORTE=seg('corte',60);
  let d=ctx.d,fotos=[],ya=new Set(),nuevas=[],primera=true,actual='',parada=false,visto=Date.now(),qr='',vista='',rep=0,luz=null,fin=false,pidiendo=false,paso=0,turno=0,lugar=0;
  const caja=new Map(),ahora=()=>Date.now()+ctx.desfase,etiqueta=f=>f.author?t('Foto de {q}, a las {h}',{q:f.author,h:hora(f.at)}):t('Foto a las {h}',{h:hora(f.at)});
  /* ── lo que hay ahora ── */
  async function todas(){const m=new Map();for(let o=0;o<4800;o+=PAGINA){const x=await call('camaraAlbum',{offset:o});if(!x.ok)throw Object.assign(new Error('album'),{x});for(const f of x.photos)if(f.status==='yes')m.set(f.id,f);if(x.photos.length<PAGINA)break}return [...m.values()]}
  async function mira(){
    if(pidiendo||fin)return;pidiendo=true;
    try{
      if(!d.revealed){const x=await call('camaraVer');if(!x.ok)throw Object.assign(new Error('ver'),{x});ctx.desfase=x.now-Date.now();d=x}
      if(d.revealed){const l=await todas(),estan=new Set(l.map(f=>f.id));
        if(!primera)for(const f of l)if(!ya.has(f.id))nuevas.push(f.id);primera=false;ya=estan;nuevas=nuevas.filter(i=>estan.has(i));fotos=l;for(const i of caja.keys())if(!estan.has(i))caja.delete(i)}
      visto=Date.now();
    }catch(e){if(e.x&&e.x.reason!=='hidden'&&e.x.status!==429){fin=true;clearTimeout(rep);clearTimeout(paso);luz?.release?.().catch(()=>{});ctx.fuera(e.x);return}}
    finally{pidiendo=false}
    /* con muchas fotos se pregunta algo menos: son varias páginas cada vez */
    clearTimeout(rep);if(!fin){rep=setTimeout(mira,1e3*CADA*Math.max(1,Math.ceil(fotos.length/PAGINA/2)));pinta()}
  }
  /* ── la foto que toca ── */
  const una=f=>{if(!caja.has(f.id)){const i=h('img',{src:f.url||'',alt:''});i.addEventListener('error',()=>{caja.delete(f.id)});caja.set(f.id,i)}return caja.get(f.id)};
  function siguiente(s=1){
    if(!fotos.length)return '';while(nuevas.length&&s>0){const i=nuevas.shift();if(ya.has(i))return i}
    const k=fotos.findIndex(f=>f.id===actual);lugar=k<0?Math.min(lugar,fotos.length-1):(k+s+fotos.length)%fotos.length;return fotos[lugar].id;
  }
  async function avanza(s=1){
    clearTimeout(paso);if(fin)return;const mio=++turno;
    for(let n=0;n<Math.min(6,fotos.length);n++){
      const id=siguiente(n&&!s?1:s),f=fotos.find(x=>x.id===id);if(!f)break;
      try{const i=una(f);await i.decode();if(mio!==turno||fin)return;if(!ya.has(id))continue;actual=id;const nueva=recien.delete(id);cambia(f,nueva);break}
      catch{if(mio!==turno)return;caja.delete(id);actual=id}
    }
    if(!parada&&mio===turno)paso=setTimeout(avanza,PASO*1e3);
  }
  const recien=new Set(),apunta=()=>{for(const i of nuevas)recien.add(i)};
  function cambia(f,nueva){
    const m=main.querySelector('.cs-foto');if(!m)return;const i=una(f).cloneNode();i.alt=etiqueta(f);i.className='cs-entra';m.style.setProperty('--r',String(f.w/f.h||1.33));m.replaceChildren(i);
    main.querySelector('.cs-pie').replaceChildren(h('strong',{},f.author||''),h('span',{},hora(f.at)),nueva?h('b',{},t('Recién llegada')):'');tira();
  }
  /* la tira de película: la que se ve y las que la rodean */
  function tira(){
    const u=main.querySelector('.cs-tira');if(!u)return;u.parentNode.classList.toggle('cs-pocas',fotos.length<3);const k=Math.max(0,fotos.findIndex(f=>f.id===actual)),n=Math.min(9,fotos.length),desde=Math.max(0,Math.min(k-4,fotos.length-n)),v=fotos.slice(desde,desde+n);
    u.replaceChildren(...v.map((f,i)=>h('li',{class:f.id===actual?'es':''},una(f),h('span',{},String(desde+i+1)))));
    const cerca=new Set(v.map(f=>f.id));for(const i of caja.keys())if(!cerca.has(i)&&i!==actual)caja.delete(i);
  }
  /* ── las tres caras ── */
  const cartel=(tit,txt)=>h('div',{class:'cs-qr'},qr?h('img',{src:qr,alt:t('QR para abrir la cámara de la fiesta')}):null,h('div',{},h('p',{class:'cs-qr-t'},t(tit)),h('p',{},txt)));
  const cifras=()=>falta(d.reveal-ahora()).map(([k,n])=>h('span',{},t(`{n} ${k==='m'?'min':k}`,{n})));
  const barra=()=>{const b=h('div',{class:'cs-manda'});const pon=()=>b.replaceChildren(...(vista==='fotos'?[h('button',{type:'button','data-para':'',onclick:()=>{parada=!parada;clearTimeout(paso);if(!parada)avanza();pon();b.querySelector('[data-para]').focus()}},t(parada?'Seguir':'Parar'))]:[]),...(document.documentElement.requestFullscreen?[h('button',{type:'button','data-entera':'',onclick:async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{}}},t(document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'))]:[]),I.picker());pon();b.pon=pon;return b};
  let mandos=null;
  function pinta(otra){
    if(fin)return;const antes=vista,v=Date.now()-visto>CORTE*1e3?'corte':!d.revealed?'espera':fotos.length?'fotos':'vacia';
    if(v===antes&&!otra){if(v==='fotos'){apunta();if(!ya.has(actual)){main.querySelector('.cs-foto')?.replaceChildren();main.querySelector('.cs-pie')?.replaceChildren();avanza(0)}else tira()}else if(v==='espera')main.querySelector('.cs-reloj')?.replaceChildren(...cifras());return}
    vista=v;document.body.dataset.vista='sala-'+v;clearTimeout(paso);const cab=h('p',{class:'cs-fiesta'},c.title);mandos=barra();
    const cara={corte:()=>h('div',{class:'cs-aviso'},cab,h('h1',{},t('Sin conexión')),h('p',{},t('Las fotos vuelven solas en cuanto haya red.'))),
      vacia:()=>h('div',{class:'cs-aviso'},cab,h('h1',{},t('Aún no hay fotos aprobadas.')),h('p',{},t('Saldrán aquí solas.')),cartel('Pásalas a tu móvil',t('Escanea para verlas y guardarlas.'))),
      espera:()=>h('div',{class:'cs-espera'},h('div',{},cab,h('h1',{},t('Las fotos se revelan en')),h('div',{class:'cs-reloj',role:'timer'},...cifras())),d.can?cartel('Haz fotos con tu móvil',t('Escanea y tendrás {n} fotos. Aquí se verán todas a la vez.',{n:d.shots})):null),
      fotos:()=>h('div',{class:'cs-fotos'},h('div',{class:'cs-foto'}),h('aside',{},h('h1',{class:'cs-fiesta'},c.title),h('p',{class:'cs-pie'}),cartel('Pásalas a tu móvil',t('Escanea para verlas y guardarlas.'))),h('ol',{class:'cs-tira','aria-hidden':'true'}))}[v]();
    main.replaceChildren(h('section',{class:'cs'},cara,mandos));
    if(v==='fotos'){const f=fotos.find(x=>x.id===actual);if(f){cambia(f);if(!parada)paso=setTimeout(avanza,PASO*1e3)}else avanza(0)}
  }
  /* los mandos se esconden solos; con el ratón, un toque o el teclado, vuelven */
  let calla=0;const muestra=()=>{main.classList.add('cs-manos');clearTimeout(calla);calla=setTimeout(()=>main.classList.remove('cs-manos'),5e3)};
  for(const e of ['pointermove','pointerdown','keydown'])addEventListener(e,muestra);
  addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s&&vista==='fotos')avanza(s)});
  document.addEventListener('fullscreenchange',()=>mandos?.pon());
  const enciende=async()=>{try{if(!document.hidden)luz=await navigator.wakeLock?.request('screen')}catch{}};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){enciende();mira()}});addEventListener('online',mira);
  setInterval(()=>{if(fin)return;if(!d.revealed&&ahora()>=d.reveal)mira();pinta()},1e3);
  I.onChange(()=>{const a=document.activeElement?.dataset?.idioma;pinta(true);if(a)main.querySelector(`[data-idioma=${a}]`)?.focus();muestra()});
  codigo().then(x=>{qr=x;pinta(true)}).catch(()=>{});muestra();enciende();pinta();mira();
}
