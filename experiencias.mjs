/* Juegos con tu carta. experiencias.html?r=<local>[&c=<código de mesa>][&juego=<id>][&web=1] · o ?ensayo=1, con una carta inventada.
   Los juegos son los de Codex (labs/): aquí se elige uno, se le da la carta PUBLICADA y se lleva al cliente a la carta, a la tienda o a su mesa.
   Antes de salir hacia un plato se vuelve a preguntar: si se ha agotado mientras jugaba, se dice y no se manda a un sitio que falla.
   No guarda nada, no pide y no paga. Solo textContent. Dormido o sin permiso, va a la carta. Ver docs/JUEGOS-CON-TU-CARTA.md */
import {JUEGOS,opciones} from './commerce/experiencias.mjs';
import {normalize,palette} from './marca-datos.mjs';
import {vestir,vestirPagina,barra} from './experiencias-marca.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,CODE=/^[0-9a-f]{16}$/,NIL='00000000-0000-4000-8000-000000000000';
const MODULO={EX01:['chef-mentalista/chef','mountChef'],EX02:['oraculo/oracle','mountOracle'],EX03:['numero-imposible/portal','mountPortal'],EX04:['cuadrado-magico/square','mountSquare'],EX05:['plato-ideal/index','mount'],EX07:['muro-detective/index','mount'],EX13:['portada-noche/index','mount']};
export const EN={'Juega con la carta':'Play with the menu','Elige un juego. Casi todos acaban en un plato de la casa.':'Pick a game. Most of them end in one of our dishes.','Ver la carta':'See the menu','Volver a tu mesa':'Back to your table','Más juegos':'More games','Volver a intentarlo':'Try again','Cargando…':'Loading…',
  'Este enlace no es válido. Pide ayuda al personal.':'This link is not valid. Please ask the staff.','No se pudieron abrir los juegos. Vuelve a intentarlo.':'The games could not be opened. Please try again.','Ahora mismo no hay juegos. La carta te espera.':'There are no games right now. The menu is waiting for you.','No se pudo abrir este juego. Prueba con otro.':'This game could not be opened. Try another one.',
  'Ese plato se acaba de agotar. Juega otra vez y sale otro.':'That dish has just sold out. Play again and another will come out.','Esto es un ensayo: aquí se abriría la carta de tu local.':'This is a rehearsal: your restaurant’s menu would open here.',
  'El chef te lee la mente':'The chef reads your mind','Piensa en un plato. El chef lo adivina.':'Think of a dish. The chef guesses it.','El oráculo':'The oracle','Elige una carta y te toca un plato de la casa.':'Pick a card and you get one of our dishes.','El número imposible':'The impossible number','Piensa tres cifras. El chef ya sabía el resultado.':'Think of three digits. The chef already knew the result.',
  'El cuadrado mágico':'The magic square','Di un año o tu mesa y todas las filas suman eso.':'Say a year or your table and every row adds up to it.','Tu plato ideal':'Your ideal dish','Tres preguntas y tres platos para ti.':'Three questions and three dishes for you.','El ingrediente secreto':'The secret ingredient','Tres pistas para descubrir qué lleva un plato.':'Three clues to find out what is in a dish.',
  'Tu menú sorpresa':'Your surprise menu','Tres montones, tres cartas y sale tu menú.':'Three piles, three cards and there is your menu.','Tu número es tu menú':'Your number is your menu','Tres cifras cualesquiera deciden qué comes.':'Any three digits decide what you eat.','Diez menús en un cuadrado':'Ten menus in a square','Dieciséis platos. Cada línea es un menú.':'Sixteen dishes. Each line is a menu.','La portada de tu noche':'Your night on the cover','Pon una foto de tu mesa y llévate vuestra portada.':'Add a photo from your table and take your cover home.'};
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}n.append(...kids.flat().filter(x=>x!=null&&x!==false));return n};

export async function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,hist=history}={}){
  const I=window.RestaurantIdiomas,t=I.t,html=document.documentElement,q=new URLSearchParams(loc.search),ensayo=q.get('ensayo')==='1',r=ensayo?NIL:q.get('r')||'',code=CODE.test(q.get('c')||'')?q.get('c'):'';I.add(EN);
  const marca=s=>{html.dataset.experiencias=s},enc=encodeURIComponent(r),cartaUrl=(plato='')=>`/?restaurantSite=${enc}&carta=lectura${plato?'&plato='+encodeURIComponent(plato):''}`;
  const casa=()=>ensayo?null:code?h('a',{class:'ex-b',href:`/mesa.html?r=${enc}&c=${code}`},t('Volver a tu mesa')):h('a',{class:'ex-b',href:cartaUrl()},t('Ver la carta'));
  let redibuja=()=>{},cerrar=null,D=null;I.onChange(()=>{document.title=t('Juega con la carta');if(!cerrar)redibuja()});document.title=t('Juega con la carta');
  const aviso=(texto,...mas)=>{redibuja=()=>root.replaceChildren(h('div',{class:'ex-aviso'},I.picker(),h('p',{role:'status'},t(texto)),...mas.map(f=>f())));redibuja()};
  if(!UUID.test(r)){aviso('Este enlace no es válido. Pide ayuda al personal.');marca('invalid');return null}
  const pide=async()=>{const x=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'experiencias'})}),d=await x.json().catch(()=>({}));
    if(ensayo&&d.enabled===true)Object.assign(d,await (await import('./experiencias-demo.mjs')).demo(d));return {status:x.status,...d}};
  marca('checking');try{D=await pide()}catch{}
  if(D&&(D.enabled===false||D.status===404)){marca('asleep');loc.replace?.(ensayo?'/':cartaUrl());return null}
  if(!D?.ok){aviso('No se pudieron abrir los juegos. Vuelve a intentarlo.',()=>h('button',{class:'ex-b',type:'button',onclick:()=>start({root,loc,fetchImpl,hist})},t('Volver a intentarlo')),casa);marca('error');return null}

  vestirPagina(D.marca);
  const lista=()=>JUEGOS.filter(j=>D.juegos.includes(j.id));
  /* cada juego enseña platos distintos de la carta; el detective no enseña el suyo, que sería una pista */
  const abanico=(j,i)=>{const l=D.menu.filter(d=>d.image&&!(j.id==='detective'&&d.id===D.ajustes.caso.dishId)),f=h('span',{class:'ex-fan','aria-hidden':'true'});for(let k=0;k<Math.min(3,l.length);k++){const m=h('img',{alt:'',decoding:'async',loading:'lazy'});m.onerror=()=>m.remove();m.src=l[(i*3+k)%l.length].image;f.append(m)}return f};
  /* la portada no enseña platos: enseña la revista del local, con su nombre, sus colores y su letra */
  const revista=()=>{const m=D.marca||{},p=palette(normalize(m,{tone:m.tone}),'oscuro'),s=h('span',{class:'ex-rev','aria-hidden':'true'},h('i'),h('em',{},D.name||''));for(const [k,v] of [['--r-bg',p.bg],['--r-fg',p.fg],['--r-c',p.brand]])s.style.setProperty(k,v);return s};
  function portada(foco){
    cerrar?.();cerrar=null;const L=lista();
    if(!L.length){aviso('Ahora mismo no hay juegos. La carta te espera.',casa);marca('empty');return}
    redibuja=()=>root.replaceChildren(h('header',{class:'ex-cab'},D.name?h('p',{class:'ex-casa'},D.name):null,I.picker()),h('h1',{tabindex:'-1'},t('Juega con la carta')),h('p',{},t('Elige un juego. Casi todos acaban en un plato de la casa.')),h('p',{class:'ex-dice',role:'status'}),
      h('ul',{class:'ex-lista'},L.map((j,i)=>h('li',{},h('button',{class:'ex-j',type:'button','data-juego':j.id,onclick:()=>{apunta(j.id);juega(j.id)}},j.id==='portada'?revista():abanico(j,i),h('span',{},h('b',{},t(j.nombre)),h('small',{},t(j.frase))))))),h('div',{class:'ex-pie'},casa()));
    redibuja();marca('portada');if(foco){const b=root.querySelector(`[data-juego="${foco}"]`)||root.querySelector('h1');b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
  }
  /* Safari deja de apuntar pasos en el historial a los 100: se juega igual */
  const url=id=>{const u=new URL(loc.href);id?u.searchParams.set('juego',id):u.searchParams.delete('juego');return u.pathname+u.search},apunta=id=>{try{hist.pushState({juego:id},'',url(id))}catch{}};
  let turno=0;
  async function juega(id){
    const j=JUEGOS.find(x=>x.id===id),mio=++turno;if(!j||!D.juegos.includes(id))return portada();
    cerrar?.();const sitio=h('div',{class:'ex-sitio'}),dice=h('p',{role:'status'}),uno=lista().length===1;
    const mas=uno?casa():h('button',{class:'ex-b',type:'button','data-mas':'',onclick:()=>{turno++;try{hist.pushState({},'',url(''))}catch{}portada(id)}},t('Más juegos'));if(mas)mas.dataset.mas='';
    const arriba=h('div',{class:'ex-barra'},mas,dice);if(D.marca)for(const [k,v] of Object.entries(barra(D.marca,id==='portada'&&D.marca.tone==='claro')))arriba.style.setProperty(k,v);root.replaceChildren(arriba,sitio);marca('jugando');cerrar=()=>{};window.scrollTo(0,0);
    const suya=id==='portada',acciones=suya?[code?{id:'mesa',es:'Volver a tu mesa',en:'Back to your table'}:{id:'carta',es:'Ver la carta',en:'See the menu'}]:[...(D.tienda&&!code?[{id:'pedir',es:'Pedirlo ahora',en:'Order it now'}]:[]),{id:'carta',es:'Ver en la carta',en:'See on the menu'}];
    const onAction=async({action,ids})=>{
      dice.textContent='';if(suya&&!ensayo){loc.assign(action==='mesa'?`/mesa.html?r=${enc}&c=${code}`:cartaUrl());return}
      const ahora=await pide();if(!ahora.ok||!ahora.enabled)throw Error('sin respuesta');
      if(ids.some(x=>!ahora.menu.some(d=>d.id===x))){D=ahora;await juega(id);const s=root.querySelector('.ex-barra p,.ex-dice');if(s)s.textContent=t('Ese plato se acaba de agotar. Juega otra vez y sale otro.');return}
      if(ensayo){dice.textContent=t('Esto es un ensayo: aquí se abriría la carta de tu local.');return}
      loc.assign(action==='pedir'?`/?restaurantSite=${enc}&tienda=1`:cartaUrl(ids[0]));
    };
    try{
      const [ruta,fn]=MODULO[j.ex],m=await import(`./labs/${ruta}.mjs`);if(mio!==turno)return;
      const fin=m[fn](sitio,{...opciones(id,D,{lang:I.lang(),brand:D.name||''}),...(suya&&!ensayo?{enlace:new URL('/?restaurantSite='+enc,loc.href).href}:{}),actions:acciones,onAction});
      if(!suya)vestir(sitio,D.marca);
      /* cada juego lleva su propio cambio de idioma: al salir, la página sigue en el que se ha elegido dentro */
      const seccion=sitio.firstElementChild?.shadowRoot?.querySelector('section'),ojo=seccion&&new MutationObserver(()=>{const l=seccion.lang;if(l&&l!==I.lang()){html.lang=html.dataset.locale=l;if(mas?.tagName==='BUTTON')mas.textContent=t('Más juegos',null,l)}});ojo?.observe(seccion,{attributes:true,attributeFilter:['lang']});
      cerrar=()=>{ojo?.disconnect();fin?.()};html.dataset.juego=id;
    }catch(e){console.error('[experiencias]',e);if(mio!==turno)return;cerrar=null;aviso('No se pudo abrir este juego. Prueba con otro.',()=>h('button',{class:'ex-b',type:'button',onclick:()=>portada()},t('Más juegos')),casa);marca('error')}
  }
  const segunUrl=()=>{const id=new URLSearchParams(loc.search).get('juego');turno++;return id&&D.juegos.includes(id)?juega(id):portada(html.dataset.juego)};
  window.addEventListener('popstate',segunUrl);await segunUrl();
  return {state:()=>({juegos:[...D.juegos],menu:D.menu.length}),datos:()=>D};
}
