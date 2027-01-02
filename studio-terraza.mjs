/* F38 · Studio · Terraza y tiempo (1/1/2027, dormido con TERRAZA_TEST). En «El día a día › Reservas», y en el móvil de dueño, encargado y atención.
   Cada reserva de terraza con el tiempo de su hora. Si llueve, se pasa dentro de un toque, a una mesa libre donde caben, y se puede deshacer.
   Al servicio del tiempo solo van las coordenadas del local. No avisa al cliente. Ver docs/TERRAZA-Y-TIEMPO.md */
import {DIAS,dentro,moja,propone} from './commerce/terraza.mjs';
import {clave} from './commerce/llegada.mjs';
import {EN} from './terraza-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const carga=(ya,f)=>ya()?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL(f,import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href,U=':is(#studio,body) .ter',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const GOTAS=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='240' stroke='%23dfeaf5' stroke-width='1.3' stroke-linecap='round'%3E%3Cpath d='M20 10l-5 26M74 42l-4 22M128 6l-5 28M160 74l-4 20M44 96l-5 28M100 120l-4 22M148 150l-5 28M16 168l-4 20M70 190l-5 28M118 206l-4 20' opacity='.5'/%3E%3C/svg%3E")`;
const CSS=`${U}{display:block;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:#1d1b17}${U} *{box-sizing:border-box;max-width:none}${U} :is(section,h3,h4,h5,p,ul,li,label){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:0;text-transform:none;min-width:0}${U} :is(p,li,label,span){font:inherit}
${U} .ter-h{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;min-height:clamp(300px,56cqi,440px);padding:18px;color:#fffdf8;background:#101623 url("${A('momentos-oficio/terraza-olivo.webp')}") 50% 62%/cover}${U} .ter-h::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#0a0d1400 25%,#0a0d14c7 62%,#0a0d14f5)}
${U} .ter-h.moja{background-blend-mode:luminosity;background-color:#26364c}${U} .ter-h.moja::after{content:"";position:absolute;inset:-240px 0 0;z-index:-1;background:${GOTAS};pointer-events:none;-webkit-mask:linear-gradient(#000 62%,#0000 80%);mask:linear-gradient(#000 62%,#0000 80%)}
${U} .ter-h h3{font:600 17px/1.3 "DM Sans","Instrument Sans",system-ui,sans-serif}${U} .ter-h h4{margin-top:4px;font:400 clamp(30px,8cqi,54px)/1.08 ${SERIF};text-wrap:balance;font-variant-numeric:lining-nums}${U} .ter-h h4+p{margin-top:8px;max-width:56ch;font-size:17px}
${U} button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid #1d1b17;border-radius:0;background:transparent;color:#1d1b17;font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;overflow-wrap:anywhere}${U} button.ok{background:#1d1b17;color:#fffdf8}${U} button[disabled]{opacity:.55;cursor:default}${U} :is(button,select,a):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} .ter-h button{margin-top:12px;align-self:flex-start;border-color:#fffdf8;color:#fffdf8}${U} .ter-h button:focus-visible{outline-color:#fff}
${U} .ter-d{margin-top:28px}${U} .ter-d h4{font:400 25px/1.2 ${SERIF};padding-bottom:8px;border-bottom:1px solid #1d1b17;font-variant-numeric:lining-nums}
${U} .ter-r{display:grid;grid-template-columns:64px minmax(0,1fr);gap:4px 14px;align-items:start;padding:16px 0;border-bottom:1px solid #d6cfc1}${U} .ter-o{font:400 25px/1.15 ${SERIF}!important;font-variant-numeric:lining-nums tabular-nums}${U} .ter-q b{display:block;font-weight:600;font-size:18px;line-height:1.3;overflow-wrap:anywhere}${U} .ter-q>span{display:block;color:#565044;overflow-wrap:anywhere}${U} .ter-q i{font:italic 400 18px/1.35 ${SERIF};overflow-wrap:anywhere}
${U} .ter-c{grid-column:2;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 10px;align-items:center;font-weight:600}${U} .ter-c>span:first-child:not(:last-child){grid-row:1/3}${U} .ter-c>span:only-child{grid-column:1/-1}${U} .ter-c svg{width:30px;height:30px;flex:none}${U} .ter-c span:last-child{font-weight:400;color:#565044}
${U} .ter-r.moja{padding:16px 14px;margin-top:12px;border:0;background:#1b2636;color:#fffdf8}${U} .ter-r.moja :is(.ter-q>span,.ter-c span:last-child){color:#d5deea}${U} .ter-r.moja :is(button,select):focus-visible{outline-color:#fff}
${U} .ter-a{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:8px}${U} .ter-r.moja button{border-color:#fffdf8;color:#fffdf8}${U} .ter-r.moja button.ok{background:#f0b35a;border-color:#f0b35a;color:#1d1b17}${U} .ter-a label{display:grid;gap:4px;font-size:15px}${U} .ter-a>:is(label,button,p){flex:1 1 100%}${U} .ter-s{position:relative;overflow:hidden;display:grid;align-items:center;min-height:44px;padding:9px 42px 9px 12px;border:1px solid #6f6759;background:#fff;color:#1d1b17;font-size:16px;line-height:1.3;overflow-wrap:anywhere}${U} .ter-s:after{content:"";position:absolute;right:17px;top:50%;width:8px;height:8px;margin-top:-7px;border:solid #1d1b17;border-width:0 2px 2px 0;transform:rotate(45deg);pointer-events:none}${U} .ter-s:focus-within{outline:3px solid #fff;outline-offset:2px}${U} .ter-s:has(select[disabled]){opacity:.55}${U} .ter-s select{-webkit-appearance:none;appearance:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;position:absolute;inset:0;width:100%;height:100%;min-height:44px;margin:0;padding:0;border:0;opacity:0;color:#1d1b17;background:#fff;font:400 16px/1.3 system-ui,sans-serif;cursor:pointer}
${U} .ter-r.ya{padding:16px 14px;margin-top:12px;border:0;background:#fbf7ee url("${A('celebraciones/hoja.webp')}") center/340px;box-shadow:0 1px 0 #d6cfc1}${U} .ter-m:not(:empty){margin-top:14px;padding:10px 12px;background:#fbeae8;color:#8c1d18;font-weight:600}${U} .ter-p{margin-top:22px;color:#565044}${U} .ter-p a{display:inline-flex;align-items:center;min-height:44px;color:#1d1b17;text-decoration:underline;text-underline-offset:3px}
@container(min-width:640px){${U} .ter-h{padding:30px 32px}${U} .ter-r{grid-template-columns:84px minmax(0,1fr) auto;gap:4px 20px}${U} .ter-c{grid-column:3;grid-row:1;justify-content:end;max-width:300px;grid-template-columns:auto auto}${U} .ter-a{grid-column:2/-1}${U} .ter-a>button{flex:0 1 auto}${U} .ter-a>label{flex:0 1 300px}${U} .ter-a>p{flex:1 1 220px}${U} :is(.ter-r.moja,.ter-r.ya){padding:18px 20px}}
@media(prefers-reduced-motion:no-preference){${U} .ter-h.moja::after{animation:ter-llueve .9s linear infinite}@keyframes ter-llueve{to{transform:translate(-18px,240px)}}}
@media(forced-colors:active){${U} :is(.ter-r.moja,.ter-r.ya){border:2px solid}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'terraza-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

/* tiempo(reserva, sitio) → la previsión a su hora, {kind:'far'} o null */
export async function mountTerraza(host,{call,tiempo=null}){
  await Promise.all([carga(()=>window.RestaurantIdiomas,'./dos-idiomas.js'),carga(()=>window.RestaurantReservationsWeather,'./class41-reservations-weather.js')]);
  const I=window.RestaurantIdiomas,W=window.RestaurantReservationsWeather,t=I.t;I.add(EN);if(!document.getElementById('ter-css'))document.head.append(h('style',{id:'ter-css'},CSS));
  /* la previsión se guarda una hora: un Studio abierto todo el día no se queda con la de ayer */
  let pedida=Date.now();tiempo??=(r,s)=>{if(Date.now()-pedida>36e5){W._cache.clear();pedida=Date.now()}return W.forecast({...s,date:r.day,time:r.time,endpoint:s.endpoint||undefined})};
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'ter','data-terraza-panel':''},cuerpo,voz);host.append(box);
  let D=null,T=new Map(),mal='',manda='',deja='',vio='',turno=0;const otra=new Map(),hechas=new Map();   /* otra: mesa elegida a mano · hechas: lo pasado desde aquí, para poder deshacerlo */
  const di=x=>{voz.textContent='';setTimeout(()=>{voz.textContent=x},50)},en=()=>I.lang()==='en',gente=n=>n===1?t('1 persona'):t('{n} personas',{n}),quien=r=>r.guest||t('Sin nombre'),nom=x=>/^\d+$/.test(x)?`${en()?'Table':'Mesa'} ${x}`:x;
  const dia=d=>{let f=new Intl.DateTimeFormat(en()?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));f=f.replace(',','');return d===D.day?t('Hoy, {d}',{d:f}):f[0].toUpperCase()+f.slice(1)};
  const falla=r=>t(r.status===403||r.reason==='role'?'No tienes acceso a esta parte.':r.status===401||r.reason==='session'?'Tu sesión ha caducado. Vuelve a entrar.':r.reason==='busy'?'Esa mesa ya no está libre. Elige otra.':r.reason==='changed'||r.reason==='gone'?'Alguien la acaba de cambiar. Mira cómo ha quedado.':r.reason==='small'||r.reason==='table'?'Ahí no caben. Elige otra mesa.':'No se ha cambiado. Prueba otra vez.');
  /* las de fuera, y las que se han pasado dentro desde aquí y siguen donde se pusieron */
  const lista=()=>D.reservas.flatMap(r=>{const x=hechas.get(r.id);return r.fuera?[r]:x&&!r.sentado&&clave(x.a)===clave(r.table)?[{...x.r,...r,de:x.de}]:[]});
  const cielo=f=>{
    if(!D.sitio)return null;if(f?.kind!=='forecast')return h('p',{class:'ter-c'},h('span',{},t(f?'Aún no hay previsión para esa hora':'Sin previsión')));
    const ic=h('span',{style:'display:flex'});ic.innerHTML=W.icon(f.icon);const agua=f.rain!=null?`${f.rain} %`:f.mm>0?`${String(f.mm).replace('.',en()?'.':',')} mm`:'';
    return h('p',{class:'ter-c'},ic,h('span',{},`${f.temp}° · ${t(f.text)}`),h('span',{},[agua,f.wind!=null&&`${f.wind} km/h`].filter(Boolean).join(' · ')));
  };
  /* un desplegable no parte el texto en dos líneas: la mesa elegida se escribe aparte, y el desplegable va encima, transparente */
  const op=x=>`${nom(x.name)} (${t('hasta {n}',{n:x.max})})`;
  function fila(r,prop){
    const f=T.get(r.id),m=!r.de&&moja(f),L=m?dentro(D,r):[],el=m&&L.some(x=>x.name===otra.get(r.id))?otra.get(r.id):m?prop.get(r.id)||L[0]?.name||'':'';
    return h('li',{class:'ter-r'+(r.de?' ya':m?' moja':''),'data-id':r.id},h('p',{class:'ter-o'},r.time),h('div',{class:'ter-q'},h('b',{},quien(r)),h('span',{},[gente(r.party),nom(r.table),r.pendiente&&t('Sin confirmar')].filter(Boolean).join(' · ')),r.notes&&h('i',{},`«${r.notes}»`)),cielo(f),
      r.de?h('div',{class:'ter-a'},h('p',{},h('b',{style:'font-weight:600'},t('Ahora está en {m}',{m:nom(r.table)})),'. ',t('Avísale: no le mandamos ningún mensaje.')),h('button',{type:'button','data-k':'v'+r.id,'aria-label':t('Volver a poner a {g} en {m}',{g:quien(r),m:nom(r.de)}),disabled:!!manda,onclick:()=>mueve(r,r.de)},t('Volver a {m}',{m:nom(r.de)})))
      :m&&h('div',{class:'ter-a'},!el?h('p',{},t('Dentro no queda ninguna mesa libre donde quepan.')):[
        L.length>1&&h('label',{},t('Mesa de dentro'),h('span',{class:'ter-s'},h('span',{'aria-hidden':'true'},op(L.find(x=>x.name===el))),h('select',{'data-k':'s'+r.id,disabled:!!manda,onchange:e=>{otra.set(r.id,e.target.value);pinta()}},L.map(x=>h('option',{value:x.name,selected:x.name===el},op(x)))))),
        h('button',{type:'button',class:'ok','data-k':'m'+r.id,'aria-label':t('Pasar a {g} a {m}',{g:quien(r),m:nom(el)}),disabled:!!manda,onclick:()=>mueve(r,el)},manda===r.id?t('Pasando…'):t('Pasar a {m}',{m:nom(el)}))]));
  }
  /* Safari no da el foco a un botón al pulsarlo con el ratón: se lo damos, o al repintar se pierde el sitio */
  cuerpo.addEventListener('click',e=>e.target.closest?.('button')?.focus({preventScroll:true}),true);
  function pinta(){
    const ahi=box.contains(document.activeElement)?document.activeElement.dataset.k||'':'';if(manda)deja||=ahi;const act=ahi||(manda?'':deja);if(!manda)deja='';   /* un botón apagado pierde el foco: se guarda hasta que vuelve */
    const cab=(txt,sub,cl='',...k)=>h('div',{class:'ter-h '+cl},h('h3',{id:'ter-t'},t('Terraza y tiempo')),h('h4',{},txt),sub&&h('p',{},sub),...k);
    if(!D){cuerpo.replaceChildren(cab(mal||t('Mirando el cielo…'),'','',mal&&h('button',{type:'button','data-k':'otra',onclick:()=>{mal='';pinta();repasa()}},t('Probar otra vez'))));return}
    const L=lista(),F=L.filter(r=>!r.de),mojadas=F.filter(r=>moja(T.get(r.id))),prop=propone(D,mojadas),hay=D.tables.some(x=>x.kind==='terraza'),ciego=F.length>0&&F.every(r=>!T.get(r.id)),n=mojadas.length;
    const txt=n?(n===1?t('Lluvia sobre 1 reserva de terraza'):t('Lluvia sobre {n} reservas de terraza',{n})):!hay||!L.length?t('Nadie ha reservado fuera'):!D.sitio||ciego?t('Tu terraza, sin previsión'):t('Sin lluvia a la vista');
    const sub=!hay?t('En tu plano no hay ninguna zona de terraza. Márcala en «Reservas», en las zonas del plano.'):!D.sitio?t('Falta saber dónde está tu local. Ponlo en «Reservas», en «Latitud» y «Longitud del restaurante».'):!L.length?t('Cuando alguien reserve una mesa de terraza, aquí verás qué tiempo hará a su hora.'):ciego?t('No se ha podido leer la previsión. Las reservas sí están al día.'):t('Los próximos {n} días, mesa a mesa.',{n:DIAS});
    const dias=[...new Set(L.map(r=>r.day))],fu=D.sitio&&W.source(D.sitio.provider);
    cuerpo.replaceChildren(cab(txt,sub,n?'moja':''),h('p',{class:'ter-m',role:'alert'},mal),...dias.map(d=>h('section',{class:'ter-d','aria-label':dia(d)},h('h4',{},dia(d)),h('ul',{},L.filter(r=>r.day===d).map(r=>fila(r,prop))))),
      ...(hay&&D.sinMesa?[h('p',{class:'ter-p'},D.sinMesa===1?t('1 reserva de estos días no tiene mesa puesta: no sabemos si va fuera.'):t('{n} reservas de estos días no tienen mesa puesta: no sabemos si van fuera.',{n:D.sinMesa}))]:[]),
      ...(fu&&L.length?[h('p',{class:'ter-p'},t('Es una previsión: puede cambiar.'),' ',h('a',{href:fu.href,target:'_blank',rel:'noopener noreferrer'},t(fu.text)))]:[]));
    if(act){const q=k=>[...cuerpo.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k&&!x.disabled),id=act.slice(1);(q(act)||q('v'+id)||q('m'+id)||cuerpo.querySelector('button:not([disabled])'))?.focus({preventScroll:true})}
  }
  async function pon(r,n){
    const L=r.reservas.filter(x=>x.fuera||hechas.has(x.id)),M=new Map(r.sitio?await Promise.all(L.map(async x=>[x.id,await Promise.resolve(tiempo(x,r.sitio)).catch(()=>null)])):[]);if(n!==turno)return;
    const k=JSON.stringify([{...r,time:''},[...M]]);if(k===vio)return;vio=k;D=r;T=M;pinta();
  }
  async function repasa(){
    if(manda)return;const n=++turno,r=await call({action:'terraza'}).catch(()=>({}));if(n!==turno||manda)return;if(r.ok)return pon(r,n);
    if(D)return;mal=t(r.status===403||r.reason==='role'?'No tienes acceso a esta parte.':r.reason==='unavailable'||r.reason==='off'?'Aún no está disponible en este entorno.':'No se han podido leer las reservas.');pinta();
  }
  async function mueve(r,a){
    if(manda)return;const n=++turno,vuelve=!!r.de;manda=r.id;mal='';pinta();const x=await call({action:'terraza-mueve',id:r.id,de:r.table,a}).catch(()=>({}));manda='';vio='';
    if(x.ok){if(vuelve)hechas.delete(r.id);else hechas.set(r.id,{r,de:r.table,a});otra.delete(r.id)}else mal=falla(x);
    if(x.reservas)await pon({...x,ok:true},n);if(!x.reservas||!x.ok)pinta();if(x.ok)di(t('{g}: ahora en {m}.',{g:quien(r),m:nom(a)}));
  }
  I.onChange(()=>pinta());pinta();await repasa();return {box,repasa};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-terraza-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'ter-t'});panel.append(sec);
  /* ni las reservas ni el tiempo se piden hasta que se mira esta parte */
  let m=null,visto=false;new IntersectionObserver(async e=>{const v=e.some(x=>x.isIntersecting),entra=v&&!visto;visto=v;if(!entra)return;if(m)(await m).repasa();else m=mountTerraza(sec,{call})}).observe(Object.assign(sec,{style:'min-height:60px'}));
  const reloj=setInterval(async()=>{if(!sec.isConnected&&!document.getElementById('studio'))return clearInterval(reloj);if(m&&visto&&!document.hidden&&sec.isConnected)(await m).repasa()},60000);return {box:sec};
}
