/* F58 · Studio · Lo que deja cada plato (1/1/2027, dormido con COSTES_TEST). En «Tu carta», junto a «Platos y precios».
   Cada plato es su foto con un aro: lo que queda, lo que cuesta y el IVA. Las cuentas son las de commerce/costes.mjs, las mismas que hace el servidor al guardar.
   Lo escrito se guarda con el botón, no solo. Nada de esto va en el proyecto: el proyecto se publica con la web. Ver docs/COSTE-POR-PLATO.md */
import {TOPE,UNIDADES,plano,libro,linea,coste,indice,reparto,centimos,numero} from './commerce/costes.mjs';
import {EN} from './costes-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k==='value')n.value=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const NS='http://www.w3.org/2000/svg',svg=(tag,a)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
/* #studio lleva botones con mucho peso: el :is() iguala, dentro y fuera del Studio */
const U=':is(#studio,body) .cst',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const CSS=`${U}{--q:#1c5a45;--c:#d08a35;--i:#b9ae98;--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;--mal:#9b1c1c;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box}${U} :is(h4,h5,p,ul,li,figure,dl,dd,dt,fieldset,legend){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:normal;text-transform:none;min-width:0}
${U} .cst-t{font:400 clamp(27px,7.4cqi,38px)/1.1 ${SERIF};text-wrap:balance}${U} .cst-in{margin-top:8px;max-width:60ch;color:var(--suave);font-size:16px;line-height:1.45}${U} .cst-n{font-size:15px;line-height:1.45;color:var(--suave);max-width:60ch}
${U} button{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;color:var(--tinta);font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:normal;text-transform:none;cursor:pointer}${U} button.si,${U} button[aria-pressed=true]{background:var(--tinta);color:#fffdf8}${U} button[aria-disabled=true]{opacity:.6;cursor:progress}
${U} :is(button,input,select):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} .cst-nav{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px}
${U} .cst-lema{font:400 clamp(22px,6cqi,30px)/1.2 ${SERIF};max-width:26ch;text-wrap:balance;font-variant-numeric:lining-nums}${U} .cst-lema+p{margin-top:8px}${U} h5{font-family:inherit;font-weight:600;font-size:16px;line-height:1.3;padding-top:16px;margin:26px 0 16px;border-top:1px solid var(--linea)}
${U} .cst-mesa{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(132px,46%),1fr));gap:26px 16px}${U} .cst-mesa button{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:start;gap:3px;width:100%;height:100%;padding:0 0 6px;border:0;background:none;text-align:center;font-weight:400}${U} .cst-mesa b{margin-top:9px;font-weight:600;font-size:16px;line-height:1.25;overflow-wrap:anywhere}${U} .cst-mesa span{font-size:15px;line-height:1.3;color:var(--suave)}${U} .cst-mesa .no{color:var(--mal);font-weight:600}
${U} .cst-aro{position:relative;display:block;width:100%;max-width:168px;aspect-ratio:1}${U} .cst-aro svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}${U} .cst-aro circle{fill:none;stroke-width:9}${U} .cst-aro .g{stroke:#e9e2d3}${U} .cst-aro .sin{stroke:#8d8678;stroke-width:1.5;stroke-dasharray:3 4}${U} .cst-aro .q{stroke:var(--q)}${U} .cst-aro .c{stroke:var(--c)}${U} .cst-aro .i{stroke:var(--i)}${U} .cst-aro[data-mal] .c{stroke:var(--mal)}
${U} .cst-aro img,${U} .cst-aro em{position:absolute;inset:12.5%;width:75%;height:75%;border-radius:50%;object-fit:cover;background:#e9e2d3}${U} .cst-aro em{display:grid;place-items:center;font:400 34px/1 ${SERIF};color:var(--suave)}${U} .cst-mesa button:hover .cst-aro img{transform:scale(1.03)}
${U} .cst-pasa{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;margin:18px 0 20px}${U} .cst-pasa div{display:flex;gap:8px}${U} .cst-pl{display:grid;gap:26px}${U} .cst-pl .cst-aro{max-width:min(300px,78cqi);margin:0 auto 18px}${U} .cst-pl .cst-aro em{font-size:72px}${U} .cst-pl h4{font-weight:600;font-size:17px;line-height:1.3;color:var(--suave);overflow-wrap:anywhere}${U} .cst-di{margin-top:4px!important;font:400 clamp(27px,8cqi,40px)/1.12 ${SERIF}!important;text-wrap:balance;min-height:2.24em;font-variant-numeric:lining-nums!important}
${U} .cst-rep{display:grid;margin:14px 0 12px;border-top:1px solid var(--linea)}${U} .cst-rep div{display:grid;grid-template-columns:16px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--linea)}${U} .cst-rep i{width:14px;height:14px;border-radius:50%;background:var(--k,transparent)}${U} .cst-rep dd{font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}${U} .cst-rep .tot :is(dt,dd){font-weight:700}
${U} .cst-prueba{display:grid;gap:6px;margin-top:18px}${U} .cst-prueba label{font-weight:600;font-size:16px;line-height:1.3}${U} input[type=range]{width:100%;height:44px;margin:0;padding:0;border:0;background:none;accent-color:var(--tinta);cursor:pointer}
${U} label{width:auto;margin:0;color:inherit;letter-spacing:0;text-transform:none;text-align:left}${U} button[hidden]{display:none}${U} .cst-como{display:grid;gap:8px;margin-bottom:20px}${U} .cst-como legend{font-weight:600;padding-bottom:8px}${U} .cst-como label{position:relative;display:flex;flex-direction:row;justify-content:flex-start;align-items:center;min-height:48px;font-size:16px;padding:10px 14px 10px 46px;border:1px solid var(--linea);cursor:pointer;font-weight:600;line-height:1.25}${U} .cst-como label:has(:checked){border-color:var(--tinta);box-shadow:inset 0 0 0 1px var(--tinta)}${U} .cst-como input{position:absolute;left:14px;width:20px;height:20px;margin:0;accent-color:var(--tinta)}
${U} .cst-c{display:grid;gap:5px;align-content:start;font-weight:600;font-size:15px;line-height:1.3}${U} .cst-c :is(input,select){width:100%;min-width:0;min-height:48px;margin:0;padding:9px 11px;border:1px solid #8d8678;border-radius:0;background:#fff;color:var(--tinta);font-family:inherit;font-weight:400;font-size:17px;line-height:1.3}${U} .cst-c select{appearance:none;-webkit-appearance:none;padding-right:26px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%231d1b17' stroke-width='2'/%3E%3C/svg%3E") no-repeat right 9px center}${U} .cst-c select:disabled{opacity:1;background:#f1ebe0;color:var(--tinta)}${U} .cst-c [aria-invalid=true]{border:2px solid var(--mal)}${U} .cst-c small{font-family:inherit;font-weight:600;font-size:14px;line-height:1.3;color:var(--mal)}${U} .cst-c small:empty{display:none}${U} .cst-corto{max-width:280px}
${U} .cst-l{display:grid;gap:14px;margin:18px 0}${U} .cst-l>li{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px 10px;padding:14px;border:1px solid var(--linea);background:#fffdf8}${U} .cst-l .nom{grid-column:1/-1}${U} .cst-l .a2{grid-column:span 2}${U} .cst-l .a3{grid-column:span 3}${U} .cst-l .pie{grid-column:span 4;align-self:end;min-height:48px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font-variant-numeric:tabular-nums}${U} .cst-l .pie p{flex:1 1 60px;font-size:15px}${U} .cst-l .pie b{font-weight:600}
${U} .cst-suma{display:flex;flex-wrap:wrap;gap:4px 26px;margin:0 0 16px;font-variant-numeric:tabular-nums}
${U} .cst-iva{margin-top:30px;padding-top:18px;border-top:1px solid var(--linea)}${U} .cst-g{position:sticky;bottom:var(--pie,0px);z-index:3;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin-top:22px;padding:12px 14px;background:var(--tinta);color:#fffdf8}${U} .cst-g[hidden]{display:none}${U} .cst-g p{flex:1 1 200px;font-size:16px;line-height:1.35}${U} .cst-g button{border-color:#fffdf8;background:#fffdf8;color:var(--tinta)}${U} .cst-g button:focus-visible{outline-color:#8fc0ff}
@container(min-width:720px){${U} .cst-mesa{grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:34px 22px}${U} .cst-pl{grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:44px;align-items:start}${U} .cst-ver{position:sticky;top:64px}${U} .cst-como{grid-template-columns:1fr 1fr}${U} .cst-como legend{grid-column:1/-1}${U} .cst-l.desp{grid-template-columns:1fr 1fr;align-items:start}${U} .cst-l .nom.con{grid-column:span 4}${U} .cst-l .pie{grid-column:1/-1}}
@container(max-width:290px){${U} .cst-l>li{padding:12px 10px;gap:12px 8px}${U} .cst-l .a2{grid-column:span 3}${U} .cst-l .pie{grid-column:1/-1}}
@media(prefers-reduced-motion:no-preference){${U} .cst-aro circle{transition:stroke-dasharray .35s ease-out,stroke-dashoffset .35s ease-out}${U} .cst-aro img{transition:transform .3s ease-out}}
@media(forced-colors:active){${U} .cst-aro circle{forced-color-adjust:none}${U} .cst-rep i{forced-color-adjust:none}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'costes-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

/* los platos de la carta, con el precio que entiende el Pedido. El más bajo si tiene varios */
export function platosDe(config,modelo=globalThis.RestaurantOrderModel){
  const en=config?.i18n?.en?.dishes||{},L=(config?.dishes||[]).filter(d=>d?.id&&d.enabled!==false&&String(d.name||'').trim()),cat=modelo.catalog(L,modelo.normalize(config?.modules?.order),[]);
  return L.map(d=>{const c=cat.get(d.id),v=(c?.variants||[]).map(x=>x.price).filter(Number.isFinite),p=v.length?Math.min(...v):c?.price;
    return {id:d.id,es:d.name.trim(),en:String(en[d.id]?.name||'').trim()||d.name.trim(),image:(d.cloudPath&&globalThis.RestaurantCloudPreview?.url?.(d.cloudPath))||(typeof d.image==='string'?d.image:d.image?.src||''),precio:Number.isFinite(p)&&p>0?Math.round(p*100):null,varios:new Set(v).size>1}});
}

export async function mountCostes(host,{call,platos,first=null}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('cst-css'))document.head.append(h('style',{id:'cst-css'},CSS));
  const en=()=>I.lang()==='en',loc=()=>en()?'en-GB':'es-ES',euros=m=>(m/100).toLocaleString(loc(),{style:'currency',currency:'EUR',minimumFractionDigits:m%100?2:0}),escrito=m=>m==null?'':(m/100).toFixed(2).replace('.',en()?'.':','),num=n=>String(n).replace('.',en()?'.':','),lista=a=>new Intl.ListFormat(loc(),{type:'conjunction'}).format(a);
  const box=h('div',{class:'cst','data-costes-panel':''}),cuerpo=h('div'),barra=h('div',{class:'cst-g',hidden:true}),live=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'});host.append(box);
  let state='wait',D=null,W=null,P=[],vista='platos',plato=first,orden=[],prueba=null,sucio=false,guardando=false,nota='',choque=false,mal=new Map(),sig=0;
  const nombre=p=>en()?p.en:p.es,por=()=>new Map(P.map(p=>[p.id,p])),P1=(c,...k)=>h('p',{class:c},...k);

  /* lo que se está escribiendo: textos tal cual, para no perder ni cambiar lo que se teclea */
  function abre(){
    const ings=D.book.ingredientes.map(i=>({id:i.id,nombre:i.nombre,unidad:i.unidad,precio:escrito(i.precio),merma:String(i.merma)})),m=new Map(ings.map(i=>[i.id,i]));
    W={iva:num(D.vat),mano:{},ings,rec:Object.fromEntries(Object.entries(D.book.recetas).map(([id,r])=>[id,{raciones:String(r.raciones),lineas:r.lineas.map(l=>({k:++sig,ing:m.get(l.ing),cantidad:num(l.cantidad)}))}]))};
    for(const [id,c] of Object.entries(D.costs))if(!W.rec[id])W.mano[id]=escrito(c);
    sucio=false;choque=false;mal=new Map();prueba=null;
  }
  const nuevo=()=>({id:'i'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join(''),nombre:'',unidad:'kg',precio:'',merma:'0'});
  const entero=(s,min,max)=>{const n=/^\d{1,4}$/.test(String(s).trim())?Number(s):NaN;return n>=min&&n<=max?n:NaN};
  const limpio=i=>{const p=centimos(i.precio),m=entero(i.merma===''?0:i.merma,0,TOPE.merma);return {id:i.id,nombre:i.nombre,unidad:i.unidad,precio:Number.isNaN(p)||Number.isNaN(m)?null:p,merma:Number.isNaN(m)?0:m}};
  /* el coste de un plato con lo escrito ahora: número, o null si falta algo */
  function costeDe(id){
    const r=W.rec[id];if(!r){const c=centimos(W.mano[id]);return Number.isNaN(c)?null:c}
    const n=entero(r.raciones,1,TOPE.raciones);if(Number.isNaN(n)||!r.lineas.length)return null;
    const L=r.lineas.map(l=>({ing:l.ing.id,cantidad:numero(l.cantidad)}));return L.some(l=>!(l.cantidad>0))?null:coste({raciones:n,lineas:L},indice(r.lineas.map(l=>limpio(l.ing))));
  }
  const iva=()=>{const v=Number(String(W.iva).replace(',','.').replace('%','').trim()||NaN);return v>=0&&v<=30?v:null};
  const rep=(p,precio=p.precio)=>reparto(precio,costeDe(p.id),iva()??D.vat);
  const empezado=id=>!!W.rec[id]||!!W.mano[id];
  function ordena(){const R=P.map(p=>({p,r:rep(p)})),con=R.filter(x=>x.r?.pct!=null).sort((a,b)=>a.r.pct-b.r.pct);orden=[...con,...R.filter(x=>x.r?.pct==null)].map(x=>x.p.id);return {con:con.map(x=>x.p),sin:R.filter(x=>x.r?.pct==null).map(x=>x.p)}}

  /* el aro: lo que queda, lo que cuesta y el IVA, en ese orden desde arriba. Se mueve sin volver a pintarse */
  function aro(p){
    const r=44.5,L=2*Math.PI*r,s=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'}),C=k=>{const c=svg('circle',{cx:50,cy:50,r,class:k});s.append(c);return c},g=C('g'),sin=C('sin'),parts={q:C('q'),c:C('c'),i:C('i')};
    const letra=()=>h('em',{'aria-hidden':'true'},nombre(p).slice(0,1).toUpperCase()),n=h('span',{class:'cst-aro'},s);
    if(p.image){const i=h('img',{src:p.image,alt:'',loading:'lazy',decoding:'async',onerror:()=>i.replaceWith(letra())});n.append(i)}else n.append(letra());
    const pon=x=>{const hay=x&&x.coste!=null,total=x?.precio||1,f=hay?{q:Math.max(0,x.queda)/total,c:Math.min(x.coste,x.neto)/total,i:x.iva/total}:{q:0,c:0,i:0};let a=0;n.toggleAttribute('data-mal',hay&&x.queda<0);g.style.display=hay?'':'none';sin.style.display=hay?'none':'';
      for(const k of ['q','c','i']){const w=f[k]*L,hueco=w>3?1.4:0;parts[k].setAttribute('stroke-dasharray',`${Math.max(0,w-hueco).toFixed(2)} ${L.toFixed(2)}`);parts[k].setAttribute('stroke-dashoffset',(-a*L).toFixed(2));parts[k].style.visibility=w>.05?'':'hidden';a+=f[k]}};
    return {n,pon};
  }
  const err=k=>mal.has(k)?t(...mal.get(k)):'';
  function campo(k,nom,valor,pon,{cls='cst-c',...a}={}){
    const e=h('small',{id:'cst-e-'+k},err(k)),i=h('input',{type:'text',autocomplete:'off',value:valor,'data-k':k,'aria-invalid':mal.has(k)?'true':null,'aria-describedby':'cst-e-'+k,...a});
    i.addEventListener('input',()=>{pon(i.value);if(mal.delete(k)){i.removeAttribute('aria-invalid');e.textContent=''}toca()});return h('label',{class:cls},h('span',{},t(nom)),i,e);
  }
  let vivo=()=>{};
  function toca(){sucio=true;nota='';choque=false;vivo();pieza()}
  function pieza(){
    barra.hidden=!sucio&&!nota;if(barra.hidden){barra.replaceChildren();return}
    const dice=t(guardando?'Guardando…':nota||'Tienes cambios sin guardar.');let p=barra.querySelector('p'),b=barra.querySelector('button');if(!p){p=h('p');b=h('button',{type:'button','data-k':'guardar',onclick:()=>choque?carga():guarda()});barra.replaceChildren(p,b)}
    p.textContent=dice;b.textContent=t(choque?'Ver los suyos':'Guardar');b.hidden=!sucio;b.toggleAttribute('aria-disabled',false);if(guardando)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');
  }
  const di=s=>{live.textContent='';setTimeout(()=>{live.textContent=s},30)};

  /* ---------- la mesa ---------- */
  function mesa(){
    const {con,sin}=ordena(),rojos=con.filter(p=>rep(p).queda<0),peor=con[0];
    const tarjeta=p=>{const r=rep(p),a=aro(p),hay=r?.coste!=null;a.pon(r);const abajo=!p.precio?['Sin precio en la carta',{x:nombre(p)},'{x}: sin precio en la carta']:!hay?[empezado(p.id)?'Falta un dato':'Sin coste',{x:nombre(p)},'{x}: sin coste todavía']:r.queda<0?['Pierdes {q}',{q:euros(-r.queda),x:nombre(p)},'{x}: pierdes {q}']:['Te quedan {q}',{q:euros(r.queda),p:euros(p.precio),x:nombre(p)},'{x}: te quedan {q} de {p}'];
      return h('li',{},h('button',{type:'button','data-plato':p.id,'data-k':'p:'+p.id,'aria-label':t(abajo[2],abajo[1]),onclick:()=>entra(p.id)},a.n,h('b',{},nombre(p)),h('span',{class:hay&&r.queda<0?'no':null},t(abajo[0],abajo[1]))))};
    const lema=!P.length?'Tu carta todavía no tiene platos.':!con.length?'Todavía no has escrito ningún coste. Empieza por el plato que más vendes.':sin.length?'Sabes lo que te dejan {a} de tus {b} platos.':'Sabes lo que te deja toda tu carta.';
    vivo=()=>{};
    return [P1('cst-lema',t(lema,{a:con.length,b:P.length})),rojos.length?P1('cst-n',t('Ojo: pierdes dinero con {x}.',{x:lista(rojos.map(nombre))})):peor&&con.length>1?P1('cst-n',t('El que menos deja de su precio es {x}: de cada 10 €, {n}.',{x:nombre(peor),n:euros(Math.round(rep(peor).queda*1000/peor.precio))})):null,
      con.length?[h('h5',{},t('Del que menos deja al que más')),h('ul',{class:'cst-mesa'},con.map(tarjeta))]:null,sin.length?[h('h5',{},t('Sin coste todavía')),h('ul',{class:'cst-mesa'},sin.map(tarjeta))]:null,
      P.length?h('div',{class:'cst-iva'},campo('iva','IVA de tus platos, en %',W.iva,v=>{W.iva=v},{cls:'cst-c cst-corto',inputmode:'decimal'})):null];
  }
  function entra(id,foco='volver'){plato=id;prueba=null;pinta(foco);arriba()}
  /* solo se mueve la hoja: scrollIntoView subía el Studio entero y escondía su cabecera */
  const arriba=()=>{const sc=box.closest('#studio-scroll'),y=box.getBoundingClientRect().top;if(sc)sc.scrollTop+=y-sc.getBoundingClientRect().top-64;else window.scrollBy(0,y-12)};

  /* ---------- un plato ---------- */
  function fila(p,l,otra){
    const r=W.rec[p.id],usos=i=>Object.values(W.rec).filter(x=>x.lineas.some(y=>y.ing===i)).length,k=s=>`l${l.k}:${s}`,pie=h('p'),li=h('li',{'data-linea':String(l.k)});
    const llena=()=>{
      const i=l.ing,fija=usos(i)>1,cant={kg:'Gramos',l:'Mililitros',ud:'Unidades'}[i.unidad];
      const nom=h('input',{type:'text',autocomplete:'off',maxlength:'60',list:'cst-ings',value:i.nombre,'data-k':k('nombre'),'aria-invalid':mal.has(k('nombre'))?'true':null,'aria-describedby':'cst-e-'+k('nombre'),oninput:()=>toca(),onchange:()=>nombra(nom.value)});
      const un=h('select',{'data-k':k('unidad'),disabled:fija,onchange:()=>{i.unidad=un.value;toca();llena();li.querySelector(`[data-k="${k('unidad')}"]`)?.focus()}},[['kg','kilo'],['l','litro'],['ud','unidad']].map(([v,x])=>h('option',{value:v},t(x))));un.value=i.unidad;
      li.replaceChildren(h('label',{class:'cst-c nom con'},h('span',{},t('Ingrediente')),nom,h('small',{id:'cst-e-'+k('nombre')},err(k('nombre')))),campo(k('cantidad'),cant,l.cantidad,v=>{l.cantidad=v},{cls:'cst-c a2',inputmode:'decimal'}),campo(k('precio'),'Precio, €',i.precio,v=>{i.precio=v},{cls:'cst-c a2',inputmode:'decimal'}),h('label',{class:'cst-c a2'},h('span',{},t('Por')),un),
        campo(k('merma'),'Se tira, %',i.merma,v=>{i.merma=v},{cls:'cst-c a2',inputmode:'numeric'}),
        h('div',{class:'pie'},pie,h('button',{type:'button','data-k':k('quita'),'aria-label':i.nombre?t('Quitar {x}',{x:i.nombre}):t('Quitar este ingrediente'),onclick:()=>{r.lineas=r.lineas.filter(x=>x!==l);toca();pinta('mas')}},t('Quitar este ingrediente').split(' ')[0])));
      mide();
    };
    /* un nombre que ya existe trae su precio; uno nuevo empieza de cero. Nunca se cambia el nombre de algo que llevan otros platos */
    function nombra(v){const n=v.replace(/\s+/g,' ').trim();if(plano(n)===plano(l.ing.nombre)&&n)l.ing.nombre=usos(l.ing)>1?l.ing.nombre:n;else{const ya=n&&W.ings.find(x=>x!==l.ing&&plano(x.nombre)===plano(n));if(ya)l.ing=ya;else{if(usos(l.ing)>1||D.book.ingredientes.some(x=>x.id===l.ing.id)){l.ing=nuevo();W.ings.push(l.ing)}l.ing.nombre=n}}mal.delete(k('nombre'));toca();
      const a=document.activeElement?.dataset?.k;llena();if(a&&a.startsWith(`l${l.k}:`))li.querySelector(`[data-k="${a}"]`)?.focus()}
    const mide=()=>{const i=limpio(l.ing),c=linea({cantidad:numero(l.cantidad)},i);pie.replaceChildren(c===null?(l.ing.nombre&&i.precio===null?t('Falta su precio'):''):h('b',{},euros(Math.round(c))))};
    llena();otra.push(mide);return li;
  }
  function uno(p){
    const a=aro(p),r=W.rec[p.id],di1=h('p',{class:'cst-di','data-dice':''}),rp=h('dl',{class:'cst-rep'}),mides=[],suma=h('p',{class:'cst-suma'}),tope=p.precio&&Math.max(200,Math.ceil(p.precio*1.6/50)*50),base=p.precio&&Math.max(50,Math.floor(p.precio*.6/50)*50);
    const vuelve=h('button',{type:'button','data-k':'suprecio',onclick:()=>{prueba=null;rng.value=p.precio;vivo();rng.focus()}},t('Volver a su precio')),rng=p.precio?h('input',{type:'range',min:String(base),max:String(tope),step:'10',value:String(prueba??p.precio),id:'cst-pr','data-k':'prueba',oninput:()=>{prueba=Number(rng.value);vivo()}}):null;
    vivo=()=>{
      const precio=prueba??p.precio,x=rep(p,precio),hay=x?.coste!=null,c=costeDe(p.id),q=hay?euros(Math.abs(x.queda)):'';a.pon(x);
      di1.textContent=!p.precio?t('Este plato no tiene precio en la carta.'):!hay?t(empezado(p.id)&&c===null?'Falta un dato':'¿Cuánto te cuesta hacerlo?'):prueba!==null?t(x.queda<0?'Si lo cobraras a {p}, perderías {q}.':'Si lo cobraras a {p}, te quedarían {q}.',{p:euros(precio),q}):t(x.queda<0?'Pierdes {q} cada vez que lo sirves.':'De {p} te quedan {q}.',{p:euros(precio),q});
      const f=(k,n,v,cl)=>h('div',{class:cl},h('i',{style:k?`--k:var(--${k})`:null}),h('dt',{},t(n)),h('dd',{},v));
      rp.replaceChildren(...(p.precio?[f('',prueba!==null?'Precio de prueba':'Precio de la carta',euros(precio),'tot'),f('i','IVA',euros(x.iva)),f(hay&&x.queda<0?'mal':'c','Lo que te cuesta',hay?euros(x.coste):t('Falta')),f('q','Lo que queda',hay?`${x.queda<0?'−':''}${q} · ${Math.round(x.pct*100)} %`:t('Falta'),'tot')]:[f('c','Lo que te cuesta',c===null?t('Falta'):euros(c))]));
      for(const m of mides)m();if(rng){rng.setAttribute('aria-valuetext',euros(precio));vuelve.style.visibility=prueba!==null&&prueba!==p.precio?'':'hidden'}
      if(r){const n=entero(r.raciones,1,TOPE.raciones),c1=c===null||!n?null:r.lineas.reduce((s,l)=>s+linea({cantidad:numero(l.cantidad)},limpio(l.ing)),0);suma.replaceChildren(...(c1===null?[]:[h('span',{},t('La receta entera')+': ',h('b',{},euros(Math.round(c1)))),h('span',{},t('Cada ración')+': ',h('b',{},euros(c)))]))}
    };
    const modo=(v,txt)=>{const i=h('input',{type:'radio',name:'cst-como',value:v,'data-k':'como:'+v,onchange:()=>cambia(v)});i.checked=(v==='receta')===!!r;return h('label',{},i,t(txt))};
    function cambia(v){
      if(v==='receta'){W.rec[p.id]=guardadas.get(p.id)||{raciones:'1',lineas:[{k:++sig,ing:(()=>{const i=nuevo();W.ings.push(i);return i})(),cantidad:''}]}}
      else{const c=costeDe(p.id);guardadas.set(p.id,W.rec[p.id]);delete W.rec[p.id];if(c!==null)W.mano[p.id]=escrito(c)}
      mal=new Map();toca();pinta('como:'+v);
    }
    const i=orden.indexOf(p.id),ve=d=>{const n=orden[(i+d+orden.length)%orden.length];entra(n,d<0?'ant':'sig')};
    const form=h('div',{class:'cst-f'},h('fieldset',{class:'cst-como'},h('legend',{},t('Cómo quieres decirlo')),modo('mano','Ya sé lo que me cuesta'),modo('receta','Hacer la cuenta con la receta')),
      !r?campo('mano','Coste de una ración, en euros y sin IVA',W.mano[p.id]||'',v=>{W.mano[p.id]=v},{cls:'cst-c cst-corto',inputmode:'decimal'}):[
        campo('raciones','Para cuántas raciones',r.raciones,v=>{r.raciones=v},{cls:'cst-c cst-corto',inputmode:'numeric'}),h('datalist',{id:'cst-ings'},W.ings.filter(x=>x.nombre).map(x=>h('option',{value:x.nombre}))),
        h('ul',{class:'cst-l'},r.lineas.map(l=>fila(p,l,mides))),suma,mal.has('receta')?h('p',{class:'cst-n',style:'color:var(--mal);font-weight:600;margin-bottom:10px',role:'alert'},err('receta')):null,
        h('button',{type:'button','data-k':'mas',onclick:()=>{if(r.lineas.length>=TOPE.lineas)return;const x=nuevo();W.ings.push(x);r.lineas.push({k:++sig,ing:x,cantidad:''});mal.delete('receta');toca();pinta(`l${sig}:nombre`)}},t('Añadir un ingrediente')),
        h('p',{class:'cst-n',style:'margin-top:16px'},t('Cuenta lo que llega al plato, ya limpio. «Se tira» es lo que se va en limpiar: piel, espinas, huesos.')+' '+t('Este precio vale para todos los platos que lo llevan.'))]);
    const nodo=[h('div',{class:'cst-pasa'},h('button',{type:'button','data-k':'volver',onclick:()=>{const x=plato;plato=null;prueba=null;pinta('p:'+x)}},t('Todos los platos')),orden.length>1?h('div',{},h('button',{type:'button','data-k':'ant',onclick:()=>ve(-1)},t('Anterior')),h('button',{type:'button','data-k':'sig',onclick:()=>ve(1)},t('Siguiente'))):null),
      h('div',{class:'cst-pl'},h('div',{class:'cst-ver'},a.n,h('h4',{},nombre(p)),di1,rp,h('p',{class:'cst-n'},t(p.precio?'Es lo que deja el plato, no tu beneficio: faltan personal, alquiler, luz y comisiones.':'Ponle precio en «Platos y precios» y verás lo que deja.'),p.varios?' '+t('Tiene varios precios: aquí se usa el más bajo.'):''),
        rng?h('div',{class:'cst-prueba'},h('label',{for:'cst-pr'},t('¿Y si cambiara el precio?')),rng,h('p',{class:'cst-n'},t('Solo es una prueba: tu carta no cambia.')),h('div',{},vuelve)):null),form)];
    vivo();return nodo;
  }
  const guardadas=new Map();

  /* ---------- la despensa ---------- */
  function despensa(){
    const m=por(),antes=new Map(P.map(p=>[p.id,D.costs[p.id]??null])),L=W.ings.filter(i=>i.nombre).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')),vs=[];
    const ul=h('ul',{class:'cst-l desp'},L.map(i=>{const k=s=>`d${i.id}:${s}`,u=h('p'),usos=()=>Object.entries(W.rec).filter(([id,r])=>m.has(id)&&r.lineas.some(l=>l.ing===i)).map(([id])=>m.get(id)),n=usos();
      const cuenta=()=>{const mov=n.map(p=>[p,antes.get(p.id),costeDe(p.id)]).filter(([,a,b])=>a!==null&&b!==null&&a!==b);u.textContent=mov.length?mov.map(([p,a,b])=>t('{x}: su coste pasa de {a} a {b}.',{x:nombre(p),a:euros(a),b:euros(b)})).join(' '):!n.length?t('Ningún plato lo lleva.'):t(n.length>1?'Lo llevan {x}.':'Lo lleva {x}.',{x:lista(n.map(nombre))})};vs.push(cuenta);cuenta();
      return h('li',{'data-ing':i.id},campo(k('nombre'),'Ingrediente',i.nombre,v=>{i.nombre=v.replace(/\s+/g,' ').trimStart()},{cls:'cst-c nom',maxlength:'60'}),campo(k('precio'),'Precio, €',i.precio,v=>{i.precio=v},{cls:'cst-c a2',inputmode:'decimal'}),h('div',{class:'cst-c a2'},h('span',{},t('Por')),h('span',{style:'min-height:48px;display:flex;align-items:center;font-weight:400;font-size:17px'},t({kg:'kilo',l:'litro',ud:'unidad'}[i.unidad]))),campo(k('merma'),'Se tira, %',i.merma,v=>{i.merma=v},{cls:'cst-c a2',inputmode:'numeric'}),
        h('div',{class:'pie',style:'grid-column:1/-1;min-height:0'},u,!Object.values(W.rec).some(r=>r.lineas.some(l=>l.ing===i))?h('button',{type:'button','aria-label':t('Quitar {x}',{x:i.nombre}),onclick:()=>{W.ings=W.ings.filter(x=>x!==i);toca();pinta('v:despensa')}},t('Quitar este ingrediente').split(' ')[0]):null))}));
    vivo=()=>{for(const f of vs)f()};
    return [P1('cst-n',t(L.length?'Aquí están los ingredientes de tus recetas. Cambia un precio y verás qué platos se mueven.':'Tu despensa está vacía. Se llena sola al escribir la primera receta.')),ul];
  }

  function pinta(foco){
    const top=[h('h4',{class:'cst-t',id:'cst-t'},t('Lo que deja cada plato')),P1('cst-in',t('Escribe lo que te cuesta un plato, o su receta, y verás qué queda de su precio. Solo lo ves tú: no sale en tu web.'))];
    if(!cuerpo.parentNode)box.append(cuerpo,barra,live);
    if(state!=='ok'){cuerpo.replaceChildren(...top,P1('cst-n',t({wait:'Leyendo tus costes…',off:'Aún no está disponible en este entorno.',owner:'Solo el dueño del local ve los costes.',error:'No se han podido leer. Tus datos están bien: prueba otra vez.'}[state])),...(state==='error'?[h('div',{class:'cst-nav'},h('button',{type:'button',onclick:()=>carga()},t('Probar otra vez')))]:[]));barra.hidden=true;return}
    const k=foco||(box.contains(document.activeElement)?document.activeElement.dataset.k:null),p=plato&&P.find(x=>x.id===plato);
    const ver=(v,n)=>h('button',{type:'button','data-k':'v:'+v,'aria-pressed':String(vista===v),onclick:()=>{vista=v;plato=null;prueba=null;pinta('v:'+v)}},t(n));
    cuerpo.replaceChildren(...(p?[h('h4',{class:'cst-t',id:'cst-t'},t('Lo que deja cada plato'))]:[...top,h('div',{class:'cst-nav',role:'group','aria-label':t('Lo que deja cada plato')},ver('platos','Platos'),ver('despensa','La despensa'))]),...(p?uno(p):vista==='despensa'?despensa():mesa()).flat(3).filter(Boolean));pieza();
    if(k){const go=()=>{const n=box.querySelector(`[data-k="${CSS_(k)}"]`);n?.focus({preventScroll:!foco||foco==='volver'||foco==='ant'||foco==='sig'})};go()}
  }
  const CSS_=s=>s.replace(/["\\]/g,'\\$&');

  /* ---------- guardar ---------- */
  function revisa(){
    mal=new Map();let donde=null;const pon=(k,m,d)=>{mal.set(k,m);donde=donde||d};
    for(const i of W.ings)i.nombre=i.nombre.trim();
    const usado=new Set(Object.values(W.rec).flatMap(r=>r.lineas.map(l=>l.ing)));W.ings=W.ings.filter(i=>usado.has(i)||i.nombre);
    for(const [id,r] of Object.entries(W.rec)){const d={plato:id};
      r.lineas=r.lineas.filter((l,i)=>l.ing.nombre||l.cantidad.trim()||l.ing.precio.trim()||r.lineas.length===1);
      if(Number.isNaN(entero(r.raciones,1,TOPE.raciones)))pon('raciones',['Escribe un número entre 1 y {n}.',{n:TOPE.raciones}],d);
      if(!r.lineas.length||(r.lineas.length===1&&!r.lineas[0].ing.nombre&&!r.lineas[0].cantidad.trim()))pon('receta',['Añade un ingrediente o escribe el coste a mano.'],d);
      const ya=new Set();for(const l of r.lineas){const k=s=>`l${l.k}:${s}`;if(!l.ing.nombre)pon(k('nombre'),['Escribe el nombre.'],d);else if(ya.has(l.ing))pon(k('nombre'),['Ya está en esta receta.'],d);ya.add(l.ing);if(!(numero(l.cantidad)>0&&numero(l.cantidad)<=TOPE.cantidad))pon(k('cantidad'),['Escribe cuánto lleva.'],d);if(!(centimos(l.ing.precio)===null||centimos(l.ing.precio)<=TOPE.precio))pon(k('precio'),['Escribe una cantidad, como 3,50.'],d);if(Number.isNaN(entero(l.ing.merma===''?0:l.ing.merma,0,TOPE.merma)))pon(k('merma'),['Escribe un número entre 0 y {n}.',{n:TOPE.merma}],d)}}
    const nombres=new Map();for(const i of W.ings){const k=s=>`d${i.id}:${s}`,d={vista:'despensa'};if(!i.nombre)pon(k('nombre'),['Escribe el nombre.'],d);else if(nombres.has(plano(i.nombre)))pon(k('nombre'),['Ya hay otro con ese nombre.'],d);nombres.set(plano(i.nombre),i);if(!(centimos(i.precio)===null||centimos(i.precio)<=TOPE.precio))pon(k('precio'),['Escribe una cantidad, como 3,50.'],d);if(Number.isNaN(entero(i.merma===''?0:i.merma,0,TOPE.merma)))pon(k('merma'),['Escribe un número entre 0 y {n}.',{n:TOPE.merma}],d)}
    for(const [id,v] of Object.entries(W.mano))if(!W.rec[id]&&Number.isNaN(centimos(v)))pon('mano',['Escribe una cantidad, como 3,50.'],{plato:id});
    if(iva()===null)pon('iva',['Escribe un IVA entre 0 y 30.'],{vista:'platos'});
    return donde;
  }
  async function guarda(){
    if(guardando)return;const activo=document.activeElement;if(box.contains(activo)&&activo.matches('input'))activo.dispatchEvent(new Event('change'));
    const aqui=plato,donde=revisa();
    if(donde){
      /* si lo marcado está a la vista, se queda donde está; si no, se lleva hasta allí */
      const claves=[...mal.keys()],mia=box.querySelector('input[data-k]')&&aqui&&donde.plato!==aqui?revisaDe(aqui):donde.plato?donde.plato===aqui:!aqui&&vista===donde.vista;
      if(!mia){plato=donde.plato||null;if(donde.vista)vista=donde.vista}nota='Revisa lo que está marcado.';pinta();(box.querySelector('[aria-invalid=true]')||box.querySelector(`[data-k="${CSS_(claves[0])}"]`)||box.querySelector('[data-k=mas]'))?.focus();di(t(nota));return;
    }
    const book={ingredientes:W.ings.map(i=>({...limpio(i)})),recetas:Object.fromEntries(Object.entries(W.rec).map(([id,r])=>[id,{raciones:Number(r.raciones),lineas:r.lineas.map(l=>({ing:l.ing.id,cantidad:numero(l.cantidad)}))}]))},manual={};
    for(const [id,v] of Object.entries(W.mano))if(!W.rec[id])manual[id]=centimos(v);
    if(!libro(book).ok){nota='No se ha guardado. Lo que has escrito sigue aquí: prueba otra vez.';pieza();return}
    guardando=true;pieza();const r=await call({action:'costes-guardar',revision:D.revision,vat:iva(),manual,book}).catch(()=>({ok:false}));guardando=false;
    if(!r.ok){choque=r.reason==='conflict';nota=choque?'Alguien ha guardado costes desde otro aparato. Mira los suyos antes de seguir: lo que has escrito aquí se perderá.':'No se ha guardado. Lo que has escrito sigue aquí: prueba otra vez.';pieza();barra.querySelector('button')?.focus();di(t(nota));return}
    D=r;guardadas.clear();abre();nota='Guardado.';pinta(plato?'volver':'v:'+vista);di(t(nota));setTimeout(()=>{if(nota==='Guardado.'){nota='';pieza()}},4000);
  }
  const revisaDe=id=>[...mal.keys()].some(k=>/^l\d+:/.test(k)&&W.rec[id]?.lineas.some(l=>k.startsWith(`l${l.k}:`)));
  async function carga(){
    state='wait';nota='';pinta();const r=await call({action:'costes'}).catch(()=>({ok:false}));
    state=r.ok?'ok':r.reason==='unavailable'||r.reason==='costes'?'off':r.reason==='owner-only'?'owner':'error';if(r.ok){D=r;P=platos();abre();if(plato&&!P.some(p=>p.id===plato))plato=null;ordena()}pinta();
  }
  const sale=e=>{if(sucio){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',sale);
  const quita=I.onChange(()=>pinta());await carga();
  return {box,carga,abre:id=>{if(P.some(p=>p.id===id))entra(id)},platos:()=>{P=platos();ordena();if(state==='ok'&&!plato&&!sucio)pinta()},destroy(){quita();window.removeEventListener('beforeunload',sale);box.remove()}};
}

export async function mount(panel,{token,projectId}){
  const C=window.RestaurantStudioConfig;if(!panel||!C?.get)return null;
  /* el Studio puede llegar aquí antes que el modelo de precios: se trae, no se renuncia al panel */
  if(!window.RestaurantOrderModel)await import('./class32-order-model.js');if(panel.querySelector('[data-costes-panel]'))return null;
  const call=async b=>(await fetch('/api/pos',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'cst-t'});panel.append(sec);
  const m=await mountCostes(sec,{call,platos:()=>platosDe({dishes:C.get('dishes'),i18n:C.get('i18n'),modules:{order:C.get('modules.order')}})});
  /* si cambia un precio en «Platos y precios», al volver aquí ya está */
  new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;m.platos();
    /* la hoja del Studio deja aire abajo: sin esto, la barra de guardar flota y asoma texto por debajo */
    const sc=document.getElementById('studio-scroll');if(sc)m.box.style.setProperty('--pie',`-${getComputedStyle(sc).paddingBottom}`)}).observe(sec);return m;
}
