/* F30 · Recuerdo de la degustación (recuerdo.html?r=<local>, 1/1/2027). Dormido con RECUERDO_TEST. Se llega desde el QR de la mesa.
   El cliente toca lo que ha probado, le pone lo suyo si quiere, lo ve entero y se lo lleva en imágenes.
   · Su permiso es él mismo: todo se hace en su móvil y nada sale de ahí hasta que lo guarda o lo comparte. Ni la foto, ni la frase, ni lo elegido llegan al servidor.
   · Si cambia o quita algo, lo preparado se tira: nunca se entrega una versión con lo que ya ha quitado. Ver docs/RECUERDO-DE-LA-DEGUSTACION.md */
import * as M from './labs/memory-maker/index.mjs';
import {archivos,fondos,imagen,paginas,pinta} from './recuerdo-dibujo.mjs';
import {EN} from './recuerdo-en.mjs';
export const MAX=12;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,FALLO={vacia:'No se ha podido abrir la foto. Prueba con otra.',tipo:'Ese archivo no es una foto.',pesada:'La foto pesa demasiado. Prueba con otra.',enorme:'La foto pesa demasiado. Prueba con otra.',pequena:'La foto es muy pequeña. Prueba con otra.',formato:'Tu navegador no abre este tipo de foto. Haz una captura de pantalla de ella y prueba con la captura.'};
const hoy=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,call=null}={}){
  const I=globalThis.RestaurantIdiomas,t=I.t,q=new URLSearchParams(loc.search),r=q.get('r')||'';I.add(EN);if(q.get('l')==='en')document.documentElement.lang=document.documentElement.dataset.locale='en';
  const h=(k,o={},...n)=>{const e=document.createElement(k);for(const [a,v] of Object.entries(o)){if(v==null||v===false)continue;if(a.startsWith('on'))e.addEventListener(a.slice(2),v);else if(a==='value')e.value=v;else e.setAttribute(a,v===true?'':v)}e.append(...n.flat(3).filter(x=>x!=null&&x!==false));return e};
  root.className='rc';const pide=call||(async b=>(await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,...b})})).json());
  let D=null,marca=null,F=null,foto=null,hechos=null,prepara=false,aviso='',turno=0,reloj,listo=()=>{},malo='';const sel=new Set(),fotos=new Map(),S={nombre:'',fecha:hoy(),frase:''};
  const en=()=>I.lang()==='en',de=(p,k)=>en()&&p.en?.[k]||p[k],voz=h('p',{class:'rc-voz',role:'status'}),di=s=>{voz.textContent='';setTimeout(()=>{voz.textContent=s},50)};
  const cab=()=>[h('div',{class:'rc-cab'},h('h1',{},t('Llévate lo que has probado')),I.picker()),h('p',{class:'rc-sub'},t('Un librito con tus platos, hecho en tu móvil. No se sube nada.'))];
  const nota=(s,otra)=>{const p=()=>root.replaceChildren(...cab(),h('p',{class:'rc-nota',role:'status'},t(s)),...(otra?[h('button',{type:'button',onclick:carga},t('Volver a intentarlo'))]:[]));pintaTodo=p;p()};let pintaTodo=()=>{};I.onChange(()=>pintaTodo());

  /* ── los platos ── */
  const cuenta=h('p',{class:'rc-n'}),G=h('div',{class:'rc-g'}),decimos=()=>{cuenta.textContent=sel.size>=MAX?t('Ya has elegido {n}. Quita uno para cambiarlo.',{n:MAX}):sel.size===1?t('1 elegido'):sel.size?t('{n} elegidos',{n:sel.size}):t('Toca cada plato. Hasta {n}.',{n:MAX})};
  function toca(p,b){if(sel.has(p.id))sel.delete(p.id);else if(sel.size<MAX)sel.add(p.id);else{decimos();return di(cuenta.textContent)}b.setAttribute('aria-pressed',String(sel.has(p.id)));decimos();cambia()}
  function pintaPlatos(){
    const S=new Map();for(const p of D.platos){const s=de(p,'sec')||t('Otros');(S.get(s)||S.set(s,[]).get(s)).push(p)}
    const inicial=p=>h('i',{'aria-hidden':'true'},M.letras(de(p,'name'))[0].toUpperCase());
    G.replaceChildren(...[...S].flatMap(([s,L])=>[h('h3',{},s),h('ul',{},L.map(p=>{const b=h('button',{type:'button','aria-pressed':String(sel.has(p.id)),'data-id':p.id},h('span',{class:'rc-p'},p.foto?h('img',{src:p.foto,alt:'',loading:'lazy',onerror:e=>e.target.replaceWith(inicial(p))}):inicial(p)),h('b',{},de(p,'name')));b.addEventListener('click',()=>toca(p,b));return h('li',{},b)}))]));decimos();
  }
  /* ── lo suyo ── */
  const lo=h('div',{class:'rc-lo'}),entrada=h('input',{type:'file',accept:'image/*',hidden:true,'data-k':'archivo'});
  entrada.addEventListener('change',async()=>{const a=entrada.files[0];entrada.value='';if(!a)return;malo='';try{const n=await M.abre(a);foto?.suelta();foto=n;di(t('Foto puesta.'));cambia()}catch(e){malo=FALLO[e.message]||'No se ha podido abrir la foto. Prueba con otra.'}pintaLo('foto')});
  function pintaLo(foco=''){
    const campo=(k,rot,x)=>h('label',{},t(rot),x),e=(k,o)=>h(k==='frase'?'textarea':'input',{...o,'data-k':k,value:S[k],oninput:v=>{S[k]=v.target.value;cambia()}});
    lo.replaceChildren(h('p',{class:'rc-n'},t('Todo esto es opcional.')),h('div',{class:'rc-dos'},campo('nombre','Nombre para la portada',e('nombre',{type:'text',maxlength:40,placeholder:t('Ana y Luis'),autocomplete:'off'})),campo('fecha','Día',e('fecha',{type:'date'}))),
      campo('frase','Una frase para acordarte',e('frase',{maxlength:160,rows:3,placeholder:t('La chuleta al fuego y la risa de mi padre.')})),
      h('div',{class:'rc-fo'},h('button',{type:'button','data-k':'foto',onclick:()=>entrada.click()},t(foto?'Cambiar la foto':'Añadir una foto vuestra')),foto&&h('button',{type:'button','data-k':'gira',onclick:()=>{foto=M.gira(foto);cambia()}},t('Girar la foto')),foto&&h('button',{type:'button','data-k':'quita',onclick:()=>{foto.suelta();foto=null;cambia();pintaLo('foto');di(t('Foto quitada. Ya no está en tu recuerdo.'))}},t('Quitar la foto'))),
      h('p',{class:'rc-peq'},t('La foto no sale de tu móvil. Si hay alguien más en ella, pregúntale antes.')),malo&&h('p',{class:'rc-mal',role:'alert'},t(malo)));
    if(foco)lo.querySelector(`[data-k="${foco}"]`)?.focus({preventScroll:true});
  }
  /* ── cómo queda ── */
  const ve=h('div',{class:'rc-ve'}),pie=h('div',{class:'rc-pie'});let P=[];
  const fecha=()=>{const [a,m,d]=S.fecha.split('-').map(Number);return d?new Date(a,m-1,d).toLocaleDateString(en()?'en-GB':'es-ES',{day:'numeric',month:'long',year:'numeric'}):''};
  function cambia(){turno++;/* lo que se esté montando ya es viejo */hechos=null;aviso='';clearTimeout(reloj);root.dataset.estado='cambiando';pintaPie();reloj=setTimeout(monta,180)}
  async function monta(){
    const mio=++turno,L=D.platos.filter(p=>sel.has(p.id));await Promise.all(L.filter(p=>!fotos.has(p.id)).map(async p=>fotos.set(p.id,await imagen(p.foto))));F??=await fondos();if(mio!==turno)return;
    P=L.length?paginas({titulo:t('Lo que probamos'),orientativas:t('Fotos orientativas de la carta.'),nombre:M.limpia(S.nombre,40),frase:M.limpia(S.frase,160),fecha:fecha(),foto,platos:L.map(p=>({name:de(p,'name'),short:de(p,'short'),img:fotos.get(p.id),orienta:p.orienta}))},{marca,fondos:F}):[];
    const x=ve.querySelector('.rc-tira')?.scrollLeft||0;
    ve.replaceChildren(P.length?h('div',{class:'rc-tira',tabindex:0,role:'group','aria-label':t('Páginas de tu recuerdo')},P.map((p,i)=>{const c=h('canvas',{role:'img','aria-label':t('Página {n} de {t}',{n:i+1,t:P.length})+': '+p.c.piezas.filter(z=>z.tipo==='texto').map(z=>z.s).join(' ')});pinta(c,p,marca,640);return h('figure',{},c,h('figcaption',{},h('span',{},t('Página {n} de {t}',{n:i+1,t:P.length}))))})):h('p',{class:'rc-nada'},t('Elige un plato y aquí verás tu recuerdo.')));
    const T=ve.querySelector('.rc-tira');if(T)T.scrollLeft=x;root.dataset.estado='visto';pintaPie();listo();
  }
  function pintaPie(){
    const k=pie.contains(document.activeElement)?document.activeElement.dataset.k:'',b=(k,s,f,o={})=>h('button',{type:'button','data-k':k,onclick:f,...o},t(s));
    for(const [i,f] of [...ve.querySelectorAll('figcaption')].entries()){f.querySelector('button')?.remove();if(hechos)f.append(h('button',{type:'button',onclick:()=>{M.descarga(hechos[i]);di(t('Guardado en tus descargas.'))}},t('Guardar esta página')))}
    pie.replaceChildren(...(!sel.size?[]:hechos?[M.puedeCompartir(hechos)?b('comparte','Compartir',comparte,{class:'rc-ok'}):null,b('guarda','Guardar todas',guarda,M.puedeCompartir(hechos)?{}:{class:'rc-ok'})]:[b('prepara',prepara?'Preparándolo…':'Está bien, prepáralo',haz,{class:'rc-ok',disabled:prepara||root.dataset.estado!=='visto'})]).filter(Boolean),...(aviso?[h('p',{},t(aviso))]:[]));
    if(k)(pie.querySelector(`[data-k=${k}]`)||pie.querySelector('button'))?.focus({preventScroll:true});
  }
  async function haz(){
    if(prepara)return;const mio=turno,lo=P;prepara=true;aviso='';pintaPie();let H=null;try{H=await archivos(lo,marca,t('Lo que probamos'))}catch{}
    prepara=false;if(mio!==turno||root.dataset.estado!=='visto')return pintaPie();hechos=H;aviso=H?'Listo. Guárdalo o compártelo con quien quieras.':'No se ha podido preparar. Prueba otra vez.';pintaPie();if(H)pie.querySelector('button')?.focus({preventScroll:true});di(t(aviso));
  }
  async function guarda(){for(const a of hechos){M.descarga(a);await new Promise(r=>setTimeout(r,250))}aviso='Guardado en tus descargas.';pintaPie();di(t(aviso))}
  async function comparte(){if(await M.comparte(hechos)==='fallo'){aviso='No se ha podido compartir. Prueba a guardarlo.';pintaPie();di(t(aviso))}}

  async function carga(){
    nota('Cargando…');let d;try{d=await pide({action:'recuerdo'})}catch{d={}}
    if(!d.ok)return nota(d.reason==='recuerdo'?'Esta página no está disponible.':d.reason==='publicar'?'Aún no hay platos que enseñar.':'Ahora mismo no se puede abrir. Prueba otra vez.',!['recuerdo','publicar'].includes(d.reason));
    if(!d.platos.length)return nota('Aún no hay platos que enseñar.');D=d;marca=M.marcaDe(d.marca,d.marca?.name||'Restaurante');await Promise.all([M.cargaLetra(marca),M.cargaLogo(marca,d.marca?.logo)]);
    pintaTodo=()=>{pintaPlatos();pintaLo();root.replaceChildren(...cab(),h('div',{class:'rc-todo'},h('div',{},h('section',{},h('h2',{},t('Qué has probado')),cuenta,G),h('section',{},h('h2',{},t('Ponle lo tuyo')),lo,entrada)),h('section',{class:'rc-asi'},h('h2',{},t('Así queda')),ve,pie)),voz);cambia()};pintaTodo();
  }
  if(!call&&!UUID.test(r))nota('Esta página no está disponible.');else carga();
  return {get estado(){return {P,hechos,foto}},visto:()=>root.dataset.estado==='visto'?Promise.resolve():new Promise(ok=>{listo=ok})};
}
