/* Studio · «Tu carta y tu TPV» (29/12/2026, dormido con TPV_PAREJAS_TEST). Dentro del TPV del local (studio-pos.mjs).
   Cada código del TPV se empareja con un plato o una copa de la carta publicada. Las cuentas y las sugerencias vienen
   del servidor (integrations/pos-parejas.mjs). Aquí no se guarda nada hasta pulsar Guardar. Ver docs/PAREJAS-TPV.md */
import {EN} from './tpv-parejas-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(3))if(k!=null&&k!==false)n.append(k);return n};
const need=(src,key)=>new Promise((ok,no)=>{if(window[key])return ok();const s=document.createElement('script');s.src='./'+src;s.onload=ok;s.onerror=no;document.head.append(s)});
const FUERA='tpv:fuera',plain=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* «12,50 €» → 1250; lo que no sea un precio suelto → null, y entonces no se compara */
export const priceMinor=v=>{const m=/^\s*(\d{1,4})(?:[.,](\d{1,2}))?\s*€?\s*$/.exec(String(v??''));return m?+m[1]*100+(m[2]?+m[2].padEnd(2,'0'):0):null};
const CSS=`.tp{--tp-l:#cfc7b7;--tp-s:#5f594e;margin-top:18px;padding-top:18px;border-top:1px solid var(--tp-l);color:#1d1b17;min-width:0;container-type:inline-size}
.tp :is(h5,p,ul){margin:0}#studio .rs-pos .tp h5,.tp h5{margin:0;font:400 clamp(24px,7cqi,32px)/1.12 var(--serif,"Playfair Display",Georgia,serif);letter-spacing:0;text-transform:none}
.tp .tp-c{margin-top:6px;color:var(--tp-s);font-size:15px;line-height:1.45;max-width:56ch}
.tp-go{margin:16px 0 14px}.tp-go b{font-size:17px;font-variant-numeric:tabular-nums}.tp-bar{height:8px;margin:8px 0 6px;background:#e3dccf}.tp-bar i{display:block;height:100%;background:var(--studio-accent,#8f3a1c)}
.tp button,.tp select,.tp input{box-sizing:border-box;min-height:44px;font:inherit;font-size:16px;color:#1d1b17;border-radius:0;letter-spacing:0;text-transform:none}
.tp button{padding:9px 14px;border:1px solid #1d1b17;background:transparent;font-weight:600;font-size:15px;cursor:pointer}.tp button:hover{background:#1d1b17;color:#fffdf8}.tp button[aria-pressed=true],.tp .tp-save{background:#1d1b17;color:#fffdf8}.tp button:disabled{opacity:.6;cursor:progress}
.tp :is(button,select,input):focus-visible{outline:3px solid var(--studio-accent,#8f3a1c);outline-offset:2px}
.tp-f{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.tp-f>div{display:flex;gap:8px;flex-wrap:wrap}.tp-f input{flex:1 1 200px;min-width:0;padding:8px 10px;border:1px solid #8d8678;background:#fff}
.tp ul{list-style:none;padding:0;border-top:1px solid var(--tp-l)}.tp li{display:grid;gap:8px;padding:14px 0;border-bottom:1px solid var(--tp-l);min-width:0}.tp li[data-new]{box-shadow:inset 4px 0 var(--studio-accent,#8f3a1c);padding-left:14px}
#studio .tp .tp-n,.tp .tp-n{font-size:17px;font-weight:600;line-height:1.25;overflow-wrap:anywhere}.tp-d{margin-top:3px!important;color:var(--tp-s);font-size:14px;line-height:1.4;font-variant-numeric:tabular-nums}
.tp select{width:100%;min-width:0;padding:8px 10px;border:1px solid #8d8678;background:#fff;text-overflow:ellipsis}.tp-h{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:15px}.tp-w{color:#8a2b0f;font-size:14px;line-height:1.4}
.tp-end{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;padding:12px 0;background:#fffdf8;border-top:1px solid #1d1b17}.tp-end span{flex:1 1 150px;font-size:15px}.tp-end .tp-save{flex:1 1 200px}.tp .tp-live{margin-top:10px;font-size:15px}
@container (min-width:560px){.tp li{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}`;

export async function mountPairs(host,{call}){
  await need('dos-idiomas.js','RestaurantIdiomas');const I=window.RestaurantIdiomas,t=I.t;I.add(EN);
  if(!document.getElementById('tp-css'))document.head.append(Object.assign(document.createElement('style'),{id:'tp-css',textContent:CSS}));
  let D=null,state='wait',draft=new Map(),show='pending',q='',note='',saving=false;
  const box=h('section',{class:'tp','aria-labelledby':'tp-t'}),live=h('p',{class:'tp-live',role:'status'});host.replaceChildren(box);
  const loc=()=>I.lang()==='en'?'en-GB':'es-ES',money=m=>(m/100).toLocaleString(loc(),{style:'currency',currency:'EUR'}),P=(c,...k)=>h('p',{class:c},...k);
  const dish=id=>D.catalog.find(c=>c.id===id),title=p=>p.name||t('Código {c}',{c:p.code}),to=p=>draft.has(p.code)?draft.get(p.code):p.to;
  const set=(p,v)=>{v=v||null;if(v===(p.to||null))draft.delete(p.code);else draft.set(p.code,v);note=''};
  const hint=p=>!to(p)&&p.hint&&dish(p.hint)?dish(p.hint):null;
  const options=p=>{const v=to(p)||'',groups=new Map();for(const c of D.catalog){const g=c.group==='bodega'?t('Bodega'):c.group||t('Platos');if(!groups.has(g))groups.set(g,[]);groups.get(g).push(c)}
    const o=(value,label)=>h('option',{value,selected:value===v},label);
    return [o('',t('Sin emparejar')),o(FUERA,t('No es un plato (bolsa, extra…)')),v&&v!==FUERA&&!dish(v)?o(v,t('Ya no está en la carta')):null,
      [...groups].map(([g,l])=>h('optgroup',{label:g},l.map(c=>o(c.id,c.name+(c.price?' · '+c.price:'')))))]};
  const row=p=>{const v=to(p),d=v&&v!==FUERA?dish(v):null,s=hint(p),b=priceMinor((d||s)?.price),warn=(d||s)&&b!==null&&p.unitMinor!==null&&b!==p.unitMinor;
    return h('li',{'data-code':p.code,'data-new':draft.has(p.code)},
      h('div',{},P('tp-n',title(p)),P('tp-d',[p.name?t('Código {c}',{c:p.code}):null,t('{n} vendidos',{n:p.units}),p.unitMinor!==null?t('{a} la unidad',{a:money(p.unitMinor)}):null].filter(Boolean).join(' · '))),
      h('div',{style:'display:grid;gap:8px;min-width:0'},h('select',{'aria-label':t('Plato de la carta para {x}',{x:title(p)}),onchange:e=>{set(p,e.target.value);draw(p.code,'select')}},options(p)),
        v&&v!==FUERA&&!d?P('tp-w',t('Ya no está en la carta')):null,
        s?h('div',{class:'tp-h'},h('span',{},t('Se llama igual: '),h('b',{},s.name)),h('button',{type:'button','aria-label':t('Usar {y} para {x}',{y:s.name,x:title(p)}),onclick:()=>{set(p,s.id);draw(p.code,'select')}},t('Usar'))):null,
        warn?P('tp-w',t('El precio no coincide: {a} en el TPV, {b} en la carta.',{a:money(p.unitMinor),b:money(b)})):null))};
  /* un código recién emparejado sigue a la vista hasta guardar: que no desaparezca de debajo del dedo */
  const todo=p=>draft.has(p.code)||!p.to||p.state==='gone';
  function list(){const k=plain(q).trim(),l=D.items.filter(p=>(show==='all'||todo(p))&&(!k||plain(p.name+' '+p.code).includes(k)));
    return l.length?h('ul',{},l.map(row)):P('tp-c',k?t('Nada con ese nombre.'):t('Todo emparejado.'))}
  async function save(){saving=true;note=t('Guardando…');draw();
    const r=await call({action:'pairs-save',products:Object.fromEntries(draft)}).catch(()=>({}));saving=false;
    if(r.ok){D=r;draft.clear();note=t('Guardado.')}else note=r.reason==='pairs'?t('Un plato ha cambiado en la carta. Vuelve a elegirlo.'):t('No se ha guardado. Tus cambios siguen aquí.');draw();live.tabIndex=-1;live.focus()}
  function draw(code,sel){
    const head=[h('h5',{id:'tp-t'},t('Tu carta y tu TPV')),P('tp-c',t('Di qué plato es cada código del TPV. Vale también para lo que ya has vendido.'))];live.textContent=note;
    if(state!=='ready'){box.replaceChildren(...head,P('tp-live',t(state==='wait'?'Leyendo lo que ha vendido tu TPV…':state==='unpublished'?'Publica tu carta primero: los productos se emparejan con lo publicado.':'No se ha podido leer. Prueba otra vez.')),
      ...(state==='error'?[h('button',{type:'button',onclick:load},t('Probar otra vez'))]:[]));return}
    const others=D.others.length?P('tp-w',t('También llegan ventas de «{x}», que no es el TPV enlazado. No se cuentan aquí.',{x:D.others.map(s=>s.replace(/^tpv:/,'')).join(', ')})):null;
    if(!D.items.length){box.replaceChildren(...[...head,P('tp-live',t(D.totals?'Tu TPV envía el total de cada venta, sin decir qué platos son. No hay nada que emparejar.':'Tu TPV aún no ha enviado ventas con productos. Aparecerán aquí en cuanto lleguen.')),others].filter(Boolean));return}
    const done=p=>{const v=to(p);return v===FUERA||!!(v&&dish(v))},n=D.items.filter(done).length,all=D.items.reduce((s,p)=>s+p.minor,0),got=D.items.filter(done).reduce((s,p)=>s+p.minor,0),pct=all?Math.floor(got/all*100):100,same=D.items.filter(hint),left=D.items.filter(todo).length;
    const tab=(k,label)=>h('button',{type:'button','data-ver':k,'aria-pressed':String(show===k),onclick:()=>{show=k;draw();box.querySelector(`[data-ver=${k}]`).focus()}},label),body=h('div',{'data-lista':''},list());
    const find=h('input',{type:'search','aria-label':t('Buscar por nombre o código'),placeholder:t('Buscar por nombre o código'),value:q,oninput:e=>{q=e.target.value;body.replaceChildren(list())}});
    box.replaceChildren(...[...head,h('div',{class:'tp-go'},h('b',{},draft.size?t('{a} de {b} códigos al guardar',{a:n,b:D.items.length}):t('{a} de {b} códigos resueltos',{a:n,b:D.items.length})),h('div',{class:'tp-bar','aria-hidden':'true'},h('i',{style:`width:${pct}%`})),P('tp-d',(draft.size?t('Al guardar, el {p} % de lo vendido tendrá nombre.',{p:pct}):t('{p} % de lo vendido ya tiene nombre.',{p:pct}))+' '+t('Ventas de los últimos 90 días.'))),others,
      same.length>1?h('button',{type:'button','data-iguales':'',onclick:()=>{for(const p of same)set(p,p.hint);draw();box.querySelector('.tp-save')?.focus()}},t('Usar las {n} que se llaman igual',{n:same.length})):null,
      h('div',{class:'tp-f'},h('div',{role:'group','aria-label':t('Qué códigos ver')},tab('pending',t('Pendientes ({n})',{n:left})),tab('all',t('Todos ({n})',{n:D.items.length}))),find),body,
      D.more?P('tp-d',t('Se muestran los 500 más vendidos. Faltan {n}.',{n:D.more})):null,live,
      draft.size?h('div',{class:'tp-end'},h('span',{},t('Cambios sin guardar: {n}',{n:draft.size})),h('button',{type:'button',disabled:saving,onclick:()=>{draft.clear();note='';draw()}},t('Descartar')),
        h('button',{type:'button',class:'tp-save',disabled:saving,onclick:save},draft.size===1?t('Guardar un cambio'):t('Guardar {n} cambios',{n:draft.size}))):null].filter(Boolean));
    if(code)[...box.querySelectorAll('li')].find(x=>x.dataset.code===code)?.querySelector(sel)?.focus();
  }
  async function load(){state='wait';draw();const r=await call({action:'pairs'}).catch(()=>({}));if(r.ok){D=r;state='ready'}else state=r.reason==='unpublished'?'unpublished':'error';draw()}
  I.onChange(()=>draw());await load();
}
