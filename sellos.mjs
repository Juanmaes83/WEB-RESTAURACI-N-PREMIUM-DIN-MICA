/* C5 · La tarjeta de sellos en «Mi cuenta» (29/12/2026, dormida con SELLOS_TEST). Ver docs/TARJETA-DE-SELLOS.md
   mount(caja,{brand,I,ask,last}) → {state,destroy} · ask() pide al servidor la tarjeta y un código que dura 5 minutos.
   Nada de aquí pone ni gasta sellos: lo hace el local al leer el código, y lo comprueba el servidor. */
import {create,letters,W,H} from './sellos-tarjeta.mjs';
import {EN as CUENTA} from './carne-en.mjs';
export const EN={
'Tu tarjeta de sellos':'Your stamp card','Cargando tu tarjeta…':'Loading your card…','No se ha podido cargar tu tarjeta.':'Your card could not be loaded.','Volver a intentarlo':'Try again',
'Llevas {n} de {m} sellos.':'You have {n} of {m} stamps.','Te falta 1 sello para {p}.':'1 more stamp for {p}.','Te faltan {n} sellos para {p}.':'{n} more stamps for {p}.',
'Premio listo: {p}.':'Your reward is ready: {p}.','Tienes {n} premios listos: {p}.':'You have {n} rewards ready: {p}.','Enseña tu código cuando quieras usarlo.':'Show your code when you want to use it.','Y {n} de {m} sellos para el siguiente.':'And {n} of {m} stamps towards the next one.',
'Hoy ya tienes tu sello.':'You already have today’s stamp.','El primero caduca el {d}.':'The first one expires on {d}.','Un sello por día, cuando vienes al local o cuando recoges o recibes un pedido de la web. Caducan a los 12 meses.':'One stamp a day, when you visit us or when you collect or receive a web order. They expire after 12 months.',
'Enseñar mi código':'Show my code','Esconder el código':'Hide the code','Enséñalo en el local antes de irte. Vale hasta las {h} y se renueva solo.':'Show it at the restaurant before you leave. It is valid until {h} and renews itself.','Código para el local':'Code for the restaurant',
'El código se ha escondido solo. Ábrelo cuando lo necesites.':'The code has hidden itself. Open it when you need it.','No hay conexión. El código que ves puede haber caducado.':'You are offline. The code you see may have expired.',
'Sello puesto.':'Stamp added.','Premio entregado. ¡Que aproveche!':'Reward handed over. Enjoy!'};
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);return n};
const script=(src,name)=>window[name]||globalThis[name]?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL(src,import.meta.url).href});s.onload=ok;s.onerror=()=>{s.remove();no(new Error(name))};document.head.append(s)});
export {h,script};   /* los usa también juegos.mjs */
export const idiomas=()=>script('./dos-idiomas.js','RestaurantIdiomas').then(()=>{const I=window.RestaurantIdiomas;I.add(CUENTA);I.add(EN);style();return I});
const CSS=`.cv-idioma .idiomas{margin:0 0 18px}.cv-idioma .idiomas button{border-color:#8d8678;color:#f4efe6}.cv-idioma .idiomas button[aria-pressed=true]{background:#f4efe6;color:#080807}
.se{margin:6px 0 8px}.se p{margin:0}.se-mesa{position:relative;border-radius:14px;overflow:hidden;background:#1a0f08 url(./assets/momentos/mesa.webp) center/cover;padding:7% 6%;isolation:isolate}.se-mesa::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(90% 90% at 30% 20%,#0000 30%,#0009 100%)}
.se-caja{aspect-ratio:${W}/${H};transform-origin:50% 60%}.se-giro{transform:rotate(-1.6deg);border-radius:7px;filter:drop-shadow(2px 3px 2px #0009) drop-shadow(12px 18px 16px #000a)}.se-caja canvas{display:block;width:100%;height:100%;border-radius:7px}
.se-dice{margin-top:12px!important;color:var(--fg,inherit)!important;line-height:1.45}.se-dice strong{display:block;font-size:1.08rem}.se small{display:block;color:var(--mute,inherit);font-size:.88rem;line-height:1.45;margin-top:6px}.se button{margin-top:12px}
.se-qr{margin-top:14px;padding:16px;border-radius:14px;background:#fff;color:#171714;text-align:center}.se-qr p{color:#171714!important;font-size:.95rem;line-height:1.4}.se-qr svg{display:block;width:min(100%,280px);height:auto;margin:0 auto 10px}.se-voz{min-height:1.4em;margin-top:8px!important;color:var(--ok,#7bd88f)!important}`;
const style=()=>{if(!document.getElementById('se-css'))document.head.append(Object.assign(h('style',{id:'se-css'}),{textContent:CSS}))};
const EVERY=4000,OPEN_MS=5*60e3;
export function mount(host,{brand,I,ask,last=null,note='Un sello por día, cuando vienes al local o cuando recoges o recibes un pedido de la web. Caducan a los 12 meses.',every=EVERY,openFor=OPEN_MS}){
  const t=I.t,en=()=>I.lang()==='en',prize=()=>S?(en()&&S.prizeEn||S.prize):'',loc=()=>en()?'en-GB':'es-ES';
  const title=h('h2',{id:'se-t'}),caja=h('div',{class:'se-caja'}),dice=h('p',{class:'se-dice'}),nota=h('small'),voz=h('p',{class:'se-voz',role:'status'}),b=h('button',{type:'button'}),qr=h('div',{class:'se-qr',hidden:true}),mesa=h('div',{class:'se-mesa'},h('div',{class:'se-giro'},caja)),box=h('section',{class:'se','data-sellos':'','aria-labelledby':'se-t'},title,mesa,dice,nota,b,qr,voz);
  let S=last,code=null,until=0,open=0,timer=0,dead=false,failed=false,said='',shown='';host.replaceChildren(box);const art=create(caja,{accent:brand.accent,brand:brand.name,prize});
  const say=k=>{said=k;voz.textContent=k?t(k):''};
  function words(){
    title.textContent=t('Tu tarjeta de sellos');mesa.hidden=!S;voz.textContent=said?t(said):'';b.hidden=!S&&!failed;
    if(!S){dice.textContent=t(failed?'No se ha podido cargar tu tarjeta.':'Cargando tu tarjeta…');nota.textContent='';b.textContent=t('Volver a intentarlo');return}
    const p=prize(),more=S.extra%S.goal;
    dice.replaceChildren(h('strong',{},S.rewards>1?t('Tienes {n} premios listos: {p}.',{n:S.rewards,p}):S.rewards?t('Premio listo: {p}.',{p}):t('Llevas {n} de {m} sellos.',{n:S.stamps,m:S.goal})),
      S.rewards?t('Enseña tu código cuando quieras usarlo.')+(more?' '+t('Y {n} de {m} sellos para el siguiente.',{n:more,m:S.goal}):''):S.toGo===1?t('Te falta 1 sello para {p}.',{p}):t('Te faltan {n} sellos para {p}.',{n:S.toGo,p}));
    nota.textContent=[S.today?t('Hoy ya tienes tu sello.'):'',S.expiresAt?t('El primero caduca el {d}.',{d:new Date(S.expiresAt).toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'})}):'',t(note)].filter(Boolean).join(' ');
    b.textContent=t(open?'Esconder el código':'Enseñar mi código');b.setAttribute('aria-expanded',String(!!open));
    if(open&&code)paintCode();
  }
  function paintCode(){
    let svg=qr.querySelector('svg');if(shown!==code||!svg){const q=window.qrcode(0,'M');q.addData(code,'Alphanumeric');q.make();const x=h('div');x.innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true});svg=x.firstElementChild;svg.setAttribute('role','img');shown=code}
    svg.setAttribute('aria-label',t('Código para el local'));qr.dataset.code=code;qr.replaceChildren(svg,h('p',{},t('Enséñalo en el local antes de irte. Vale hasta las {h} y se renueva solo.',{h:new Date(until).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})})));
  }
  const hide=()=>{open=0;clearTimeout(timer);qr.hidden=true;qr.replaceChildren();delete qr.dataset.code;shown=''};
  function take(r){
    const was=S;S=r.card;failed=false;if(!code||until-Date.now()<90e3){code=r.code;until=Date.parse(r.until)}
    if(was&&S.stamps>was.stamps&&open){hide();say('Sello puesto.');words();box.scrollIntoView?.({block:'nearest'});art.stamp(S)}
    else if(was&&S.stamps<was.stamps&&open){hide();code=null;say('Premio entregado. ¡Que aproveche!');words();art.draw(S)}
    else{words();if(!was||JSON.stringify(was)!==JSON.stringify(S))art.draw(S)}
  }
  async function load(){const r=await ask().catch(()=>null);if(dead)return false;if(r?.status===404&&r.ok===false){host.replaceChildren();return false}if(!r?.ok||!r.card){if(!S){failed=true;words()}return false}take(r);return true}
  /* con el código a la vista se pregunta cada pocos segundos, para ver caer el sello; a los 5 minutos se esconde solo */
  async function watch(){
    if(dead||!open)return;if(Date.now()-open>openFor){hide();say('El código se ha escondido solo. Ábrelo cuando lo necesites.');words();return}
    if(!document.hidden){const fine=await load();if(dead||!open)return;say(fine?'':'No hay conexión. El código que ves puede haber caducado.')}
    timer=setTimeout(watch,every);
  }
  b.onclick=async()=>{
    if(!S){failed=false;words();return void load()}
    say('');if(open){hide();return words()}
    b.disabled=true;try{await script('./vendor/qrcode-generator.js','qrcode')}catch{b.disabled=false;return say('No se ha podido cargar tu tarjeta.')}
    if(!code||until-Date.now()<90e3){code=null;if(!await load()){b.disabled=false;return say('No se ha podido cargar tu tarjeta.')}}
    b.disabled=false;if(dead)return;open=Date.now();qr.hidden=false;words();qr.scrollIntoView?.({block:'nearest'});clearTimeout(timer);timer=setTimeout(watch,every);
  };
  const off=I.onChange(()=>{words();if(S)art.draw(S)});words();if(S)art.draw(S);
  letters().then(()=>{if(!dead&&S&&!art.busy())art.draw(S)});load();
  return {state:()=>S,busy:()=>art.busy(),destroy(){dead=true;clearTimeout(timer);off();art.destroy();box.remove()}};
}
