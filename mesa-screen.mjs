/* M08 · Pantalla de mesa (mesa.html?r=<local>&c=<código>). En rama, sin fusionar.
   Dos botones, sin registro: «Llamar al camarero» y «Pedir la cuenta». El cliente ve «Aviso enviado» y
   después «En camino» cuando el personal lo marca. Pulsar otra vez no crea otro aviso: se le recuerda
   cuánto lleva esperando (y a los 3 minutos el aviso se reitera una vez, lo decide la base).
   Enlaces a la carta y a opinar del mismo local. Solo textContent.
   Nada se pinta antes de que el servidor confirme la mesa: hasta la primera respuesta solo se ve
   «Cargando…». Dormida (404 qr) va a la carta sin haber enseñado nunca los botones. */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CODE=/^[0-9a-f]{16}$/;
export const POLL=10000;
const NAMES={camarero:'Llamar al camarero',cuenta:'Pedir la cuenta'};

export function minutes(s){const m=Math.floor((Number(s)||0)/60);return m<1?'menos de un minuto':m===1?'1 minuto':`${m} minutos`}
export function describe(kind,c){
  if(!c)return '';
  if(c.status==='en_camino')return `En camino: ${kind==='cuenta'?'te traen la cuenta':'el camarero viene a la mesa'}.`;
  if(c.fresh)return 'Aviso enviado. Te avisamos aquí cuando esté en camino.';
  if(c.repeat)return `Ya está pedido: llevas ${minutes(c.waitingSeconds)} esperando.${c.reminded?' Lo hemos vuelto a avisar.':''}`;
  return `Aviso enviado hace ${minutes(c.waitingSeconds)}. Te avisamos aquí cuando esté en camino.`;
}

function h(tag,props={},...kids){const n=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='dataset')Object.assign(n.dataset,v);else n[k]=v}for(const k of kids)if(k!=null)n.append(k);return n}

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,poll=POLL,doc=document}={}){
  const q=new URLSearchParams(loc.search),r=q.get('r')||'',code=q.get('c')||'';
  if(!UUID.test(r)||!CODE.test(code)){root.replaceChildren(h('p',{textContent:'Este código de mesa no es válido. Pide ayuda al personal.'}));doc.documentElement.dataset.mesa='invalid';return null}
  const api=body=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,code,...body})})
    .then(async res=>({status:res.status,...(await res.json().catch(()=>({})))}));
  const state={camarero:null,cuenta:null};
  const title=h('h1',{textContent:'Tu mesa'});
  const live=h('p',{className:'live',role:'status'});live.setAttribute('aria-live','polite');
  const notes={};const buttons={};
  const row=kind=>{
    buttons[kind]=h('button',{type:'button',className:'call',textContent:NAMES[kind],dataset:{call:kind}});
    notes[kind]=h('p',{className:'note',dataset:{note:kind}});
    buttons[kind].onclick=()=>press(kind);
    return h('div',{className:'row'},buttons[kind],notes[kind]);
  };
  const enc=encodeURIComponent(r);
  /* dormido (sin RESTAURANT_QR_TEST, siempre en Producción): la mesa no llama; se va a la carta del local */
  const asleep=d=>{if(d.status===404&&d.reason==='qr'){loc.replace?.(`/?restaurantSite=${enc}&carta=lectura`);return true}return false};
  let built=false;
  const build=()=>{
    built=true;
    root.replaceChildren(title,
      h('a',{className:'menu',href:`/?restaurantSite=${enc}&carta=lectura`,textContent:'Ver la carta'}),
      row('camarero'),row('cuenta'),live,
      h('a',{className:'opinion',href:`/opinion.html?r=${enc}`,textContent:'Dejar tu opinión'}));
    doc.documentElement.dataset.mesa='ready';
  };
  /* F4 · el sumiller (dormido con SUMILLER_TEST): solo si la mesa dice que está despierto y el local tiene vinos entre los que elegir.
     Va debajo de los botones de llamar, para que no se muevan al aparecer */
  let wine=false;
  const sommelier=async()=>{if(wine)return;wine=true;try{const d=await api({action:'sumiller'});if(!d.ok||!d.enabled||!(d.wines?.length>1))return;
    const a=h('a',{className:'menu',href:`/sumiller.html?r=${enc}&c=${code}`,dataset:{sumiller:'1'}},'¿Qué vino pido? El sumiller te ayuda',h('small',{lang:'en',textContent:'Which wine? Let the sommelier help'}));a.lastChild.style.cssText='display:block;color:var(--mute)';root.insertBefore(a,root.querySelector('.opinion'))}catch{wine=false}};
  /* antes de confirmar: un mensaje, nunca los botones */
  const notice=(text,retry)=>{
    const kids=[h('p',{className:'live',textContent:text})];
    if(retry){const again=h('button',{type:'button',className:'call',textContent:'Volver a intentarlo'});again.onclick=()=>{root.replaceChildren(h('p',{textContent:'Cargando…'}));refresh()};kids.push(again)}
    root.replaceChildren(...kids);
  };
  const paint=()=>{if(built)for(const k of ['camarero','cuenta'])notes[k].textContent=describe(k,state[k])};
  let timer=null;
  const schedule=()=>{clearTimeout(timer);if(built&&(state.camarero||state.cuenta)&&!doc.hidden)timer=setTimeout(refresh,poll)};
  async function refresh(){
    try{
      const d=await api({action:'table'});
      if(!d.ok){
        if(asleep(d)){doc.documentElement.dataset.mesa='asleep';return}
        const text=d.status===404?'Esta mesa ya no está activa. Pide ayuda al personal.':'No se pudo abrir la mesa. Vuelve a intentarlo.';
        if(built)live.textContent=text;else{notice(text,d.status!==404);doc.documentElement.dataset.mesa='off'}
        return;
      }
      if(!built)build();
      if(d.label)title.textContent=d.label;
      if(d.sumiller===true)sommelier();
      const open=Object.fromEntries((d.calls||[]).map(c=>[c.kind,c]));
      for(const k of ['camarero','cuenta'])state[k]=open[k]?{...open[k],fresh:false,repeat:false,reminded:state[k]?.reminded||false}:null;
      paint();
    }catch{if(!built){notice('Sin conexión. Vuelve a intentarlo.',true);doc.documentElement.dataset.mesa='off'}}finally{schedule()}
  }
  async function press(kind){
    buttons[kind].disabled=true;
    try{
      const d=await api({action:'call',kind});
      if(!d.ok){if(asleep(d))return;live.textContent=d.status===404?'Esta mesa no está activa. Pide ayuda al personal.':d.status===503?'Los avisos no están activados en este local.':'No se pudo enviar el aviso. Vuelve a intentarlo.';return}
      if(d.label)title.textContent=d.label;
      state[kind]={...d.call,repeat:!d.call.fresh};live.textContent='';paint();schedule();
    }catch{live.textContent='Sin conexión: el aviso no se ha enviado. Vuelve a intentarlo.'}
    finally{buttons[kind].disabled=false}
  }
  doc.addEventListener?.('visibilitychange',()=>{if(built&&!doc.hidden)refresh()});
  doc.documentElement.dataset.mesa='checking';
  refresh();
  return {press,refresh,state};
}
