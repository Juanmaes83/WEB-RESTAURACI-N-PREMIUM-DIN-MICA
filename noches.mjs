/* Próximas noches. noches.html?r=<local>[&noche=<id>][&web=1] · o ?ensayo=1, con noches inventadas.
   Una cartelera con las noches PUBLICADAS del local y, al entrar en una, su cartel: día, programa y los platos de esa noche.
   No reserva, no cobra y no pide datos: «Reservar mesa» lleva a la reserva de siempre, si el local la tiene abierta. Solo textContent.
   Dormido o sin permiso, va a la carta. Ver docs/PROXIMAS-NOCHES.md */
import {poster} from './labs/campanas-eventos/engine.mjs';
import {cartel} from './noches-cartel.mjs';
import {vestirPagina,barra} from './experiencias-marca.mjs';
import {normalize,palette} from './marca-datos.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,NIL='00000000-0000-4000-8000-000000000000';
export const EN={'Próximas noches':'Coming up','Noches especiales de la casa. Elige una y mira qué hay.':'Special nights at our place. Pick one and see what’s on.','Ver la carta':'See the menu','Todas las noches':'All nights','Volver a intentarlo':'Try again','Cargando…':'Loading…',
  'Este enlace no es válido. Pide ayuda al personal.':'This link is not valid. Please ask the staff.','No se pudieron abrir las noches. Vuelve a intentarlo.':'The nights could not be opened. Please try again.','Ahora mismo no hay ninguna noche anunciada. La carta te espera.':'There are no nights announced right now. The menu is waiting for you.','Esa noche ya no está. Mira las que vienen.':'That night is no longer listed. Have a look at what’s coming up.',
  'Enlace copiado. Pégalo donde quieras.':'Link copied. Paste it wherever you like.','No se pudo copiar. El enlace es el de esta página.':'It could not be copied. The link is the address of this page.','Esto es un ensayo: aquí se abriría la web de tu local.':'This is a rehearsal: your restaurant’s website would open here.','Ese plato se acaba de agotar.':'That dish has just sold out.',
  'Hoy':'Today','Ahora':'Now','Completo':'Sold out'};
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}n.append(...kids.flat().filter(x=>x!=null&&x!==false));return n};
const ESTADO={hoy:'Hoy',ahora:'Ahora',completo:'Completo'};

export async function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,hist=history}={}){
  const I=window.RestaurantIdiomas,t=I.t,html=document.documentElement,q=new URLSearchParams(loc.search),ensayo=q.get('ensayo')==='1',r=ensayo?NIL:q.get('r')||'';I.add(EN);
  const marca=s=>{html.dataset.experiencias=s},enc=encodeURIComponent(r),cartaUrl=(plato='')=>`/?restaurantSite=${enc}&carta=lectura${plato?'&plato='+encodeURIComponent(plato):''}`;
  const casa=()=>ensayo?null:h('a',{class:'ex-b',href:cartaUrl()},t('Ver la carta'));
  let redibuja=()=>{},cerrar=null,D=null;I.onChange(()=>{document.title=t('Próximas noches');if(!cerrar)redibuja()});document.title=t('Próximas noches');
  const aviso=(texto,...mas)=>{redibuja=()=>root.replaceChildren(h('div',{class:'ex-aviso'},I.picker(),h('p',{role:'status'},t(texto)),...mas.map(f=>f())));redibuja()};
  if(!UUID.test(r)){aviso('Este enlace no es válido. Pide ayuda al personal.');marca('invalid');return null}
  const pide=async()=>{const x=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'noches'})}),d=await x.json().catch(()=>({}));
    if(ensayo&&d.enabled===true)Object.assign(d,await (await import('./noches-demo.mjs')).demo());return {status:x.status,...d}};
  marca('checking');try{D=await pide()}catch{}
  if(D&&(D.enabled===false||D.status===404)){marca('asleep');loc.replace?.(ensayo?'/':cartaUrl());return null}
  if(!D?.ok){aviso('No se pudieron abrir las noches. Vuelve a intentarlo.',()=>h('button',{class:'ex-b',type:'button',onclick:()=>start({root,loc,fetchImpl,hist})},t('Volver a intentarlo')),casa);marca('error');return null}
  vestirPagina(D.marca);
  if(D.marca){const p=palette(normalize({...D.marca,fontDisplay:D.marca.font},{tone:D.marca.tone}));for(const [k,v] of [['--no-c',p.brand],['--no-on',p.onBrand],['--no-campo',p.field]])html.style.setProperty(k,v)}

  const url=id=>{const u=new URL(loc.href);id?u.searchParams.set('noche',id):u.searchParams.delete('noche');return u.pathname+u.search},apunta=id=>{try{hist.pushState({noche:id},'',url(id))}catch{}};
  const fecha=(e,o)=>new Intl.DateTimeFormat(I.lang()==='en'?'en-GB':'es-ES',{timeZone:e.zona,...o}).format(new Date(e.fecha));
  const vivas=()=>D.noches.filter(e=>poster(e).state!=='terminado');
  function tarjeta(e){
    const s=poster(e).state,foto=h('span',{class:'no-foto'});if(e.image){const m=h('img',{alt:'',decoding:'async'});m.onerror=()=>m.remove();m.src=e.image;foto.append(m)}
    return h('li',{},h('button',{class:'no-c',type:'button','data-noche':e.id,onclick:()=>{apunta(e.id);abre(e.id)}},foto,ESTADO[s]?h('span',{class:'no-est'},t(ESTADO[s])):null,
      h('span',{class:'no-txt'},h('span',{class:'no-dia'},fecha(e,{day:'numeric'}),h('small',{},fecha(e,{month:'short'}).replace('.',''))),h('b',{},e[I.lang()==='en'?'en':'es']),h('span',{class:'no-hora'},`${fecha(e,{weekday:'long'})}, ${fecha(e,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}`))));
  }
  function cartelera(foco,dice=''){
    cerrar?.();cerrar=null;const L=vivas();if(!L.length){aviso('Ahora mismo no hay ninguna noche anunciada. La carta te espera.',casa);marca('empty');return}
    redibuja=()=>root.replaceChildren(h('header',{class:'ex-cab'},D.name?h('p',{class:'ex-casa'},D.name):null,I.picker()),h('h1',{tabindex:'-1'},t('Próximas noches')),h('p',{},t('Noches especiales de la casa. Elige una y mira qué hay.')),h('p',{class:'ex-dice',role:'status'},dice?t(dice):''),h('ul',{class:'no-lista'},L.map(tarjeta)),h('div',{class:'ex-pie'},casa()));
    redibuja();marca('portada');if(foco)(root.querySelector(`[data-noche="${CSS.escape(foco)}"]`)||root.querySelector('h1')).focus()
  }
  function abre(id){
    const L=vivas(),e=L.find(x=>x.id===id);if(!e)return cartelera('',id?'Esa noche ya no está. Mira las que vienen.':'');
    cerrar?.();const sitio=h('div',{class:'ex-sitio'}),dice=h('p',{role:'status'}),mas=L.length===1?casa():h('button',{class:'ex-b',type:'button','data-mas':'',onclick:()=>{try{hist.pushState({},'',url(''))}catch{}cartelera(id)}},t('Todas las noches'));
    const arriba=h('div',{class:'ex-barra'},mas,dice);if(D.marca)for(const [k,v] of Object.entries(barra(D.marca)))arriba.style.setProperty(k,v);root.replaceChildren(arriba,sitio);marca('jugando');window.scrollTo(0,0);
    const onAction=async({action,ids})=>{
      dice.textContent='';
      if(action==='compartir'){
        const u=new URL(url(id),loc.href);u.searchParams.delete('web');const lang=I.lang()==='en'?'en':'es';
        if(navigator.share){try{await navigator.share({title:e[lang],url:u.href});return}catch(x){if(x?.name==='AbortError')return}}
        try{await navigator.clipboard.writeText(u.href);dice.textContent=t('Enlace copiado. Pégalo donde quieras.')}catch{dice.textContent=t('No se pudo copiar. El enlace es el de esta página.')}return;
      }
      if(ensayo){dice.textContent=t('Esto es un ensayo: aquí se abriría la web de tu local.');return}
      if(action==='reservar'){loc.assign(`/reservar.html?r=${enc}&n=${encodeURIComponent(D.name||'')}&web=1`);return}
      loc.assign(cartaUrl(ids.length===1?ids[0]:''));
    };
    try{
      const fin=cartel(sitio,{evento:e,menu:D.menu||[],marca:D.marca,lang:I.lang(),brand:D.name||'',onAction,
        eventActions:[...(D.reservar?[{id:'reservar',es:'Reservar mesa',en:'Book a table'}]:[]),{id:'compartir',es:'Compartir',en:'Share',siCompleto:true}],
        actions:[{id:'carta',es:'Ver la carta',en:'See the menu',siCompleto:true}]});
      const seccion=sitio.firstElementChild?.shadowRoot?.querySelector('section'),ojo=seccion&&new MutationObserver(()=>{const l=seccion.lang;if(l&&l!==I.lang()){html.lang=html.dataset.locale=l;if(mas?.tagName==='BUTTON')mas.textContent=t('Todas las noches',null,l)}});ojo?.observe(seccion,{attributes:true,attributeFilter:['lang']});
      cerrar=()=>{ojo?.disconnect();fin?.()};
    }catch(x){console.error('[noches]',x);cerrar=null;cartelera('','No se pudieron abrir las noches. Vuelve a intentarlo.')}
  }
  /* con una sola noche se entra directamente en su cartel */
  const segunUrl=()=>{const id=new URLSearchParams(loc.search).get('noche'),L=vivas();return id?abre(id):L.length===1?abre(L[0].id):cartelera()};
  window.addEventListener('popstate',segunUrl);segunUrl();
  return {datos:()=>D};
}
