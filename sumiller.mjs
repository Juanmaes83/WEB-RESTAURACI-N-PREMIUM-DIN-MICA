/* F4 · El sumiller de tres preguntas (lote F, 28/12/2026). sumiller.html?r=<local>[&c=<código de mesa>]
   Tres preguntas (comida, cuerpo, precio) y hasta tres vinos de la carta PUBLICADA, cada uno con sus motivos. Las cuentas: commerce/sumiller.mjs.
   La bodega de arriba no es adorno: cada botella es un vino de la carta y, al contestar, se retiran las que no encajan.
   «Atrás» del navegador vuelve a la pregunta anterior. Al terminar se vuelve a preguntar al servidor: si un vino se ha agotado mientras tanto, no sale y se dice.
   No pide, no paga y no guarda lo contestado. Solo textContent. Dormido o sin permiso, va a la carta. */
import {fits,find,answers,closest} from './commerce/sumiller.mjs';
import {EN} from './sumiller-en.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,CODE=/^[0-9a-f]{16}$/;
export const cartaUrl=r=>`/?restaurantSite=${encodeURIComponent(r)}&carta=lectura`;
const LIB='./assets/biblioteca/',BOT={tinto:'tinto',blanco:'blanco',rosado:'rosado',espumoso:'cava',generoso:'jerez',dulce:'jerez'},CUP={tinto:'bebidas-vinos/copa-tinto',blanco:'bebidas-vinos/copa-blanco',rosado:'bebidas-vinos/copa-rosado',espumoso:'bebidas-champagne/flauta'};
const FOOD={pescado:'Pescado y marisco',carne:'Carne',arroz:'Arroz y pasta',verdura:'Verdura y ensalada',queso:'Quesos y embutidos',postre:'Postre',todo:'Un poco de todo'},FOODS2={pescado:'pescado y marisco',carne:'carne',arroz:'arroz y pasta',verdura:'verdura y ensalada',queso:'quesos y embutidos',postre:'postres'};
const BODY={ligero:['Ligero','Fresco, fácil de beber'],medio:['Medio','Ni flojo ni pesado'],intenso:['Intenso','Con cuerpo, llena la boca'],igual:['Me da igual']},TYPE={tinto:'tintos',blanco:'blancos',rosado:'rosados',espumoso:'espumosos',generoso:'generosos',dulce:'vinos dulces'};
const ASK={food:'¿Qué vas a comer?',body:'¿Cómo te gusta el vino?',budget:'¿Cuánto quieres gastar?'};
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}n.append(...kids.flat().filter(x=>x!=null&&x!==false));return n};

/* ---------- la bodega: la foto de la pared (1600 × 893, balda a 0,742) y las botellas de verdad de la carta ---------- */
export function cellar(host){
  const W=1600,H=893,LEDGE=.742*H,calm=matchMedia('(prefers-reduced-motion: reduce)'),world=h('div',{class:'sm-mundo'},h('img',{class:'pared',src:LIB+'bodega/pared-bodega.webp',alt:''})),stage=h('div',{class:'sm-escena','aria-hidden':'true'},world),cup=h('div',{class:'sm-copa fuera'},h('img',{alt:''})),nodes=new Map();
  world.append(cup);host.append(stage);let S={wines:[],keep:[],front:null},timer=0;
  const bottle=w=>{const im=h('img',{alt:'',decoding:'async',draggable:'false'}),lib=`${LIB}bodega/botella-${BOT[w.type]||'tinto'}.webp`;im.onerror=()=>{im.onerror=null;im.src=lib};im.onload=()=>lay();im.src=w.image||lib;const n=h('div',{class:'sm-bot','data-vino':w.id},im);world.append(n);return n};
  const wide=(n,k)=>{const i=n.firstElementChild;return i.naturalWidth?Math.min(i.naturalWidth/i.naturalHeight,.62)*k:k*.26};
  function lay(){
    const vw=stage.clientWidth,vh=stage.clientHeight;if(!vw||!vh)return;
    const done=!!S.front,ids=done?S.keep.slice(0,3):S.keep,row=ids.map(id=>[nodes.get(id),wide(nodes.get(id),130)]),front=S.wines.find(w=>w.id===S.front),pour=done&&front?.glass&&CUP[front.type];
    if(pour){const src=`${LIB}${pour}.webp`,i=cup.firstElementChild;if(i.getAttribute('src')!==src){i.onload=()=>lay();i.src=src}row.splice(ids.indexOf(S.front)+1,0,[cup,wide(cup,94)])}
    cup.classList.toggle('fuera',!pour);
    /* la cámara: que quepan todas; como mucho, la botella ocupa el 70 % del alto; y la foto siempre tapa el hueco */
    const min=Math.max(vw/W,.88*vh/LEDGE,.12*vh/(H-LEDGE)),sum=row.reduce((a,[,w])=>a+w,0),gap=done?16:18,best=(vw*.86)/Math.max(sum+gap*(row.length-1),1),s=Math.max(min,Math.min(best,.7*vh/130,3.1)),
      room=vw*.92/s,g=row.length>1?Math.max(-14,Math.min(gap,(room-sum)/(row.length-1))):0;
    let x=W/2-(sum+g*(row.length-1))/2;for(const [n,w] of row){n.style.transform=`translateX(${x.toFixed(1)}px)`;n.dataset.x=(x+w/2).toFixed(0);x+=w+g}
    world.style.transform=`translate(${(vw/2-W/2*s).toFixed(1)}px,${(.88*vh-LEDGE*s).toFixed(1)}px) scale(${s.toFixed(4)})`;
    for(const [id,n] of nodes){n.classList.toggle('fuera',!ids.includes(id));n.classList.toggle('detras',done&&id!==S.front)}
    stage.dataset.botellas=ids.length;stage.dataset.escala=s.toFixed(2);stage.dataset.quieto='0';clearTimeout(timer);timer=setTimeout(()=>{stage.dataset.quieto='1'},calm.matches?0:1100);
  }
  const ro=new ResizeObserver(()=>lay());ro.observe(stage);
  return {show(wines,keep,front=null){for(const w of wines)if(!nodes.has(w.id))nodes.set(w.id,bottle(w));for(const [id,n] of nodes)if(!wines.some(w=>w.id===id)){n.remove();nodes.delete(id)}S={wines,keep,front};lay()}};
}

export async function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,hist=history}={}){
  const I=window.RestaurantIdiomas,t=I.t,html=document.documentElement,q=new URLSearchParams(loc.search),r=q.get('r')||'',code=CODE.test(q.get('c')||'')?q.get('c'):'';I.add(EN);
  const mark=s=>{html.dataset.sumiller=s},money=v=>{const n=I.number(v/100,v%100?2:0);return I.lang()==='en'?'€'+n:n+' €'},many=n=>n===1?t('1 vino'):t('{n} vinos',{n});
  const home=()=>code?h('a',{class:'sm-b',href:`/mesa.html?r=${encodeURIComponent(r)}&c=${code}`},t('Volver a tu mesa')):h('a',{class:'sm-b',href:cartaUrl(r)},t('Ver la carta'));
  /* avisos a pantalla completa: se vuelven a escribir al cambiar de idioma */
  let redraw=()=>{};I.onChange(()=>{document.title=t('El sumiller');redraw()});
  const notice=(text,...more)=>{redraw=()=>root.replaceChildren(h('div',{class:'sm-aviso'},I.picker(),h('p',{role:'status'},t(text)),...more.map(f=>f())));redraw()};
  if(!UUID.test(r)){notice('Este enlace no es válido. Pide ayuda al personal.');mark('invalid');return null}
  const api=body=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'sumiller',...body})}).then(async x=>({status:x.status,...(await x.json().catch(()=>({})))}));

  let D=null;mark('checking');
  try{D=await api({})}catch{}
  if(D&&(D.enabled===false||D.status===404)){mark('asleep');loc.replace?.(cartaUrl(r));return null}
  if(!D?.ok){notice('No se pudo abrir la carta de vinos. Vuelve a intentarlo.',()=>h('button',{class:'sm-b lleno',type:'button',onclick:()=>start({root,loc,fetchImpl,hist})},t('Volver a intentarlo')),home);mark('error');return null}
  /* hablar con una persona: desde la mesa se avisa a la sala con el mismo aviso de «Tu mesa»; sin mesa, se dice a quién preguntar */
  let called='';
  const person=()=>{
    const say=h('p',{class:'sm-nota',role:'status'},called?t(called):''),b=code&&called!=='Este local no tiene avisos desde la mesa. Pregunta a quien te atiende.'&&h('button',{type:'button',class:'sm-b','data-sala':'',disabled:called==='Avisado. Vienen a la mesa y te aconsejan.',onclick:async()=>{
      b.disabled=true;let d=null;try{d=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'call',code,kind:'camarero'})}).then(async x=>({status:x.status,...(await x.json().catch(()=>({})))}))}catch{}
      called=d?.ok?'Avisado. Vienen a la mesa y te aconsejan.':d?.status===503||d?.enabled===false?'Este local no tiene avisos desde la mesa. Pregunta a quien te atiende.':'No se ha podido avisar. Vuelve a intentarlo o pregunta a quien te atiende.';
      say.textContent=t(called);if(d?.status===503||d?.enabled===false)b.remove();else b.disabled=!!d?.ok}},t('Avisar a la sala'));
    return h('section',{class:'sm-persona'},h('p',{},h('b',{},t('¿Prefieres que te aconseje una persona?')),' ',code?null:t('Pregunta al sumiller o a quien te atiende y enséñale esta pantalla.')),b||null,say);
  };
  if(!D.wines.length){notice('Ahora la carta de vinos no se puede elegir desde aquí. En la sala te aconsejan.',person,home);mark('empty');return null}

  /* el precio solo se pregunta si la carta tiene precios con los que contestar */
  const steps=()=>['food','body',...(D.budgets.caps.length||(D.budgets.glass&&D.budgets.bottle)?['budget']:[])];
  let a={},step='food',R=null,front=null,stale=false,gone=[],seq=0,depth=0;
  const scene=h('div',{class:'sm-izq'}),panel=h('main',{class:'sm-panel'}),name=h('p',{class:'sm-local'},D.name||t('El sumiller')),bar=h('header',{class:'sm-barra'},name,I.picker()),say=h('p',{class:'sm-quedan',role:'status'});
  if(D.accent)html.style.setProperty('--marca',D.accent);
  root.replaceChildren(h('div',{class:'sm'},scene,panel));scene.append(bar);const shelf=cellar(scene);
  /* B77 · un vino para cada plato del menú: otra vista con la misma balda. Solo si el local lo ha preparado */
  if(q.has('pases')&&D.menus?.length){const m=await import('./sumiller-pases.mjs');return m.pases({D,api,panel,shelf,name,mark,money,person,cual:q.get('pases'),atras:`${loc.pathname||''}?${[...q].filter(([k])=>k!=='pases').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')}`,why:TYPE,foods:FOODS2,h,repinta:f=>{redraw=f}})}
  const left=()=>D.wines.filter(w=>fits(w,a)),label=(k,v)=>k==='food'?t(FOOD[v]):k==='body'?t(BODY[v][0]):v==='copa'?t('Por copas'):v==='sin'?t('Sin tope'):t('Hasta {p} la botella',{p:money(v)});
  /* cada paso queda en el historial del navegador: «Atrás» devuelve la pregunta anterior con lo que ya habías contestado */
  const save=push=>{const s={sumiller:{a,step,depth}};/* Safari corta a los 100 cambios en 30 segundos: sin sitio en el historial se sigue igual, solo que «Atrás» salta ese paso */try{push?hist.pushState(s,''):hist.replaceState(s,'');return true}catch{return false}};
  function go(next,{push=true,focus=true}={}){if(push)depth++;step=next;if(!save(push)&&push)depth--;if(next==='fin')finish(focus);else{seq++;R=null;ask(focus)}}
  const answer=(k,v)=>{a={...a,[k]:v};save(false);/* la pregunta recuerda lo marcado, por si vuelves */go(steps().find(s=>a[s]==null)||'fin')};
  const again=()=>{a={};go('food')};
  addEventListener('popstate',e=>{const s=e.state?.sumiller;if(!s)return;const x=answers(s.a);a=Object.fromEntries(Object.entries(x).filter(([,v])=>v!=null));depth=s.depth||0;go(steps().includes(s.step)?s.step:'fin',{push:false})});
  const top=focus=>{if(!focus)return;const n=panel.querySelector('h1');n?.focus({preventScroll:true});if(n&&(n.getBoundingClientRect().bottom>innerHeight||scrollY>0))scrollTo({top:0,behavior:'instant'})};
  const count=n=>say.textContent=Object.keys(a).length?(n===0?t('Ninguno encaja del todo: te enseñamos lo más cercano'):n===1?t('Encaja 1 de {m}',{m:D.wines.length}):t('Encajan {n} de {m}',{n,m:D.wines.length})):t('{n} vinos en la carta',{n:D.wines.length});

  function ask(focus){
    mark('question');const all=steps(),i=all.indexOf(step),op=(v,b,small)=>h('button',{type:'button',class:'sm-op','data-op':String(v),'aria-pressed':a[step]===v?'true':'false',onclick:()=>answer(step,v)},h('b',{},b),small&&h('small',{},small));
    const cups=D.wines.map(w=>w.glass).filter(Boolean),ops=step==='food'?Object.keys(FOOD).map(k=>op(k,t(FOOD[k]))):step==='body'?Object.entries(BODY).map(([k,[n,s]])=>op(k,t(n),s&&t(s))):[...D.budgets.caps.map(c=>op(c,label('budget',c))),D.budgets.glass&&op('copa',t('Por copas'),t('Desde {p} la copa',{p:money(Math.min(...cups))})),op('sin',t('Sin tope'))];
    const keep=left();panel.replaceChildren(h('div',{class:'sm-cab'},h('p',{class:'sm-paso'},t('Pregunta {i} de {n}',{i:i+1,n:all.length})),say),h('h1',{tabindex:'-1'},t(ASK[step])),h('div',{class:'sm-ops'+(step==='food'?' dos':''),role:'group','aria-label':t(ASK[step])},ops),step==='food'&&D.menus?.length?h('a',{class:'sm-menu','data-pases':'',href:`?${q.toString()}&pases=${encodeURIComponent(D.menus[0].id)}`},h('b',{},t('¿Vais a tomar un menú?')),h('span',{},t('Un vino para cada plato'))):'',h('div',{class:'sm-pie'},depth>0?h('button',{type:'button',class:'sm-b','data-atras':'',onclick:()=>hist.back()},t('Atrás')):null,home()));
    /* la balda nunca se queda vacía: si nada encaja del todo, lo más cercano */
    count(keep.length);shelf.show(D.wines,keep.length?keep.map(w=>w.id):closest(D.wines,a).map(o=>o.w.id));redraw=()=>{name.textContent=D.name||t('El sumiller');ask(false)};top(focus);
  }
  async function finish(focus){
    const me=++seq,before=D.wines;R=null;const wait=setTimeout(()=>{if(me===seq)panel.replaceChildren(h('p',{class:'sm-nota',role:'status'},t('Buscando en la carta de vinos…')))},350);mark('searching');
    let d=null;try{d=await api({answers:a})}catch{}
    clearTimeout(wait);if(me!==seq)return;
    stale=!d?.ok||!d.result;
    if(!stale){D={...D,...d};gone=before.filter(w=>!d.wines.some(x=>x.id===w.id)).map(w=>w.name);R=d.result}else{gone=[];R=find(D.wines,a)}
    front=R.wines[0]?.id||null;result(focus);
  }
  /* cada motivo dice de dónde sale: de la casa o del tipo de vino en general */
  function why(w,x){
    const T=t(TYPE[w.type]||'tintos'),v={t:T,T:T[0].toUpperCase()+T.slice(1)},f=x.why.food,b=x.why.body,p=x.why.price,out=[];
    if(f?.by==='casa')out.push(f.text?t('La casa lo recomienda con «{d}»: {w}',{d:f.dish,w:f.text}):t('La casa lo recomienda con «{d}».',{d:f.dish}));
    else if(f?.by==='tipo')out.push(t('Los {t} suelen ir bien con {f}.',{...v,f:t(FOODS2[f.food])}));
    if(b&&a.body&&a.body!=='igual')out.push(b.by==='casa'?t({ligero:'Cuerpo ligero, según la casa.',medio:'Cuerpo medio, según la casa.',intenso:'Cuerpo intenso, según la casa.'}[b.body]):t({ligero:'Los {t} suelen ser ligeros.',medio:'Los {t} suelen tener cuerpo medio.',intenso:'Los {t} suelen ser intensos.'}[b.body],v));
    if(p?.glass)out.push(t('Se sirve por copas, a {p}.',{p:money(p.glass)}));else if(p?.cap&&p.bottle)out.push(t('La botella cuesta {p}: dentro de tus {c}.',{p:money(p.bottle),c:money(p.cap)}));
    return out;
  }
  /* en qué no coincide, sin disimularlo */
  const but=(w,x)=>(x.miss||[]).map(m=>m.k==='body'?t(m.than==='mas'?'Es más intenso de lo que pedías.':'Es más ligero de lo que pedías.'):m.k==='budget'?t('Cuesta {p}: {d} más de lo que pedías.',{p:money(m.bottle),d:money(m.over)}):m.k==='glass'?(m.bottle?t('No se sirve por copas. La botella cuesta {p}.',{p:money(m.bottle)}):t('No se sirve por copas.')):m.k==='price'?t('No sabemos su precio: pregúntalo en la sala.'):t(m.some?'Con {f} puede ir, pero no es lo más habitual.':'No es lo habitual con {f}. Mejor pregunta en la sala.',{f:t(FOODS2[m.food])}));
  function result(focus){
    const n=R.wines.length,wines=R.wines.map(x=>({x,w:D.wines.find(w=>w.id===x.id)})).filter(o=>o.w),chips=h('ul',{class:'sm-resp','aria-label':t('Tus respuestas')},steps().filter(k=>a[k]!=null).map(k=>h('li',{},h('button',{type:'button','data-cambiar':k,'aria-label':t('Cambiar: {x}',{x:label(k,a[k])}),onclick:()=>go(k)},label(k,a[k])))));
    const warn=[gone.length&&h('p',{class:'sm-ojo','data-agotado':''},t('Mientras elegías se ha acabado: {x}.',{x:gone.join(', ')})),stale&&h('p',{class:'sm-ojo','data-sinred':''},t('Sin conexión: esto es lo que había en la carta hace un momento. Confírmalo con el personal.'))];
    const foot=[h('div',{class:'sm-pie'},h('button',{type:'button',class:'sm-b','data-atras':'',onclick:()=>hist.back()},t('Atrás')),h('button',{type:'button',class:'sm-b','data-nuevo':'',onclick:again},t('Empezar de nuevo')),home()),h('p',{class:'sm-nota'},t('Solo para mayores de 18 años. Si tienes alergias, pregunta al personal.'))];
    if(depth<1)foot[0].firstChild.remove();
    if(R.close)say.textContent='';else count(R.total);
    const O={budget:o=>o.to==='sin'?t('Sin tope de precio: {v}',{v:many(o.count)}):t('Hasta {p} la botella: {v}',{p:money(o.to),v:many(o.count)}),body:o=>t({ligero:'Más ligero: {v}',medio:'De cuerpo medio: {v}',intenso:'Más intenso: {v}'}[o.to],{v:many(o.count)}),food:o=>t('Para comer de todo: {v}',{v:many(o.count)})},close=!!R.close;
    if(!n){/* solo si no queda ni un vino en la carta */
      panel.replaceChildren(h('h1',{tabindex:'-1'},t('Ahora mismo no queda vino que recomendarte')),chips,...warn.filter(Boolean),person(),...foot);shelf.show(D.wines,[]);mark('none');
    }else{
      const list=h('ul',{class:'sm-lista'},wines.map(({w,x})=>{const on=w.id===front,id='sm-'+w.id.replace(/\W/g,'_'),price=[w.glass&&t('Copa {p}',{p:money(w.glass)}),w.bottle&&t('Botella {p}',{p:money(w.bottle)})].filter(Boolean);
        return h('li',{class:'sm-vino'+(on?' es':''),'data-vino':w.id},h('button',{type:'button','aria-expanded':on?'true':'false','aria-controls':id,onclick:()=>{front=w.id;result(false);panel.querySelector(`[aria-controls="${id}"]`)?.focus({preventScroll:true})}},h('b',{},w.name),h('span',{class:'datos'},[w.do,w.vintage,w.grape].filter(Boolean).join(' · ')),h('span',{class:'precio'},price.length?price.map(p=>h('span',{},p)):h('span',{},'—'))),
          h('div',{class:'sm-mas',id,hidden:!on},w.notes&&h('p',{},w.notes),!price.length&&h('p',{},t('Precio: pregunta al personal')),why(w,x).length?h('ul',{'aria-label':t('Por qué')},why(w,x).map(s=>h('li',{},s))):null,but(w,x).length?h('ul',{class:'sm-pero','aria-label':t('En qué no coincide')},but(w,x).map(s=>h('li',{},s))):null))}));
      panel.replaceChildren(h('div',{class:'sm-cab'},say),h('h1',{tabindex:'-1'},t(close?(n===1?'Este es el que más se acerca':'Los que más se acercan'):n===1?'Este es tu vino':n===2?'Estos son tus dos vinos':'Estos son tus tres vinos')),chips,...warn.filter(Boolean),close?h('p',{},t('Ninguno cumple todo lo que has pedido. Te decimos en qué no coincide cada uno.')):R.total>3?h('p',{class:'sm-nota'},t('Hay {n} que encajan. Te enseñamos los tres primeros.',{n:R.total})):null??'',list,h('p',{},t('Enséñale esta pantalla a quien te atiende. Aquí no se pide ni se paga nada.')),close&&R.other.length?h('div',{class:'sm-otros'},h('p',{},t('O cambia una respuesta:')),h('div',{class:'sm-ops'},R.other.map(o=>h('button',{type:'button',class:'sm-op','data-otro':o.change,onclick:()=>answer(o.change,o.to)},h('b',{},O[o.change](o)))))):'',person(),...foot,wines.some(o=>o.w.sample)||wines.some(o=>o.w.glass)?h('p',{class:'sm-nota'},t('Las botellas y copas son imágenes orientativas.')):'');
      shelf.show(D.wines,wines.map(o=>o.w.id),front);mark(close?'near':'result');
    }
    redraw=()=>{name.textContent=D.name||t('El sumiller');result(false)};top(focus);
  }
  /* al recargar se sigue donde estabas */
  const s0=hist.state?.sumiller;if(s0){const x=answers(s0.a);a=Object.fromEntries(Object.entries(x).filter(([,v])=>v!=null));depth=s0.depth||0;go(steps().includes(s0.step)?s0.step:steps().find(s=>a[s]==null)||'fin',{push:false,focus:false})}else go('food',{push:false,focus:false});
  return {state:()=>({a,step,R,front,stale,gone,wines:D.wines.length}),missing:I.missing};
}
