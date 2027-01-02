/* F57 · Studio · Lo que entra y lo que se tira (2/1/2027, dormido con COMPRAS_TEST). En «Tu carta», junto a los precios, y en «Servicio» del móvil.
   Un albarán por semana: se apunta al llegar la compra y al tirar algo. Los euros solo le llegan al dueño; las sumas son las de commerce/compras.mjs.
   Ver docs/COMPRAS-Y-MERMAS.md */
import {EN} from './compras-en.mjs';
import {centimos,plano} from './commerce/costes.mjs';
import {MOTIVOS,TOPE,cuanto,resta,semanas,suma} from './commerce/compras.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k==='value')n.value=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href,U=':is(#studio,body) .cmp',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const MOT={caducado:'Se ha pasado',cocina:'Ha salido mal',vuelto:'Ha vuelto de la mesa',sobra:'Ha sobrado',roto:'Se ha caído o roto'},UNI={kg:['kilo','kilos'],l:['litro','litros'],ud:['unidad','unidades']},ROL={owner:'Dueño',manager:'Encargado',kitchen:'Cocina'};
const CSS=`${U}{--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;--entra:#1c5a45;--tira:#a8431d;--mal:#9b1c1c;display:block;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box;max-width:none}${U} :is(h3,h4,h5,p,ul,li,dl,dt,dd,fieldset,legend,label,label *,div,section){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:0;text-transform:none;min-width:0}${U} :is(p,li,label,span,dt,dd,b){font-family:inherit;font-size:inherit;line-height:inherit}
${U} h3{font:400 clamp(27px,7.4cqi,38px)/1.1 ${SERIF};text-wrap:balance}${U} h3+p{margin-top:8px;max-width:60ch;color:var(--suave)}${U} h5{font-family:inherit;font-weight:600;font-size:17px;line-height:1.3}
${U} button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;color:var(--tinta);font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;text-align:center;box-shadow:none;cursor:pointer}${U} button.ok{background:var(--tinta);color:#fffdf8}${U} button[disabled]{opacity:.5;cursor:default}${U} :is(button,input,h4):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} h4{outline:0}
${U} .cmp-dos{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px}${U} .cmp-dos button{min-height:76px;padding:12px 10px;font:400 clamp(20px,5.4cqi,25px)/1.15 ${SERIF};color:#fffdf8;border:0;text-wrap:balance}${U} .cmp-dos .in{background:var(--entra)}${U} .cmp-dos .out{background:var(--tira)}
${U} .cmp-sem{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:28px;padding-top:16px;border-top:1px solid var(--linea)}${U} .cmp-sem div{display:flex;gap:8px}${U} .cmp-sem h4{flex:1 1 200px;font-family:inherit;font-weight:600;font-size:17px;line-height:1.3}
${U} .cmp-lema{margin-top:18px;max-width:24ch;font:400 clamp(25px,7cqi,38px)/1.16 ${SERIF};text-wrap:balance;font-variant-numeric:lining-nums}${U} .cmp-lema b{font:inherit}${U} .cmp-lema .e{color:var(--entra)}${U} .cmp-lema .t{color:var(--tira)}${U} .cmp-n{margin-top:8px;max-width:60ch;color:var(--suave)}
${U} .cmp-g{margin-top:26px}${U} .cmp-gr{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;height:170px;margin-top:10px;border-bottom:1px solid var(--tinta)}${U} .cmp-gr li{display:flex;height:100%}${U} .cmp-gr button{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;width:100%;height:100%;min-height:0;padding:0;border:0}${U} .cmp-gr span{font-weight:400;font-size:14px;line-height:1.1;white-space:nowrap;visibility:hidden}${U} .cmp-gr [aria-pressed=true] span{visibility:visible;font-weight:700}${U} .cmp-gr i{display:block;width:min(44px,82%);min-height:2px;border-radius:4px 4px 0 0;background:#d3a08c}${U} .cmp-gr [aria-pressed=true] i{background:var(--tira)}${U} .cmp-ej{display:flex;justify-content:space-between;gap:10px;margin-top:5px;font-size:15px;color:var(--suave)}
${U} .cmp-l{display:grid;gap:12px;margin-top:10px}${U} .cmp-l li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px}${U} .cmp-l span{overflow-wrap:anywhere}${U} .cmp-l b{font-weight:600;font-variant-numeric:tabular-nums}${U} .cmp-l i{grid-column:1/-1;height:8px;width:var(--w);min-width:3px;border-radius:0 4px 4px 0;background:var(--tira)}
${U} .cmp-pr{margin-top:26px;padding:16px;background:#f3dfae}${U} .cmp-pr li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin-top:12px}${U} .cmp-pr p{flex:1 1 220px;overflow-wrap:anywhere}
${U} .cmp-a{margin-top:22px;padding:clamp(12px,4cqi,26px);background:#b98d55 url("${A('entrada-cuerda/papel-kraft.webp')}") center/420px}${U} .cmp-h{padding:20px clamp(14px,4cqi,28px) 26px;background:#f7f0dd url("${A('entrada-cuerda/papel-verjurado.webp')}") center/420px;box-shadow:0 8px 16px #3b240f66;clip-path:polygon(0 0,100% 0,100% calc(100% - 7px),97.5% 100%,95% calc(100% - 7px),92.5% 100%,90% calc(100% - 7px),87.5% 100%,85% calc(100% - 7px),82.5% 100%,80% calc(100% - 7px),77.5% 100%,75% calc(100% - 7px),72.5% 100%,70% calc(100% - 7px),67.5% 100%,65% calc(100% - 7px),62.5% 100%,60% calc(100% - 7px),57.5% 100%,55% calc(100% - 7px),52.5% 100%,50% calc(100% - 7px),47.5% 100%,45% calc(100% - 7px),42.5% 100%,40% calc(100% - 7px),37.5% 100%,35% calc(100% - 7px),32.5% 100%,30% calc(100% - 7px),27.5% 100%,25% calc(100% - 7px),22.5% 100%,20% calc(100% - 7px),17.5% 100%,15% calc(100% - 7px),12.5% 100%,10% calc(100% - 7px),7.5% 100%,5% calc(100% - 7px),2.5% 100%,0 calc(100% - 7px))}
${U} .cmp-h>h4{font:400 clamp(24px,6.4cqi,31px)/1.15 ${SERIF}}${U} .cmp-h h5{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 14px;margin-top:22px;padding-bottom:7px;border-bottom:2px solid var(--tinta)}${U} .cmp-h h5 span{font-weight:400;font-variant-numeric:tabular-nums}
${U} .cmp-f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:10px 0;border-bottom:1px solid #b9ae98}${U} .cmp-f b{font:400 20px/1.25 ${SERIF};overflow-wrap:anywhere;font-variant-numeric:lining-nums}${U} .cmp-f em{font-family:inherit;font-style:normal;font-weight:600;font-variant-numeric:tabular-nums;text-align:right}${U} .cmp-f p{font-size:15px;line-height:1.35;color:#4c463c;overflow-wrap:anywhere}${U} .cmp-f p strong{font-weight:600;color:var(--entra)}${U} .cmp-f.out p strong{color:var(--tira)}${U} .cmp-f button{justify-self:end;padding:9px 0;border:0;font-weight:400;font-size:15px;text-decoration:underline;text-underline-offset:3px}${U} .cmp-f .cmp-si{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end;padding-top:4px}${U} .cmp-si p{flex:1 1 120px;font-weight:600;font-size:16px;color:var(--tinta)}${U} .cmp-si button{padding:9px 14px;border:1px solid;font-weight:600;font-size:16px;text-decoration:none}
${U} .cmp-e{margin-top:20px;padding:20px clamp(14px,4cqi,28px) 24px;background:#fffdf8;border:1px solid var(--linea);border-top:8px solid var(--entra)}${U} .cmp-e.out{border-top-color:var(--tira)}${U} .cmp-e h4{font:400 clamp(25px,7cqi,34px)/1.12 ${SERIF}}${U} .cmp-e form{display:grid;gap:18px;margin-top:16px}${U} .cmp-c{display:grid;gap:5px;font-weight:600;align-content:start}${U} .cmp-c small{font-family:inherit;font-weight:400;font-size:15px;line-height:1.35;color:var(--suave)}${U} .cmp-c small.mal{color:var(--mal);font-weight:600}${U} .cmp-c small:empty{display:none}
${U} .cmp-c input{width:100%;min-height:50px;margin:0;padding:10px 12px;border:1px solid #6f6759;border-radius:0;background:#fff;color:var(--tinta);font-family:inherit;font-weight:400;font-size:18px;line-height:1.3;letter-spacing:0;text-transform:none}${U} .cmp-c input[aria-invalid]{border:2px solid var(--mal)}${U} .cmp-e fieldset{display:flex;flex-wrap:wrap;gap:8px}${U} .cmp-e legend{float:left;width:100%;padding-bottom:6px;font-weight:600}${U} .cmp-e fieldset small{width:100%}
${U} .cmp-o{position:relative;display:flex;align-items:center;min-height:46px;padding:9px 15px;border:1px solid #6f6759;font-weight:600;line-height:1.2;cursor:pointer}${U} .cmp-o input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}${U} .cmp-o:has(:checked){background:var(--tinta);color:#fffdf8}${U} .cmp-o:has(:focus-visible){outline:3px solid #1d4f91;outline-offset:2px}${U} .cmp-b{display:flex;flex-wrap:wrap;gap:10px}
${U} .cmp-x:not(:empty){margin-top:14px;padding:10px 12px;background:#fbeae8;color:#8c1d18;font-weight:600}${U} .cmp-v:not(:empty){margin-top:14px;padding:10px 12px;background:#e2efe6;color:#123f2f;font-weight:600;overflow-wrap:anywhere}
@container(min-width:820px){${U} .cmp-dos{max-width:620px}${U} .cmp-col{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:44px;align-items:start}${U} .cmp-col .cmp-a{order:2}${U} .cmp-e{max-width:760px}${U} .cmp-par{display:grid;grid-template-columns:1fr 1fr;gap:18px}}
@container(min-width:560px){${U} .cmp-gr span{visibility:visible}}
@media(prefers-reduced-motion:no-preference){${U} .cmp-f.nueva{animation:cmp-cae .5s cubic-bezier(.2,.8,.2,1) both}@keyframes cmp-cae{from{opacity:0;transform:translateY(-14px)}}${U} .cmp-gr i{transition:height .35s ease-out}}
@media(forced-colors:active){${U} :is(.cmp-h,.cmp-dos button,.cmp-pr){border:1px solid}${U} :is(.cmp-gr i,.cmp-l i){forced-color-adjust:none}${U} .cmp-o:has(:checked){outline:3px solid Highlight}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'compras-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

export async function mountCompras(host,{call}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('cmp-css'))document.head.append(h('style',{id:'cmp-css'},CSS));
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'cmp','data-compras-panel':''},cuerpo,voz);host.append(box);
  let D=null,mal='',sem='',E=null,bien='',manda=false,quita='',nueva='',errores={};   /* E: lo que se está apuntando */
  const en=()=>I.lang()==='en',loc=()=>en()?'en-GB':'es-ES',euros=m=>(m/100).toLocaleString(loc(),{style:'currency',currency:'EUR',minimumFractionDigits:m%100?2:0,useGrouping:'always'}),num=n=>n.toLocaleString(loc(),{maximumFractionDigits:3,useGrouping:'always'}),cant=(n,u)=>num(n)+' '+t(UNI[u][n===1?0:1]),
    fecha=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString(loc(),{timeZone:'UTC',...o}),di=x=>{voz.textContent='';setTimeout(()=>{voz.textContent=x},50)},foco=s=>cuerpo.querySelector(s)?.focus({preventScroll:true}),vaya=()=>cuerpo.querySelector('.cmp-e,.cmp-dos')?.scrollIntoView({block:'nearest'});
  const diaDe=d=>{const n=d===D.hoy?t('Hoy'):d===resta(D.hoy,1)?t('Ayer'):'',f=fecha(d,{weekday:'long',day:'numeric',month:'long'});return n?`${n}, ${f}`:f[0].toUpperCase()+f.slice(1)};
  const semana=d=>t('Semana del {d}',{d:fecha(d,{day:'numeric',month:'long'})});
  const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;return [...b].map((x,i)=>([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('')};
  const falla=r=>t(r.reason==='changed'?'Esto acaba de cambiar. Míralo otra vez.':r.reason==='other'?'Lo apuntó otra persona: pídeselo al encargado.':r.reason==='gone'?'Ese apunte ya no está.':r.reason==='full'?'Hoy ya no caben más apuntes.':r.reason==='role'?'Tu papel no puede apuntar aquí.':r.reason==='session'?'Tu sesión ha caducado. Vuelve a entrar.':'No se ha guardado. Lo que has escrito sigue aquí: prueba otra vez.');

  /* ---------- apuntar ---------- */
  const abre=tipo=>{E={tipo,id:uuid(),nombre:'',cantidad:'',unidad:'',pagado:'',proveedor:'',motivo:'',atras:0};mal=bien='';errores={};pinta();foco('[data-k=nombre]');vaya()};
  function campo(k,n,{pista='',...a}={},alEscribir=null){
    const e=h('small',{class:errores[k]?'mal':'',id:'cmp-e-'+k},errores[k]?t(errores[k]):pista),i=h('input',{type:'text',autocomplete:'off',value:E[k],'data-k':k,disabled:manda,'aria-describedby':'cmp-e-'+k,'aria-invalid':errores[k]?'true':null,...a,oninput:()=>{E[k]=i.value;if(errores[k]){delete errores[k];i.removeAttribute('aria-invalid');e.className='';e.textContent=pista}alEscribir?.()}});
    return h('label',{class:'cmp-c'},h('span',{},n),i,e);
  }
  const opcion=(grupo,v,txt)=>{const i=h('input',{type:'radio',name:'cmp-'+grupo,value:v,'data-k':grupo+':'+v,disabled:manda,onchange:()=>{E[grupo]=grupo==='atras'?Number(v):v;if(errores[grupo]){delete errores[grupo];const s=cuerpo.querySelector('#cmp-e-'+grupo);if(s)s.textContent=''}}});i.checked=String(E[grupo])===String(v);return h('label',{class:'cmp-o'},i,h('span',{},txt))};
  const grupo=(g,n,L)=>h('fieldset',{'aria-describedby':'cmp-e-'+g},h('legend',{},n),L.map(([v,x])=>opcion(g,v,x)),h('small',{id:'cmp-e-'+g,style:'color:var(--mal);font-weight:600;font-size:15px'},errores[g]?t(errores[g]):''));
  function forma(){
    const entra=E.tipo==='in';
    /* un nombre conocido trae su unidad, si aún no se ha elegido otra */
    const conoce=()=>{const x=D.nombres.find(n=>plano(n.nombre)===plano(E.nombre));if(x&&!E.tocada){E.unidad=x.unidad;const r=cuerpo.querySelector(`[data-k="unidad:${x.unidad}"]`);if(r)r.checked=true}};
    const U3=grupo('unidad',t('Medido en'),Object.entries(UNI).map(([k,v])=>[k,t(v[1])]));U3.addEventListener('change',()=>{E.tocada=true});
    return h('section',{class:'cmp-e '+E.tipo,'aria-labelledby':'cmp-et'},h('h4',{id:'cmp-et'},t(entra?'Ha entrado algo':'Se ha tirado algo')),h('p',{class:'cmp-v'},bien),h('p',{class:'cmp-x',role:'alert'},mal),
      h('form',{novalidate:true,onsubmit:e=>{e.preventDefault();guarda()}},
        campo('nombre',t('¿Qué es?'),{list:'cmp-nombres',maxlength:String(TOPE.nombre),pista:entra?'':t('Un ingrediente o un plato entero.')},conoce),h('datalist',{id:'cmp-nombres'},D.nombres.map(n=>h('option',{value:n.nombre}))),
        h('div',{class:'cmp-par',style:'display:grid;gap:18px'},campo('cantidad',t('¿Cuánto?'),{inputmode:'decimal',maxlength:'9'}),U3),
        entra?h('div',{class:'cmp-par',style:'display:grid;gap:18px'},campo('pagado',t('Lo que ha costado todo, sin IVA, en euros'),{inputmode:'decimal',maxlength:'10',pista:t('Puedes dejarlo vacío si no lo sabes.')}),campo('proveedor',t('¿Quién lo ha traído?'),{maxlength:String(TOPE.proveedor),pista:t('Si quieres.')}))
          :grupo('motivo',t('¿Por qué?'),MOTIVOS.map(m=>[m,t(MOT[m])])),
        grupo('atras',t('¿Cuándo?'),[[0,t('Hoy')],[1,t('Ayer')]]),
        h('div',{class:'cmp-b'},h('button',{type:'submit',class:'ok','data-k':'guarda',disabled:manda},t(manda?'Guardando…':'Apuntarlo')),h('button',{type:'button','data-k':'deja',disabled:manda,onclick:()=>{const k=E.tipo;E=null;mal=bien='';errores={};pinta();foco(`[data-k=${k}]`);cuerpo.querySelector('.cmp-dos')?.scrollIntoView({block:'nearest'})}},t(bien?'Terminar':'Dejarlo')))));
  }
  async function guarda(){
    if(manda)return;const c=cuanto(E.cantidad),p=E.tipo==='in'?centimos(E.pagado):null;errores={};mal=bien='';
    if(!plano(E.nombre))errores.nombre='Escribe qué es.';if(!(c>0))errores.cantidad='Escribe un número, como 2,5.';if(!E.unidad)errores.unidad='Elige una.';if(Number.isNaN(p))errores.pagado='Escribe una cantidad, como 12,50.';if(E.tipo==='out'&&!E.motivo)errores.motivo='Elige una.';
    const k=Object.keys(errores)[0];if(k){pinta();foco(`[data-k=${k}],[data-k^="${k}:"]`);di(t(errores[k]));return}
    /* «tomate» y «Tomate» son lo mismo: se queda como ya estaba escrito */
    const nombre=D.nombres.find(n=>plano(n.nombre)===plano(E.nombre))?.nombre||E.nombre.trim();
    manda=true;pinta();const r=await call({action:'compras-apunta',id:E.id,tipo:E.tipo,nombre,unidad:E.unidad,cantidad:c,atras:E.atras,...(E.tipo==='in'?{pagado:p,proveedor:E.proveedor}:{motivo:E.motivo})}).catch(()=>({}));manda=false;if(r.filas)D=r;
    if(!r.ok){if(r.reason==='changed')E.id=uuid();mal=r.reason==='changed'?t('Lo anterior sí se guardó. Mira la hoja antes de apuntarlo otra vez.'):falla(r);pinta();foco('[data-k=guarda]');cuerpo.querySelector('.cmp-x')?.scrollIntoView({block:'nearest'});return}
    /* un albarán trae varias cosas: se queda abierto, con el mismo proveedor y el mismo día */
    bien=t('Apuntado: {x}, {n}.',{x:nombre,n:cant(c,E.unidad)});nueva=E.id;sem=semanas(D.hoy).at(-1);const f=D.filas.find(x=>x.id===E.id);if(f)sem=semanas(D.hoy).findLast(s=>s<=f.dia)||sem;
    E={...E,id:uuid(),nombre:'',cantidad:'',unidad:'',pagado:'',motivo:'',tocada:false};pinta();foco('[data-k=nombre]');vaya();di(bien);
  }

  /* ---------- la semana ---------- */
  function fila(f){
    const entra=f.tipo==='in',v=D.euros?(f.vale==null?t('Sin precio'):euros(f.vale)):entra&&!f.precio?t('Falta el precio'):'',quien=t(ROL[f.rol]),n=()=>f.nombre+', '+cant(f.cantidad,f.unidad);
    return h('li',{class:`cmp-f ${f.tipo}${f.id===nueva?' nueva':''}`,'data-id':f.id},h('b',{},n()),h('em',{},v),h('p',{},h('strong',{},t(entra?'Entra':'Se tira')),' · ',[entra?f.proveedor:t(MOT[f.motivo]),quien].filter(Boolean).join(' · ')),
      quita===f.id?h('div',{class:'cmp-si',role:'group','aria-label':t('¿Quitar {x}?',{x:f.nombre})},h('p',{},t('¿Lo quitas?')),h('button',{type:'button','data-k':'si',disabled:manda,onclick:()=>borra(f)},t('Sí, quitarlo')),h('button',{type:'button','data-k':'no',disabled:manda,onclick:()=>{quita='';pinta();foco(`[data-k="q${f.id}"]`)}},t('Dejarlo')))
        :f.quita?h('button',{type:'button','data-k':'q'+f.id,'aria-label':t('Quitar {x}',{x:n()}),onclick:()=>{quita=f.id;pinta();foco('[data-k=no]')}},t('Quitar')):h('span',{}));
  }
  async function borra(f){
    if(manda)return;manda=true;mal='';pinta();const r=await call({action:'compras-quita',id:f.id}).catch(()=>({}));manda=false;quita='';if(r.filas)D=r;mal=r.ok?'':falla(r);pinta();foco('.cmp-h>h4');if(r.ok)di(t('Quitado.'));else cuerpo.querySelector('.cmp-x')?.scrollIntoView({block:'nearest'});
  }
  async function precio(x){
    if(manda)return;manda=true;mal='';pinta();const r=await call({action:'compras-precio',id:x.id}).catch(()=>({}));manda=false;if(r.filas)D=r;mal=r.ok?'':falla(r);pinta();foco(r.ok?'[data-k=in]':`[data-k="p${x.id}"]`);if(r.ok)di(t('La despensa ya tiene el precio nuevo de {x}.',{x:x.nombre}));else cuerpo.querySelector('.cmp-x')?.scrollIntoView({block:'nearest'});
  }
  function papel(){
    const fin=resta(sem,-6),L=D.filas.filter(f=>f.dia>=sem&&f.dia<=fin),dias=[...new Set(L.map(f=>f.dia))];
    return h('div',{class:'cmp-a'},h('div',{class:'cmp-h'},h('h4',{tabindex:'-1'},semana(sem)),!L.length?h('p',{class:'cmp-n'},t('No hay nada apuntado en esta semana.')):dias.map(d=>{const M=L.filter(f=>f.dia===d),s=tipo=>M.filter(f=>f.tipo===tipo).reduce((a,f)=>a+(f.vale||0),0);
      return h('section',{},h('h5',{},diaDe(d),D.euros?h('span',{},[s('in')?t('Entra {n}',{n:euros(s('in'))}):'',s('out')?t('Se tira {n}',{n:euros(s('out'))}):''].filter(Boolean).join(' · ')):null),h('ul',{},M.map(fila)))})));
  }
  function cuentas(){
    const T=semanas(D.hoy),S=suma(D.filas,sem),W=T.map(s=>suma(D.filas,s).tira),top=Math.max(...W,1),esta=sem===T.at(-1),C=D.cambios||[];
    const lema=S.entra&&S.tira?h('p',{class:'cmp-lema'},h('span',{},t('Han entrado')+' '),h('b',{class:'e'},euros(S.entra)),h('span',{},' '+t('y se han tirado')+' '),h('b',{class:'t'},euros(S.tira)),'.'):h('p',{class:'cmp-lema'},S.entra?t('Han entrado {n}. No hay nada tirado.',{n:euros(S.entra)}):S.tira?t('Se han tirado {n}.',{n:euros(S.tira)}):t(esta?'Esta semana aún no hay cuentas.':'Esta semana no tiene cuentas.'));
    const falta=S.faltaEntra+S.faltaTira,barras=(L,n)=>h('ul',{class:'cmp-l'},L.slice(0,5).map(x=>h('li',{},h('span',{},n(x)),h('b',{},euros(x.vale)),h('i',{style:`--w:${(x.vale/Math.max(L[0].vale,1)*100).toFixed(1)}%`,'aria-hidden':'true'}))));
    return h('div',{},lema,S.entra&&S.tira&&S.tira<=S.entra?h('p',{class:'cmp-n'},t('Por cada 100 € que entran, se tiran {n}.',{n:euros(Math.round(S.tira*100/S.entra)*100)})):null,falta?h('p',{class:'cmp-n'},t(falta===1?'Falta el precio de 1 apunte: no está en la cuenta.':'Falta el precio de {n} apuntes: no están en la cuenta.',{n:falta})):null,
      W.some(Boolean)?h('section',{class:'cmp-g'},h('h5',{},t('Lo que se tira, semana a semana')),h('ul',{class:'cmp-gr'},T.map((s,i)=>h('li',{},h('button',{type:'button','data-k':'s'+s,'aria-pressed':String(s===sem),'aria-label':`${semana(s)}: ${euros(W[i])}`,title:`${semana(s)}: ${euros(W[i])}`,onclick:()=>{sem=s;quita='';pinta()}},h('span',{},num(Math.round(W[i]/100))+' €'),h('i',{style:`height:${W[i]?Math.max(2,W[i]/top*136).toFixed(0):0}px`}))))),h('p',{class:'cmp-ej'},h('span',{},fecha(T[0],{day:'numeric',month:'short'})),h('span',{},t('Esta semana')))):null,
      S.porque.length?h('section',{class:'cmp-g'},h('h5',{},t('Por qué se tira')),barras(S.porque,x=>t(MOT[x.motivo]))):null,S.que.length>1?h('section',{class:'cmp-g'},h('h5',{},t('Lo que más cuesta tirar')),barras(S.que,x=>x.nombre+', '+cant(x.cantidad,x.unidad))):null,
      C.length?h('section',{class:'cmp-pr'},h('h5',{},t('Precios que han cambiado')),h('ul',{},C.slice(0,8).map(x=>h('li',{},h('p',{},x.antes===null?t('{x}: has pagado {b} por {u}. En tu despensa no tiene precio.',{x:x.nombre,b:euros(x.ahora),u:t(UNI[x.unidad][0])}):t('{x}: has pagado {b} por {u}. En tu despensa pone {a}.',{x:x.nombre,a:euros(x.antes),b:euros(x.ahora),u:t(UNI[x.unidad][0])})),h('button',{type:'button','data-k':'p'+x.id,disabled:manda,'aria-label':t('Poner {b} a {x} en la despensa',{x:x.nombre,b:euros(x.ahora)}),onclick:()=>precio(x)},t('Poner {b}',{b:euros(x.ahora)}))))),h('p',{class:'cmp-n'},t('Al ponerlo, cambia el coste de los platos que lo llevan.'))):null);
  }
  function pinta(){
    const k=box.contains(document.activeElement)?document.activeElement.dataset.k:'',cab=[h('h3',{id:'cmp-t'},t('Lo que entra y lo que se tira')),h('p',{},t('Apunta la compra cuando llega y la comida que se pierde. No sale en tu web.')+(D&&!D.euros?' '+t('Los euros solo los ve el dueño.'):''))];
    if(!D){cuerpo.replaceChildren(...cab,h('p',{style:'margin-top:16px;font-weight:600'},mal||t('Leyendo lo apuntado…')),...(mal?[h('button',{type:'button','data-k':'otra',style:'margin-top:12px',onclick:lee},t('Probar otra vez'))]:[]));return}
    const T=semanas(D.hoy);if(!T.includes(sem))sem=T.at(-1);const i=T.indexOf(sem),va=(n,x)=>h('button',{type:'button','data-k':n<0?'antes':'luego',disabled:!T[i+n],onclick:()=>{sem=T[i+n];quita='';pinta()}},t(x));
    cuerpo.replaceChildren(...cab,...(E?[forma()]:[h('div',{class:'cmp-dos'},h('button',{type:'button',class:'in','data-k':'in',onclick:()=>abre('in')},t('Ha entrado algo')),h('button',{type:'button',class:'out','data-k':'out',onclick:()=>abre('out')},t('Se ha tirado algo'))),h('p',{class:'cmp-x',role:'alert'},mal)]),
      h('div',{class:'cmp-sem'},h('h4',{},sem===T.at(-1)?t('Esta semana'):semana(sem)),h('div',{},va(-1,'Anterior'),va(1,'Siguiente'))),D.euros?h('div',{class:'cmp-col'},cuentas(),papel()):papel(),
      h('p',{class:'cmp-n',style:'margin-top:16px'},t('Las pieles, huesos y espinas de limpiar no van aquí: ya cuentan en la receta.')));
    /* si el botón ya no se puede pulsar (la última semana), el foco va a la hoja y no se pierde */
    if(k)([...cuerpo.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k&&!x.disabled)||cuerpo.querySelector('.cmp-h>h4')).focus({preventScroll:true});nueva='';
  }
  async function lee(){mal='';if(!D)pinta();const r=await call({action:'compras'}).catch(()=>({}));if(r.ok){if(E||manda||quita)return;D=r;return pinta()}if(D)return;mal=t(r.reason==='role'?'No tienes acceso a esta parte.':r.reason==='unavailable'||r.reason==='off'?'Aún no está disponible en este entorno.':'No se ha podido leer lo apuntado.');pinta()}
  I.onChange(()=>{bien='';mal='';pinta()});await lee();return {box,lee};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-compras-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'cmp-t'});panel.append(sec);const m=await mountCompras(sec,{call});let visto=false;
  new IntersectionObserver(e=>{const v=e.some(x=>x.isIntersecting);if(v&&!visto&&!sec.contains(document.activeElement))m.lee();visto=v}).observe(sec);return m;
}
