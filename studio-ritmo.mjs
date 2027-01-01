/* F39 · Studio · Ritmo de cocina (1/1/2027, dormido con RITMO_COCINA_TEST). En la bandeja de pedidos, en el ordenador, la tableta y el móvil.
   El pase de la cocina con las comandas colgadas: cada columna es un cuarto de hora y cada comanda mide lo que sus platos. La raya es lo que saca la cocina.
   Si sobra trabajo se propone un freno; lo pone y lo quita una persona, y caduca solo. Ver docs/RITMO-DE-COCINA.md */
import {EN} from './ritmo-en.mjs';
import {MAX_TOPE,MINUTOS,DURA} from './commerce/ritmo.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/'+p,import.meta.url).href,U=':is(#studio,body) .rit',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const CSS=`${U}{--luz:#f0b35a;--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;--noche:#120d08;display:block;container-type:inline-size;min-width:0;margin:16px 0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box;max-width:none}${U} :is(label,label *){letter-spacing:0;text-transform:none;text-indent:0}${U} :is(h4,h5,p,ul,li,fieldset,legend,details){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:normal;text-transform:none;min-width:0}
${U} summary,${U} .rit-cab{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;align-items:center;padding:14px 16px;background:var(--noche);color:#fffdf8;list-style:none}${U} summary{cursor:pointer;min-height:64px}${U} summary::-webkit-details-marker{display:none}
${U} summary::after{content:"";width:10px;height:10px;grid-column:2;grid-row:1/3;border:solid #fffdf8;border-width:0 2px 2px 0;rotate:45deg;margin:0 6px 6px}${U} details[open]>summary::after{rotate:225deg;margin:6px 6px 0}
${U} :is(summary,.rit-cab)>*{grid-column:1}${U} .rit-t{font-weight:600;font-size:15px;color:#e5dccb}${U} .rit-e{font:400 clamp(22px,5.4cqi,32px)/1.15 ${SERIF};color:#fffdf8;text-wrap:balance}${U} .rit-e.sobra::before,${U} .rit-e.freno::before{content:"";display:inline-block;width:.5em;height:.5em;margin-right:.35em;border-radius:50%;background:#ff7a45;vertical-align:.08em}${U} .rit-e.freno::before{border-radius:0;background:var(--luz)}
${U} button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;color:var(--tinta);font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer}${U} :is(button,summary,input):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} summary:focus-visible{outline-color:#fff;outline-offset:-5px}
${U} .rit-p{position:relative;isolation:isolate;background:var(--noche) center 32%/cover url("${A('biblioteca/momentos-oficio/cocina-brasa.webp')}");color:#fffdf8;padding:0 12px 12px}${U} .rit-p::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#120d0866,#120d08b3 70%,#120d08f2)}
${U} .rit-l{position:relative;display:grid;gap:0}${U} .rit-l button{position:relative;display:grid;min-width:0;padding:0;border:0;color:#fffdf8;font-weight:400}${U} .rit-l button:focus-visible{outline-color:#fff;outline-offset:-3px}${U} .rit-l button:hover{background:#ffffff14}${U} .rit-l button[aria-pressed=true]{background:#ffffff26}
${U} .rit-v{position:relative;display:flex;min-width:0;min-height:0}${U} .rit-c{flex:none;background:#fbf6ea;background-clip:padding-box;border:0 solid transparent;box-shadow:none;filter:drop-shadow(0 3px 3px #0009);background-image:repeating-linear-gradient(#0000 0 6px,#8c826f59 6px 7px)}${U} .rit-c.tarde{background-color:#ffd3bd}
${U} .rit-m{position:absolute;background:#ff5a1f;mix-blend-mode:multiply;pointer-events:none}${U} .rit-h{font-size:15px;line-height:1.2;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap;color:#e5dccb}${U} .rit-n{font:400 24px/1.1 ${SERIF};font-variant-numeric:lining-nums tabular-nums;color:#fffdf8;white-space:nowrap}${U} .rit-n small{font:600 14px/1 "DM Sans","Instrument Sans",system-ui,sans-serif;margin-left:4px;padding:2px 5px;background:#ffb08a;color:#1d1b17;vertical-align:.18em}
${U} .rit-r{position:absolute;pointer-events:none;z-index:2}${U} .rit-r span{position:absolute;padding:2px 7px;background:#120d08e6;color:#fffdf8;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap}
${U} .rit-d{padding:10px 12px;margin-top:10px;background:#120d08d9;font-size:16px}${U} .rit-d li{display:flex;flex-wrap:wrap;gap:2px 12px;padding:5px 0;border-top:1px solid #ffffff2e}${U} .rit-d li b{font-weight:600;overflow-wrap:anywhere}${U} .rit-pie{padding-top:10px;font-size:15px;color:#e5dccb}
/* estrecho: cada cuarto de hora es una fila y las comandas van de lado */
${U} .rit-l{padding-top:34px;--hora:52px;--num:74px}${U} .rit-l button{grid-template-columns:var(--hora) minmax(0,1fr) var(--num);align-items:center;justify-items:stretch;text-align:left;border-top:1px solid #ffffff2e}${U} .rit-v{height:30px}${U} .rit-c{width:calc(var(--n)*var(--u));border-right-width:2px}${U} .rit-m{inset:0 auto 0 calc(var(--tope)*var(--u));width:calc(var(--mas)*var(--u))}${U} .rit-n{text-align:right;padding-right:6px}
${U} .rit-r{top:30px;bottom:0;left:calc(var(--hora) + (100% - var(--hora) - var(--num))*var(--pct));border-left:1.5px dashed #fffdf8}${U} .rit-r span{bottom:100%;right:0;translate:50% 0}
${U} .rit-b{padding:18px 16px 16px;border:1px solid var(--linea);border-top:0;background:#fffdf8}${U} .rit-b>*+*{margin-top:18px}${U} .rit-b h5{font:400 23px/1.2 ${SERIF}}${U} .rit-b h5+p{margin-top:4px;color:var(--suave)}
${U} .rit-o{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}${U} .rit-o label{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 12px;align-items:center;min-height:56px;margin:0;padding:9px 14px;border:1px solid #a79f90;background:#fff;color:var(--tinta);font-size:16px;line-height:1.3;cursor:pointer;text-align:left}${U} .rit-o label:has(:checked){background:var(--tinta);border-color:var(--tinta);color:#fffdf8}${U} .rit-o label:has(:focus-visible){outline:3px solid #1d4f91;outline-offset:2px}${U} .rit-o input{grid-row:1/4}${U} .rit-o input:focus-visible{outline:0}
${U} input:is([type=radio],[type=checkbox]){flex:none;width:20px;height:20px;min-height:0;margin:0;padding:0;accent-color:var(--luz)}${U} .rit-o b{font-weight:600;font-size:17px}${U} .rit-o small{grid-column:2;font-size:15px;color:var(--suave)}${U} .rit-o label:has(:checked) small{color:#e5dccb}${U} .rit-o em{grid-column:2;font-style:normal;font-weight:600;font-size:14px;color:#8a3b12}${U} .rit-o label:has(:checked) em{color:var(--luz)}
${U} .rit-x{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center}${U} .rit-x legend{float:left;width:100%;font-weight:600}${U} .rit-x label{display:inline-flex;flex-direction:row;gap:9px;align-items:center;min-height:44px;margin:0;color:var(--tinta);font-size:16px;font-weight:400;line-height:1.3;cursor:pointer;text-align:left}
${U} .rit-s{display:flex;align-items:center}${U} .rit-s button{width:44px;padding:0;font-size:22px}${U} .rit-s output{min-width:60px;text-align:center;font:400 28px/1 ${SERIF};font-variant-numeric:lining-nums tabular-nums}${U} button.ok{background:var(--tinta);color:#fffdf8}${U} button[disabled]{opacity:.55;cursor:default}${U} .rit-f{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;justify-content:space-between;padding:14px 16px;background:var(--luz);color:var(--tinta)}${U} .rit-f p{flex:1 1 220px;font-weight:600}${U} .rit-f p small{display:block;font-size:15px;font-weight:400}${U} .rit-mal:not(:empty){padding:10px 12px;background:#fbeae8;color:#8c1d18;font-weight:600}
@container(min-width:760px){${U} .rit-p{padding:0 18px 14px}
${U} .rit-l{padding-top:0;grid-template-columns:repeat(8,minmax(0,1fr));--alto:clamp(190px,26cqi,280px);border-top:12px solid #b9b4aa;border-image:linear-gradient(#f4f1ea,#8f8a80 55%,#3b3833) 1;margin:0 -18px;padding:0 124px 0 18px}${U} .rit-l button{grid-template-columns:minmax(0,1fr);grid-template-rows:var(--alto) auto auto;justify-items:center;align-items:start;text-align:center;border:0;padding-bottom:8px}
${U} .rit-v{flex-direction:column;align-items:center;width:100%;height:100%}${U} .rit-c{width:min(46px,72%);height:calc(var(--n)*var(--u));border-right-width:0;border-bottom-width:3px}${U} .rit-m{inset:calc(var(--tope)*var(--u)) auto auto 50%;translate:-50% 0;width:min(46px,72%);height:calc(var(--mas)*var(--u))}
${U} .rit-h{order:2;padding-top:6px}${U} .rit-n{order:3;padding:0}${U} .rit-r{top:calc(var(--alto)*var(--pct));bottom:auto;left:18px;right:118px;border-left:0;border-top:1.5px dashed #fffdf8}${U} .rit-r span{left:100%;right:auto;bottom:auto;top:0;width:106px;white-space:normal;translate:0 -50%}
${U} .rit-o{grid-template-columns:repeat(5,minmax(0,1fr))}${U} .rit-o label{align-content:start;grid-template-columns:minmax(0,1fr);gap:6px 0;padding:12px}${U} .rit-o :is(small,em){grid-column:1}${U} .rit-o input{grid-row:auto}${U} .rit-b{padding:24px}}
@media(prefers-reduced-motion:no-preference){${U} .rit-v{transform-origin:top;animation:rit-cae .5s cubic-bezier(.2,.9,.3,1.2) backwards;animation-delay:calc(var(--i)*35ms)}${U}.quieto .rit-v{animation:none}@keyframes rit-cae{from{opacity:0;translate:0 -14px}}}
@media(forced-colors:active){${U} .rit-c{border:1px solid;forced-color-adjust:none}${U} .rit-o label:has(:checked){outline:3px solid}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'ritmo-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

/* call(body) → respuesta de /api/kitchen. fijo: abierto y sin plegar. Devuelve {box, lee(local)}; quien lo monta decide cada cuánto se lee */
export async function ritmo({call,fijo=false}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('rit-css'))document.head.append(h('style',{id:'rit-css'},CSS));
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('section',{class:'rit','data-ritmo-panel':'','aria-label':'Ritmo de cocina'},cuerpo,voz);
  /* sel: lo que se está eligiendo; suyo: lo ha tocado la persona y no se cambia solo */
  let D=null,loc='',vio='',abierto=null,ver=-1,sel=null,suyo=false,mal='',manda=false,tope=0,espera=0,turno=0;
  const di=x=>{voz.textContent='';requestAnimationFrame(()=>{voz.textContent=x})},pl=n=>n===1?t('1 plato'):t('{n} platos',{n}),rato=m=>m===30?t('media hora'):m===60?t('1 hora'):t('{n} horas',{n:m/60});
  const nombre=f=>f.pausa?t('Entrada parada'):t('{n} minutos más',{n:f.minutos});
  const titular=()=>D.freno?[t('{f} hasta las {h}',{f:nombre(D.freno),h:D.freno.hasta}),'freno']:D.estado==='sobra'?[D.retraso>60?t('Sobra trabajo: más de una hora de retraso'):t('Sobra trabajo: unos {n} min de retraso',{n:D.retraso}),'sobra']:D.estado==='justa'?[t('Vais justos'),'justa']:[t(D.tramos.some(x=>x.platos)?'Vais bien':'Nada en cocina'),'bien'];
  const falla=d=>t(d.status===403||d.reason==='role'?'Tu papel no puede frenar la entrada.':d.status===401?'Tu sesión ha caducado. Vuelve a entrar.':'No se ha guardado. Prueba otra vez.');

  function limpia(){const p=D.propone;sel=D.freno?{pausa:D.freno.pausa,minutos:D.freno.minutos,dura:60,mesas:D.freno.mesas}:p?{...p,mesas:false}:{pausa:false,minutos:0,dura:60,mesas:false};suyo=false}
  function pase(){
    const max=Math.max(tope*1.25,...D.tramos.map(x=>x.platos)),x=D.tramos[ver];
    return h('div',{class:'rit-p'},h('div',{class:'rit-l',role:'group','aria-label':t('Platos que tienen que salir en cada cuarto de hora'),style:`--u:${100/max}%;--tope:${tope};--pct:${tope/max}`},
      D.tramos.map((c,i)=>{const mas=Math.max(0,c.platos-tope);return h('button',{type:'button','data-k':'tramo:'+i,style:`--i:${i}`,'aria-pressed':String(ver===i),'aria-label':`${i?c.hora:t('Ahora')}: ${pl(c.platos)}${mas?', '+t('{n} de más',{n:mas}):''}`,onclick:()=>{ver=ver===i?-1:i;pinta();if(ver===i)di(detalle(c).join('. '))}},
        h('span',{class:'rit-h'},i?c.hora:t('Ahora')),h('span',{class:'rit-v','aria-hidden':'true'},c.pedidos.map(p=>h('span',{class:'rit-c'+(p.tarde?' tarde':''),style:`--n:${p.platos}`})),mas>0&&h('span',{class:'rit-m',style:`--mas:${mas}`})),h('span',{class:'rit-n'},String(c.platos),mas>0&&h('small',{},'+'+mas)))}),
      h('div',{class:'rit-r','aria-hidden':'true'},h('span',{},t('Lo que sacáis: {n}',{n:tope})))),
      x&&h('div',{class:'rit-d'},h('p',{},`${ver?t('Para las {h}',{h:x.hora}):t('Para ahora')} · ${pl(x.platos)}`),x.pedidos.length>0&&h('ul',{},x.pedidos.map(p=>h('li',{},h('b',{},p.mesa||p.ref),h('span',{},pl(p.platos)),h('span',{},p.tarde?t('Era para las {h}',{h:p.hora}):p.hora))))),
      h('p',{class:'rit-pie'},[t('Cada papel es un pedido. Toca un cuarto de hora para ver los suyos.'),D.luego&&t('Para más tarde hay {n}.',{n:pl(D.luego)}),t('En la última hora han salido {n}.',{n:pl(D.salidos)})].filter(Boolean).join(' ')));
  }
  const detalle=x=>[`${x.hora}: ${pl(x.platos)}`,...x.pedidos.map(p=>`${p.mesa||p.ref}, ${pl(p.platos)}`)];
  function medida(){
    const b=(k,s,d)=>h('button',{type:'button','data-k':k,'aria-label':t(d>0?'Un plato más':'Un plato menos'),disabled:d>0?tope>=MAX_TOPE:tope<=1,onclick:()=>{tope+=d;pinta();clearTimeout(espera);espera=setTimeout(guardaTope,700)}},s);
    return h('div',{},h('h5',{},t('¿Cuántos platos sacáis en un cuarto de hora?')),h('p',{},t(D.medido?'Es la raya del dibujo.':'Hemos puesto 12 para empezar. Cámbialo por lo que saca tu cocina en un buen servicio.')),h('div',{class:'rit-s',style:'margin-top:10px'},b('menos','−',-1),h('output',{'aria-live':'polite'},String(tope)),b('mas','+',1)));
  }
  function frenos(){
    const ops=[...MINUTOS.map(m=>({minutos:m,pausa:false})),{minutos:0,pausa:true}],igual=o=>sel.pausa===o.pausa&&sel.minutos===o.minutos,hay=sel.pausa||sel.minutos>0,prop=o=>D.propone&&!D.freno&&D.propone.pausa===o.pausa&&D.propone.minutos===o.minutos;
    const saldria=r=>r?r.hoy?t('Quien pida ahora recoge a las {h}',{h:r.hora}):t('Quien pida ahora recoge otro día, a las {h}',{h:r.hora}):t('No queda hora para recoger');
    const op=o=>{const k=o.pausa?'pausa':'f'+o.minutos;return h('label',{},h('input',{type:'radio',name:'rit-freno'+(fijo?'-e':''),'data-k':k,checked:igual(o),onchange:()=>{Object.assign(sel,o);suyo=true;pinta()}}),h('b',{},t(o.pausa?'Parar la entrada':o.minutos?'{n} minutos más':'Sin freno',{n:o.minutos})),h('small',{},o.pausa?(D.tras[sel.dura]?.hoy?t('No entra nada. Después, la primera recogida es a las {h}',{h:D.tras[sel.dura].hora}):t('No entra nada, y hoy ya no quedaría hora')):saldria(D.recogida[o.minutos])),prop(o)&&h('em',{},t('Te lo proponemos')))};
    return h('div',{},h('h5',{},t('Frenar la entrada')),h('p',{},t('Solo cambia lo que entra desde ahora. Los pedidos ya pagados siguen igual.')),
      h('div',{class:'rit-o',role:'radiogroup','aria-label':t('Frenar la entrada'),style:'margin-top:12px'},ops.map(op)),
      hay&&h('fieldset',{class:'rit-x',style:'margin-top:16px'},h('legend',{},t('¿Cuánto rato? Después se quita solo.')),DURA.map(m=>h('label',{},h('input',{type:'radio',name:'rit-dura'+(fijo?'-e':''),'data-k':'d'+m,checked:sel.dura===m,onchange:()=>{sel.dura=m;suyo=true;pinta()}}),h('span',{},(x=>x[0].toUpperCase()+x.slice(1))(rato(m)))))),
      hay&&h('div',{class:'rit-x',style:'margin-top:6px'},h('label',{},h('input',{type:'checkbox','data-k':'mesas',checked:sel.mesas,onchange:e=>{sel.mesas=e.target.checked;suyo=true;pinta()}}),h('span',{},t('También lo que se pide desde las mesas')))),
      hay&&h('button',{type:'button',class:'ok','data-k':'frena',style:'margin-top:16px',disabled:manda,onclick:()=>envia({action:'ritmo-freno',...sel})},manda?t('Guardando…'):t(D.freno?'Cambiar el freno: {r}':sel.pausa?'Parar {r}':'Frenar {r}',{r:rato(sel.dura)})));
  }
  /* Safari no da el foco a un botón al pulsarlo con el ratón: se lo damos, o al repintar se pierde el sitio */
  cuerpo.addEventListener('click',e=>e.target.closest?.('button,input,summary')?.focus({preventScroll:true}),true);
  function pinta(){
    const act=box.contains(document.activeElement)?document.activeElement.dataset.k||(document.activeElement.tagName==='SUMMARY'?'summary':''):'';
    if(!D){cuerpo.replaceChildren(h('div',{class:'rit-cab'},h('h4',{class:'rit-t'},t('Ritmo de cocina')),h('p',{class:'rit-e'},mal||t('Mirando la cocina…'))),...(mal?[h('div',{class:'rit-b'},h('button',{type:'button','data-k':'otra',onclick:()=>lee()},t('Probar otra vez')))]:[]));return}
    const [txt,cl]=titular(),cab=[h('h4',{class:'rit-t'},t('Ritmo de cocina')),h('p',{class:'rit-e '+cl},txt)];
    const dentro=[pase(),h('div',{class:'rit-b'},h('p',{class:'rit-mal',role:'alert'},mal),D.freno&&h('div',{class:'rit-f'},h('p',{},t('{f} hasta las {h}',{f:nombre(D.freno),h:D.freno.hasta}),h('small',{},t(D.freno.mesas?'En la web y en las mesas. Se quita solo.':'Solo en la web; las mesas piden como siempre. Se quita solo.'))),D.puede&&h('button',{type:'button','data-k':'quita',disabled:manda,onclick:()=>envia({action:'ritmo-freno',quita:true})},t('Quitar el freno'))),
      D.puede?[frenos(),medida()]:h('p',{},t('El freno lo ponen el dueño, el encargado o la cocina.')))];
    if(fijo)cuerpo.replaceChildren(h('div',{class:'rit-cab'},cab),...dentro);
    else{abierto??=D.estado==='sobra'||(box.clientWidth||innerWidth)>=860;const d=h('details',{open:abierto},h('summary',{'data-k':'summary'},cab),dentro);d.ontoggle=()=>{abierto=d.open};cuerpo.replaceChildren(d)}
    box.setAttribute('aria-label',t('Ritmo de cocina'));
    if(act){const q=k=>cuerpo.querySelector(`[data-k="${k}"]:not([disabled])`);(q(act)||q(act==='mas'?'menos':act==='menos'?'mas':'x')||q('f0')||q('summary'))?.focus({preventScroll:true})}
    setTimeout(()=>box.classList.add('quieto'),900);
  }
  const clave=d=>{const {now,ok,status,...x}=d;return JSON.stringify(x)};
  function pon(d){const k=clave(d);if(k===vio&&!mal)return;vio=k;D=d;if(!espera)tope=D.tope;if(!suyo||!sel)limpia();mal='';pinta()}
  async function lee(l=loc){
    if(l!==loc){loc=l;D=null;vio='';sel=null;suyo=false;ver=-1;pinta()}if(manda||espera)return;const n=++turno,d=await call({action:'ritmo',locationId:loc}).catch(()=>({}));if(n!==turno||manda||l!==loc)return;
    if(d.ok)return pon(d);if(D)return;   /* un corte no borra lo que se ve: se vuelve a leer enseguida */
    const x=t(d.reason==='unavailable'||d.reason==='off'?'Aún no está disponible en este entorno.':d.status===403?'No tienes acceso a este local.':'No se ha podido leer la cocina.');if(x!==mal){mal=x;pinta()}
  }
  async function guardaTope(){const n=tope;espera=0;const d=await call({action:'ritmo-tope',locationId:loc,platos:n}).catch(()=>({}));if(espera)return;turno++;if(d.ok){vio='';pon(d);di(t('Guardado: {n} cada cuarto de hora.',{n:pl(n)}))}else{tope=D.tope;mal=falla(d);pinta()}}
  async function envia(b){
    if(manda)return;manda=true;mal='';turno++;pinta();const d=await call({...b,locationId:loc}).catch(()=>({}));manda=false;
    if(!d.ok){mal=falla(d);return pinta()}
    suyo=false;vio='';pon(d);cuerpo.querySelector(b.quita?'[data-k=f0]':'[data-k=quita]')?.focus({preventScroll:true});di(b.quita?t('Freno quitado. Se puede pedir como siempre.'):titular()[0]);
  }
  I.onChange(()=>pinta());pinta();return {box,lee};
}
