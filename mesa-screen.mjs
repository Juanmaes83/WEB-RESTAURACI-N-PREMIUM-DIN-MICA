/* M08 · Pantalla de mesa (mesa.html?r=<local>&c=<código>). En rama, sin fusionar.
   Dos botones, sin registro: «Llamar al camarero» y «Pedir la cuenta». El cliente ve «Aviso enviado» y
   después «En camino» cuando el personal lo marca. Pulsar otra vez no crea otro aviso: se le recuerda
   cuánto lleva esperando (y a los 3 minutos el aviso se reitera una vez, lo decide la base).
   Enlaces a la carta y a opinar del mismo local. Solo textContent.
   Nada se pinta antes de que el servidor confirme la mesa: hasta la primera respuesta solo se ve
   «Cargando…». Dormida (404 qr) va a la carta sin haber enseñado nunca los botones. */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CODE=/^[0-9a-f]{16}$/;
/* inglés: solo cuando la página carga dos-idiomas.js (sala-enlace.mjs, 28/12); sin él, español como siempre */
const t=(s,v)=>{const I=globalThis.RestaurantIdiomas;return I?I.t(s,v):v?s.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m):s};
export const POLL=10000;
const NAMES={camarero:'Llamar al camarero',cuenta:'Pedir la cuenta'};

export function minutes(s){const m=Math.floor((Number(s)||0)/60);return m<1?t('menos de un minuto'):m===1?t('1 minuto'):t('{n} minutos',{n:m})}
export function describe(kind,c){
  if(!c)return '';
  if(c.status==='en_camino')return kind==='cuenta'?t('En camino: te traen la cuenta.'):t('En camino: el camarero viene a la mesa.');
  if(c.fresh)return t('Aviso enviado. Te avisamos aquí cuando esté en camino.');
  if(c.repeat)return t('Ya está pedido: llevas {t} esperando.',{t:minutes(c.waitingSeconds)})+(c.reminded?' '+t('Lo hemos vuelto a avisar.'):'');
  return t('Aviso enviado hace {t}. Te avisamos aquí cuando esté en camino.',{t:minutes(c.waitingSeconds)});
}

function h(tag,props={},...kids){const n=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='dataset')Object.assign(n.dataset,v);else n[k]=v}for(const k of kids)if(k!=null)n.append(k);return n}

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,poll=POLL,doc=document,sala}={}){
  const q=new URLSearchParams(loc.search),r=q.get('r')||'',code=q.get('c')||'';
  if(!UUID.test(r)||!CODE.test(code)){root.replaceChildren(h('p',{textContent:t('Este código de mesa no es válido. Pide ayuda al personal.')}));doc.documentElement.dataset.mesa='invalid';return null}
  const api=body=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,code,...body})})
    .then(async res=>({status:res.status,...(await res.json().catch(()=>({})))}));
  const state={camarero:null,cuenta:null};
  let label='',extra=null;const title=h('h1',{textContent:t('Tu mesa')});
  const live=h('p',{className:'live',role:'status'});live.setAttribute('aria-live','polite');
  const notes={};const buttons={};
  const row=kind=>{
    buttons[kind]=h('button',{type:'button',className:'call',textContent:t(NAMES[kind]),dataset:{call:kind}});
    notes[kind]=h('p',{className:'note',dataset:{note:kind}});
    buttons[kind].onclick=()=>press(kind);
    return h('div',{className:'row'},buttons[kind],notes[kind]);
  };
  const enc=encodeURIComponent(r);
  /* dormido (sin RESTAURANT_QR_TEST, siempre en Producción): la mesa no llama; se va a la carta del local */
  const asleep=d=>{if(d.status===404&&d.reason==='qr'){loc.replace?.(`/?restaurantSite=${enc}&carta=lectura`);return true}return false};
  let built=false,pedir=false;
  const build=()=>{
    built=true;
    /* C9 · pedir y pagar en el móvil: solo si el local puede cobrar así; se sabe antes de pintar para que los botones no se muevan */
    const pide=pedir?h('a',{className:'call pedir',href:`/mesa-pedir.html?r=${enc}&c=${code}${globalThis.RestaurantIdiomas?.lang()==='en'?'&l=en':''}`,dataset:{pedir:'1'}},'Pedir y pagar aquí',h('small',{lang:'en',textContent:'Order and pay here'})):null;
    root.replaceChildren(...[title,pide,
      h('a',{className:'menu',href:`/?restaurantSite=${enc}&carta=lectura`,textContent:t('Ver la carta')}),
      row('camarero'),row('cuenta'),live,
      h('a',{className:'opinion',href:`/opinion.html?r=${enc}`,textContent:t('Dejar tu opinión')})].filter(Boolean));
    doc.documentElement.dataset.mesa='ready';
    /* los juegos de la espera (28/12, lote E): dormidos salvo SALA_TEST; si algo falla, la mesa sigue igual */
    if(typeof window!=='undefined'&&doc===window.document)import('./sala-enlace.mjs').then(m=>m.linkTable({root,rid:r,sala,notes,describe,again(){title.textContent=label||t('Tu mesa');root.querySelector('.menu').textContent=t('Ver la carta');root.querySelector('.opinion').textContent=t('Dejar tu opinión');for(const k in buttons)buttons[k].textContent=t(NAMES[k]);paint()}})).then(x=>{if(x){extra=x;x.painted(state)}}).catch(()=>{});
  };
  /* F4 · el sumiller (dormido con SUMILLER_TEST): solo si la mesa dice que está despierto y el local tiene vinos entre los que elegir.
     Va debajo de los botones de llamar, para que no se muevan al aparecer */
  let wine=false;
  const sommelier=async()=>{if(wine)return;wine=true;try{const d=await api({action:'sumiller'});if(!d.ok||!d.enabled||!(d.wines?.length>1))return;
    const a=h('a',{className:'menu',href:`/sumiller.html?r=${enc}&c=${code}`,dataset:{sumiller:'1'}},'¿Qué vino pido? El sumiller te ayuda',h('small',{lang:'en',textContent:'Which wine? Let the sommelier help'}));a.lastChild.style.cssText='display:block;color:var(--mute)';root.insertBefore(a,root.querySelector('.opinion'))}catch{wine=false}};
  /* los juegos con la carta (dormidos con EXPERIENCIAS_TEST): mismo trato que el sumiller, y solo si el local tiene alguno listo */
  let games=false;
  const juegos=async()=>{if(games)return;games=true;try{const d=await api({action:'experiencias'});if(!d.ok||!d.enabled||!d.juegos?.length)return;
    const a=h('a',{className:'menu',href:`/experiencias.html?r=${enc}&c=${code}`,dataset:{juegos:'1'}},'Juega con la carta mientras esperas',h('small',{lang:'en',textContent:'Play with the menu while you wait'}));a.lastChild.style.cssText='display:block;color:var(--mute)';root.insertBefore(a,root.querySelector('.opinion'))}catch{games=false}};
  /* F60 · dividir la cuenta (dormido con CUENTA_CLARA_TEST): debajo de los botones, para que no se muevan */
  let divide=false;
  const dividir=()=>{if(divide)return;divide=true;const a=h('a',{className:'menu',href:`/cuenta-mesa.html?r=${enc}&c=${code}${globalThis.RestaurantIdiomas?.lang()==='en'?'&l=en':''}`,dataset:{dividir:'1'}},'Dividir la cuenta',h('small',{lang:'en',textContent:'Split the bill'}));a.lastChild.style.cssText='display:block;color:var(--mute)';root.insertBefore(a,root.querySelector('.live').nextSibling)};
  /* F30 · el recuerdo de lo que han probado (dormido con RECUERDO_TEST): lo último, antes de irse */
  let guarda=false;
  const recuerdo=()=>{if(guarda)return;guarda=true;const a=h('a',{className:'menu',href:`/recuerdo.html?r=${enc}${globalThis.RestaurantIdiomas?.lang()==='en'?'&l=en':''}`,dataset:{recuerdo:'1'}},'Llévate lo que has probado',h('small',{lang:'en',textContent:'Take home what you tasted'}));a.lastChild.style.cssText='display:block;color:var(--mute)';root.insertBefore(a,(root.querySelector('[data-dividir]')||root.querySelector('.live')).nextSibling)};
  /* antes de confirmar: un mensaje, nunca los botones */
  const notice=(text,retry)=>{
    const kids=[h('p',{className:'live',textContent:text})];
    if(retry){const again=h('button',{type:'button',className:'call',textContent:t('Volver a intentarlo')});again.onclick=()=>{root.replaceChildren(h('p',{textContent:t('Cargando…')}));refresh()};kids.push(again)}
    root.replaceChildren(...kids);
  };
  const paint=()=>{if(!built)return;for(const k of ['camarero','cuenta'])notes[k].textContent=describe(k,state[k]);extra?.painted(state)};
  let timer=null;
  const schedule=()=>{clearTimeout(timer);if(built&&(state.camarero||state.cuenta)&&!doc.hidden)timer=setTimeout(refresh,poll)};
  async function refresh(){
    try{
      const d=await api({action:'table'});
      if(!d.ok){
        if(asleep(d)){doc.documentElement.dataset.mesa='asleep';return}
        const text=d.status===404?t('Esta mesa ya no está activa. Pide ayuda al personal.'):t('No se pudo abrir la mesa. Vuelve a intentarlo.');
        if(built)live.textContent=text;else{notice(text,d.status!==404);doc.documentElement.dataset.mesa='off'}
        return;
      }
      if(!built){if(d.pedir===true)pedir=await Promise.race([api({action:'mesa-carta',solo:true}).then(x=>x.ok&&x.listo===true,()=>false),new Promise(f=>setTimeout(f,3000,false))]);build()}
      if(d.label)title.textContent=label=d.label;
      if(d.cuenta===true)dividir();if(d.recuerdo===true)recuerdo();
      if(d.sumiller===true)sommelier();
      if(d.experiencias===true)juegos();
      const open=Object.fromEntries((d.calls||[]).map(c=>[c.kind,c]));
      for(const k of ['camarero','cuenta'])state[k]=open[k]?{...open[k],fresh:false,repeat:false,reminded:state[k]?.reminded||false}:null;
      paint();
    }catch{extra?.offline();if(!built){notice(t('Sin conexión. Vuelve a intentarlo.'),true);doc.documentElement.dataset.mesa='off'}}finally{schedule()}
  }
  async function press(kind){
    buttons[kind].disabled=true;
    try{
      const d=await api({action:'call',kind});
      if(!d.ok){if(asleep(d))return;live.textContent=d.status===404?t('Esta mesa no está activa. Pide ayuda al personal.'):d.status===503?t('Los avisos no están activados en este local.'):t('No se pudo enviar el aviso. Vuelve a intentarlo.');return}
      if(d.label)title.textContent=label=d.label;
      state[kind]={...d.call,repeat:!d.call.fresh};live.textContent='';paint();schedule();
    }catch{live.textContent=t('Sin conexión: el aviso no se ha enviado. Vuelve a intentarlo.')}
    finally{buttons[kind].disabled=false}
  }
  doc.addEventListener?.('visibilitychange',()=>{if(built&&!doc.hidden)refresh()});
  doc.documentElement.dataset.mesa='checking';
  refresh();
  return {press,refresh,state};
}
