/* C9 · Pedir desde la mesa y pagar en el móvil (mesa-pedir.html?r=<local>&c=<código de la mesa>). Dormida: PEDIR_MESA_TEST.
   Dos pantallas: la carta para elegir y «Tu pedido» para pagar. Cada persona pide y paga lo suyo, las veces que quiera:
   por eso las rondas y dividir la cuenta no necesitan nada más.
   · Los precios los da el servidor (mesa-carta) y los vuelve a calcular al pagar. Si cambian, se enseña el nuevo total antes de cobrar.
   · Se pide solo el nombre, para saber a quién llevárselo. Lo elegido se guarda en esta pestaña hasta que el pago se confirma.
   · El pago es el mismo de la bolsa: pagar() de online-checkout.mjs. Ver docs/PEDIR-DESDE-LA-MESA.md */
import {pagar} from './online-checkout.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,CODE=/^[0-9a-f]{16}$/,TOPE=20,DIA=6*3600e3;
const EN={'Pide desde la mesa':'Order from your table','Cargando…':'Loading…','Volver a {m}':'Back to {m}','tu mesa':'your table','Elige, paga aquí y te lo llevamos: {m}.':'Choose, pay here and we bring it to you: {m}.','¿Alergias? Díselo al camarero antes de pedir.':'Any allergies? Tell the waiter before ordering.',
  'Partes de la carta':'Menu sections','Añadir':'Add','Agotado':'Sold out','Desde {p}':'From {p}','Pídelo al camarero: hay que elegir cómo lo quieres.':'Ask the waiter: there is something to choose.','Quitar uno: {n}':'Remove one: {n}','Añadir uno: {n}':'Add one: {n}','Añadir: {n}':'Add: {n}',
  'Ver mi pedido ({n})':'See my order ({n})','Tu pedido':'Your order','Seguir eligiendo':'Keep choosing','Para {m}':'For {m}','Total':'Total','Tu nombre':'Your name','Así sabemos a quién llevárselo.':'So we know who it is for.','Pagar {p}':'Pay {p}','Abriendo el pago…':'Opening the payment…',
  'Pagas ahora con tarjeta, en la página segura de Stripe. No se suma a la cuenta de la mesa.':'You pay now by card, on Stripe’s secure page. It is not added to the table’s bill.','Escribe tu nombre.':'Enter your name.','Aún no has elegido nada.':'You have not chosen anything yet.',
  'Ha cambiado algo: ahora son {p}. Míralo y vuelve a pulsar «Pagar».':'Something has changed: it is now {p}. Check it and press “Pay” again.','Algo de tu pedido ya no se puede pedir. Lo hemos quitado: revísalo.':'Something in your order is no longer available. We have removed it: please check.',
  'El local está cerrado ahora. Puedes mirar la carta, pero no pedir.':'The restaurant is closed now. You can look at the menu, but not order.','Desde aquí no se puede pedir ahora mismo. Llama al camarero.':'You cannot order from here right now. Please call the waiter.','Esta mesa no está activa. Pide ayuda al personal.':'This table is not active. Please ask the staff.',
  'Este código de mesa no es válido. Pide ayuda al personal.':'This table code is not valid. Please ask the staff.','Sin conexión. Vuelve a intentarlo.':'No connection. Please try again.','No se pudo abrir el pago. No se ha cobrado nada. Vuelve a intentarlo.':'The payment could not be opened. You have not been charged. Please try again.','Volver a intentarlo':'Try again',
  'Tu pedido {x}':'Your order {x}','Ver cómo va':'See its progress','El pago del pedido {x} no se completó. Lo que elegiste sigue aquí.':'The payment for order {x} was not completed. What you chose is still here.','El pedido {x} aún no está pagado. Si acabas de pagarlo, espera un momento y mira cómo va.':'Order {x} is not paid yet. If you have just paid, wait a moment and check its progress.','{n} en tu pedido':'{n} in your order'};
export const limpia=(c,items)=>{const ok=new Set((items||[]).filter(i=>i.estado==='si').map(i=>i.id)),o={};for(const [k,v] of Object.entries(c&&typeof c==='object'?c:{}))if(ok.has(k)&&Number.isInteger(v)&&v>0)o[k]=Math.min(v,TOPE);return o};
export const suma=(c,items)=>{const p=new Map((items||[]).map(i=>[i.id,i.priceMinor]));let n=0,total=0;for(const [k,v] of Object.entries(c)){n+=v;total+=v*(p.get(k)||0)}return {n,total}};

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,assign=u=>location.assign(u)}={}){
  const I=globalThis.RestaurantIdiomas,t=I.t,q=new URLSearchParams(loc.search),r=q.get('r')||'',code=q.get('c')||'',doc=document;I.add(EN);
  if(q.get('l')==='en')doc.documentElement.lang=doc.documentElement.dataset.locale='en';
  const h=(k,o={},...n)=>{const e=doc.createElement(k);for(const [a,v] of Object.entries(o))if(a==='class')e.className=v;else if(a in e&&a!=='list')e[a]=v;else e.setAttribute(a,v);e.append(...n.filter(x=>x!=null&&x!==false));return e};
  if(!UUID.test(r)||!CODE.test(code)){root.replaceChildren(h('h1',{},t('Pide desde la mesa')),h('p',{},t('Este código de mesa no es válido. Pide ayuda al personal.')));doc.documentElement.dataset.pedir='mal';return null}
  const K='fs-mesa:'+r+':'+code,KP='fs-mesa-pedidos:'+r,lee=(s,k,d)=>{try{return JSON.parse(s().getItem(k))??d}catch{return d}},pon=(s,k,v)=>{try{s().setItem(k,JSON.stringify(v))}catch{}},ses=()=>sessionStorage,loca=()=>localStorage;
  const post=async(path,b,headers={})=>{const x=await fetchImpl(path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({restaurantId:r,...b})});return {...await x.json().catch(()=>({})),status:x.status}};
  let D=null,bolsa={},nombre='',enviado='',avisos=[],pagando=false;
  const guarda=()=>pon(ses,K,{bolsa,nombre,enviado}),loadBolsa=()=>{const g=lee(ses,K,{})||{};bolsa=g.bolsa||{};nombre=String(g.nombre||'').slice(0,60);enviado=String(g.enviado||'')};
  const euros=m=>(m/100).toLocaleString(I.lang()==='en'?'en-GB':'es-ES',{style:'currency',currency:D?.currency||'EUR'}),en=i=>I.lang()==='en'&&i.en||{},nom=i=>en(i).name||i.name,mesa=()=>D?.label||t('tu mesa');
  const sigue=ref=>`/seguimiento.html?r=${encodeURIComponent(r)}&pedido=${encodeURIComponent(ref)}`,mios=()=>lee(loca,KP,[]).filter(x=>x&&x.code===code&&Date.now()-x.at<DIA);
  const cab=(...n)=>h('div',{class:'mp-cab'},...n,I.picker());
  const live=h('p',{class:'mp-vivo',role:'status'});live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0';

  function cuantos(i,vuelve){
    const c=bolsa[i.id]||0,g=h('div',{class:'mp-mas',role:'group','aria-label':nom(i)});
    const mueve=(d,quien)=>{const v=Math.max(0,Math.min(TOPE,(bolsa[i.id]||0)+d));if(v)bolsa[i.id]=v;else delete bolsa[i.id];guarda();live.textContent=t('{n} en tu pedido',{n:suma(bolsa,D.items).n});vuelve(quien)};
    if(!c){const b=h('button',{type:'button','data-mas':i.id,'aria-label':t('Añadir: {n}',{n:nom(i)})},t('Añadir'));b.onclick=()=>mueve(1,'mas');b.style.width='auto';b.style.padding='.5rem 1.2rem';b.style.fontSize='1rem';g.append(b);return g}
    const a=h('button',{type:'button','data-menos':i.id,'aria-label':t('Quitar uno: {n}',{n:nom(i)})},'−'),z=h('button',{type:'button','data-mas':i.id,'aria-label':t('Añadir uno: {n}',{n:nom(i)}),disabled:c>=TOPE},'+');
    a.onclick=()=>mueve(-1,'menos');z.onclick=()=>mueve(1,'mas');g.append(a,h('output',{},String(c)),z);return g;
  }
  const foco=(quien,id)=>{const f=k=>root.querySelector(`[data-${k}="${CSS.escape(id)}"]:not([disabled])`);(f(quien)||f('mas')||f('menos')||root.querySelector('h1'))?.focus({preventScroll:true})};
  function barra(){
    root.querySelector('.mp-barra')?.remove();const s=suma(bolsa,D.items);if(!s.n||!D.abierto)return;
    root.append(h('div',{class:'mp-barra'},h('a',{class:'mp-b mp-si',href:'#pedido'},h('span',{},t('Ver mi pedido ({n})',{n:s.n})),h('span',{},euros(s.total)))));
  }
  function plato(i){
    const li=h('li',{class:'mp-p','data-estado':i.estado}),pie=h('div',{class:'mp-pie'});
    const pinta=quien=>{pie.replaceChildren(h('b',{},i.desde?t('Desde {p}',{p:euros(i.priceMinor)}):euros(i.priceMinor)),...(i.estado==='si'?D.abierto?[cuantos(i,x=>{pinta(x);barra()})]:[]:[h('span',{class:'mp-nota'},t(i.estado==='agotado'?'Agotado':'Pídelo al camarero: hay que elegir cómo lo quieres.'))]));if(quien)foco(quien,i.id)};
    const s=en(i).short||i.short;li.append(h('div',{class:'mp-t'},h('h3',{},nom(i)),s?h('p',{},s):null));
    if(i.foto){const m=h('img',{alt:'',loading:'lazy',decoding:'async',width:104,height:104});m.onerror=()=>m.remove();m.src=i.foto;li.append(m)}
    li.append(pie);pinta();return li;
  }
  const pedidos=()=>mios().slice(-3).reverse().map(x=>h('p',{class:'mp-nota'},t('Tu pedido {x}',{x:x.ref})+' · ',h('a',{class:'mp-atras',href:sigue(x.ref)},t('Ver cómo va'))));
  function carta(){
    root.className='';const secs=D.secciones.map(s=>({s,L:D.items.filter(i=>i.sec===s.id)})),lab=x=>(I.lang()==='en'&&x.L.find(i=>i.en?.sec)?.en.sec)||x.s.label;
    root.replaceChildren(cab(h('a',{class:'mp-atras',href:`/mesa.html?r=${encodeURIComponent(r)}&c=${code}`},t('Volver a {m}',{m:mesa()}))),h('h1',{tabIndex:-1},t('Pide desde la mesa')),
      h('p',{},t('Elige, paga aquí y te lo llevamos: {m}.',{m:mesa()})),...avisos.map(a=>h('p',{class:'mp-aviso',role:'status'},...a())),...pedidos(),...(D.abierto?[]:[h('p',{class:'mp-aviso'},t('El local está cerrado ahora. Puedes mirar la carta, pero no pedir.'))]),
      h('p',{class:'mp-nota'},t('¿Alergias? Díselo al camarero antes de pedir.')),
      ...(secs.length>1?[h('nav',{class:'mp-idx','aria-label':t('Partes de la carta')},...secs.map((x,n)=>{const a=h('a',{class:'mp-b',href:'#s'+n},lab(x));a.onclick=e=>{e.preventDefault();const z=root.querySelector('#s'+n);z.scrollIntoView();z.querySelector('h2').focus({preventScroll:true})};return a}))]:[]),
      ...secs.map((x,n)=>h('section',{id:'s'+n},h('h2',{tabIndex:-1},lab(x)),h('ul',{class:'mp-lista'},...x.L.map(plato)))),live);
    barra();
  }
  function pedido(){
    root.className='pedido';const L=D.items.filter(i=>bolsa[i.id]),s=suma(bolsa,D.items),atras=h('a',{class:'mp-atras',href:'#'},t('Seguir eligiendo'));atras.onclick=e=>{e.preventDefault();if(history.state?.mp)history.back();else{history.replaceState(null,'',loc.pathname+loc.search);pinta(true)}};
    if(!L.length){root.replaceChildren(cab(atras),h('h1',{tabIndex:-1},t('Tu pedido')),h('p',{},t('Aún no has elegido nada.')),live);return}
    const i=h('input',{type:'text',id:'mp-nombre',autocomplete:'given-name',maxLength:60,value:nombre,'aria-describedby':'mp-n mp-mal'}),mal=h('p',{class:'mp-mal',id:'mp-mal',role:'alert'}),b=h('button',{class:'mp-si mp-pagar',type:'submit'},t('Pagar {p}',{p:euros(s.total)}));
    i.oninput=()=>{nombre=i.value;i.removeAttribute('aria-invalid');mal.textContent='';guarda()};
    const f=h('form',{noValidate:true},h('label',{htmlFor:'mp-nombre'},t('Tu nombre'),i),h('p',{class:'mp-nota',id:'mp-n'},t('Así sabemos a quién llevárselo.')),mal,b,h('p',{class:'mp-nota'},t('Pagas ahora con tarjeta, en la página segura de Stripe. No se suma a la cuenta de la mesa.')),h('p',{class:'mp-nota'},t('¿Alergias? Díselo al camarero antes de pedir.')));
    f.onsubmit=async e=>{e.preventDefault();if(pagando)return;if(!nombre.trim()){i.setAttribute('aria-invalid','true');mal.textContent=t('Escribe tu nombre.');i.focus();return}
      pagando=true;b.disabled=true;b.textContent=t('Abriendo el pago…');mal.textContent='';for(const x of root.querySelectorAll('.mp-mas button'))x.disabled=true;
      const fin=(texto,datos)=>{pagando=false;pedido();const m=root.querySelector('#mp-mal')||live;m.textContent=t(texto,datos);root.querySelector('.mp-pagar')?.focus()};
      try{
        const contact={name:nombre.trim()},z=await post('/api/quotes',{action:'create',mesa:code,lines:L.map(x=>({kind:'item',id:x.id,qty:bolsa[x.id]})),contact});
        if(z.status!==201||!z.quote){if(['not-orderable','unknown-item','cerrado','mesa'].includes(z.reason)){const antes=suma(bolsa,D.items).n;if(!await trae())return;if(!D.abierto){pagando=false;history.replaceState(null,'',loc.pathname+loc.search);pinta(true);return}
            if(suma(bolsa,D.items).n===antes&&z.id){delete bolsa[z.id];guarda()}return fin('Algo de tu pedido ya no se puede pedir. Lo hemos quitado: revísalo.')}throw Object.assign(new Error('presupuesto'),{d:z})}
        const total=z.quote.breakdown?.totalMinor;
        if(total!==s.total){for(const l of z.quote.lines||[]){const x=D.items.find(y=>y.id===l.id);if(x)x.priceMinor=l.unitMinor}return fin('Ha cambiado algo: ahora son {p}. Míralo y vuelve a pulsar «Pagar».',{p:euros(total)})}
        const p=await pagar({post,quote:z.quote,contact});
        enviado=p.ref;guarda();pon(loca,KP,[...lee(loca,KP,[]).filter(x=>x&&Date.now()-x.at<DIA&&x.ref!==p.ref),{ref:p.ref,code,label:D.label,at:Date.now(),l:I.lang()}].slice(-12));
        assign(p.url);
      }catch(x){fin(x.d?'No se pudo abrir el pago. No se ha cobrado nada. Vuelve a intentarlo.':'Sin conexión. Vuelve a intentarlo.')}};
    root.replaceChildren(cab(atras),h('h1',{tabIndex:-1},t('Tu pedido')),h('p',{},t('Para {m}',{m:mesa()})),
      h('ul',{class:'mp-lineas'},...L.map(x=>h('li',{},h('h3',{},nom(x)),h('b',{},euros(x.priceMinor*bolsa[x.id])),cuantos(x,quien=>{pedido();foco(quien,x.id)})))),h('p',{class:'mp-total'},h('span',{},t('Total')),h('span',{'data-total':''},euros(s.total))),f,live);
  }
  const pinta=arriba=>{if(!D)return;loc.hash==='#pedido'?pedido():carta();doc.title=t(loc.hash==='#pedido'?'Tu pedido':'Pide desde la mesa');if(arriba){scrollTo(0,0);root.querySelector('h1')?.focus({preventScroll:true})}};
  const aviso=(x,otra)=>{D=null;const b=otra&&h('button',{type:'button',class:'mp-si'},t('Volver a intentarlo'));if(b)b.onclick=()=>abre();root.className='pedido';root.replaceChildren(cab(h('a',{class:'mp-atras',href:`/mesa.html?r=${encodeURIComponent(r)}&c=${code}`},t('Volver a {m}',{m:t('tu mesa')}))),h('h1',{tabIndex:-1},t('Pide desde la mesa')),h('p',{role:'alert'},t(x)),...(b?[b]:[]));ultimo=()=>aviso(x,otra);doc.documentElement.dataset.pedir='no'};
  let ultimo=null;
  /* la carta de ahora mismo; false si no se puede pedir (y ya lo ha dicho) */
  async function trae(){
    let d;try{d=await post('/api/quotes',{action:'mesa-carta',code})}catch{d={status:0}}
    if(!d.ok){pagando=false;if(d.status===404&&d.reason!=='mesa'){assign(`/?restaurantSite=${encodeURIComponent(r)}&carta=lectura`);return false}
      aviso(d.status===404?'Esta mesa no está activa. Pide ayuda al personal.':'Sin conexión. Vuelve a intentarlo.',d.status!==404);return false}
    if(d.listo!==true){pagando=false;aviso('Desde aquí no se puede pedir ahora mismo. Llama al camarero.');return false}
    D=d;ultimo=null;bolsa=limpia(bolsa,D.items);guarda();return true;
  }
  /* al volver del pago: si se cobró, la bolsa se vacía; si no, lo elegido sigue ahí */
  async function vuelta(){
    avisos=[];if(!enviado)return;const ref=enviado;let token='';try{token=localStorage.getItem('rs-track:'+ref)||''}catch{}
    let d={};try{d=token?await post('/api/orders',{action:'track',ref,token}):{}}catch{}
    let s=d.order?.status;if(!s)return;if(s==='awaiting_payment'&&lee(loca,KP,[]).some(x=>x?.ref===ref&&x.no===true))s='payment_failed';   /* cerró la página del pago */
    if(s==='awaiting_payment'){avisos=[()=>[t('El pedido {x} aún no está pagado. Si acabas de pagarlo, espera un momento y mira cómo va.',{x:ref})+' ',h('a',{class:'mp-atras',href:sigue(ref)},t('Ver cómo va'))]];return}
    enviado='';if(s==='payment_failed'){pon(loca,KP,lee(loca,KP,[]).filter(x=>x?.ref!==ref));avisos=[()=>[t('El pago del pedido {x} no se completó. Lo que elegiste sigue aquí.',{x:ref})]]}else bolsa={};guarda();
  }
  async function abre(){root.replaceChildren(h('p',{},t('Cargando…')));pagando=false;loadBolsa();await vuelta();if(!await trae())return;doc.documentElement.dataset.pedir='listo';pinta()}
  addEventListener('hashchange',()=>{if(loc.hash==='#pedido')try{history.replaceState({mp:1},'')}catch{}pinta(true)});
  addEventListener('pageshow',e=>{if(e.persisted)abre()});
  I.onChange(()=>{if(D)pinta();else ultimo?.();root.querySelector('.idiomas [aria-pressed=true]')?.focus({preventScroll:true})});
  return abre();
}
