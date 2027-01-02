/* F54 · Studio · Tus locales (2/1/2027, dormida con LOCALES_TEST). Sale al entrar en el Studio, encima de «Tus restaurantes», y al elegir local en el móvil.
   Una calle: cada local es su fachada, con el toldo de su color. Si está abierto, hay luz dentro. Nunca se suma un local con otro.
   Las cuentas son las de commerce/locales.mjs. Ver docs/TUS-LOCALES.md */
import {EN} from './locales-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href,U=':is(#restaurant-cloud-dialog,body) .loc',SERIF='"Playfair Display",Georgia,serif';
const TOLDOS=['#7c2d24','#1f5a46','#27496b','#8a5a12','#5b3a63','#3f4a2a'];
const CSS=`${U}{--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;display:block;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box;max-width:none}${U} :is(h3,h4,h5,p,ul,li,div,section,article,table,caption,th,td){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:0;text-transform:none;min-width:0}${U} :is(p,li,span,b,th,td,caption){font-family:inherit;font-size:inherit;line-height:inherit;text-align:left}
${U} h3{font:400 clamp(28px,7.6cqi,44px)/1.1 ${SERIF};text-wrap:balance;overflow-wrap:anywhere}${U} h3.no{color:#9b1c17}${U} h3+p{margin-top:8px;color:var(--suave)}${U} :is(a,button){font-family:inherit;letter-spacing:0;text-transform:none}${U} :is(a,button):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
${U} .loc-calle{display:grid;grid-template-columns:minmax(0,1fr);gap:28px 0;margin-top:22px}${U} .loc-l{display:grid;grid-template-rows:auto 1fr}
${U} .loc-f{position:relative;background:url("${A('taller-animaciones/pared-cal.webp')}") center/520px;border-bottom:12px solid #8b8579;box-shadow:inset 0 0 0 1px #0002}${U} .noche .loc-f{background-color:#6d6a72;background-blend-mode:multiply}
${U} .loc-n{display:flex;align-items:center;justify-content:center;min-height:82px;padding:16px 16px 12px}${U} .loc-n h4{padding:5px 18px 8px;background:#1d1b17;color:#fff8e6;font:400 24px/1.15 ${SERIF};text-align:center;overflow-wrap:anywhere;text-wrap:balance;box-shadow:0 2px 5px #0005}
${U} .loc-t{position:relative;z-index:1;display:block;width:calc(100% - 20px);height:38px;margin:0 10px;filter:drop-shadow(0 7px 5px #0006)}
${U} .loc-d .g+.loc-s,${U} .loc-s+.loc-s{margin-top:-8px}${U} .loc-e{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 74px;gap:12px;height:148px;margin-top:-10px;padding:0 24px}${U} .loc-v{position:relative;overflow:hidden;margin-bottom:22px;border:5px solid #2b2721;background:#14110e url("${A('casa-abierta/sala-noche.webp')}") 42% 62%/auto 190%}${U} .loc-p{position:relative;border:5px solid #2b2721;border-bottom:0;background:#14110e url("${A('casa-abierta/sala-noche.webp')}") 78% 60%/auto 240%}
${U} .loc-v::after{content:"";position:absolute;inset:0;background:linear-gradient(#2b2721,#2b2721) 50% 0/4px 100% no-repeat,linear-gradient(115deg,#fff0 42%,#ffffff26 43% 52%,#fff0 53%)}${U} .abierto :is(.loc-v,.loc-p){filter:brightness(1.45) saturate(1.1);box-shadow:0 0 26px #ffcf7a99}${U} .cerrado :is(.loc-v,.loc-p){background-image:linear-gradient(#10161eda,#10161eda),url("${A('casa-abierta/sala-noche.webp')}");background-size:auto,auto 190%}${U} .cerrado .loc-p{background:linear-gradient(90deg,#0000 0 78%,#d2b06a 78% 84%,#0000 84%) 0 62%/100% 7px no-repeat,repeating-linear-gradient(#3a2c20 0 34px,#2a1f16 34px 37px)}
${U} .loc-d{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:16px 18px 18px;background:#fffdf8;border:1px solid var(--linea);border-top:0}${U} .loc-d>p b{font-weight:600}${U} .loc-d .g{display:flex;align-items:baseline;gap:10px}${U} .loc-d .g b{font:400 40px/1 ${SERIF};font-variant-numeric:lining-nums}${U} .loc-s{color:var(--suave)}
${U} .loc-a{display:grid;gap:8px;width:100%}${U} .loc-a li{padding:9px 12px;border-left:5px solid #b9ae98;background:#f3eee2}${U} .loc-a .ya{border-color:#9b1c17;background:#fbe9e6;font-weight:600}
${U} .loc-b{display:inline-flex;align-items:center;min-height:46px;margin-top:auto;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;box-shadow:none;color:var(--tinta);font-weight:600;font-size:16px;line-height:1.2;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}${U} .urge .loc-b{background:var(--tinta);color:#fff}
${U} .loc-w{margin-top:36px}${U} .loc-w h4{font:400 27px/1.15 ${SERIF}}${U} .loc-w>p{margin-top:6px;color:var(--suave)}${U} .loc-w section{margin-top:18px;border-top:1px solid var(--linea);padding-top:12px}${U} .loc-w h5{font:400 20px/1.25 ${SERIF};overflow-wrap:anywhere}
${U} .loc-x{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:8px}${U} .loc-x li{display:grid;grid-template-rows:54px auto auto;text-align:center;justify-items:center}${U} .loc-x i{align-self:end;display:block;width:min(100%,40px);height:var(--h);min-height:2px;background:var(--c)}${U} .loc-x b{font-weight:600;font-variant-numeric:tabular-nums}${U} .loc-x span{font-size:14px;color:var(--suave)}
${U} .loc-z{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;margin-top:24px;color:var(--suave)}${U} .loc-m{padding:14px 16px;background:#fbe9e6;color:#8b1b16}${U} .loc-m+.loc-b{margin-top:12px}
@container(min-width:660px){${U} .loc-calle{grid-template-columns:repeat(2,minmax(0,1fr))}${U} .loc-w section{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:24px;align-items:center}}
@container(min-width:980px){${U} .loc-calle.tres{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(prefers-reduced-motion:no-preference){${U}.luz .abierto :is(.loc-v,.loc-p){animation:loc-luz .9s ease-out both}@keyframes loc-luz{from{filter:brightness(.35)}}}
@media(forced-colors:active){${U} :is(.loc-f,.loc-v,.loc-p,.loc-x i,.loc-t){forced-color-adjust:none}${U} .loc-a .ya{outline:2px solid}}`;
const N='http://www.w3.org/2000/svg',toldo=c=>{const s=document.createElementNS(N,'svg');for(const [k,v] of [['viewBox','0 0 320 38'],['preserveAspectRatio','none'],['class','loc-t'],['aria-hidden','true']])s.setAttribute(k,v);
  for(let i=0;i<10;i++){const p=document.createElementNS(N,'path'),x=i*32;p.setAttribute('d',`M${x} 0h32v26a16 12 0 0 1-32 0z`);p.setAttribute('fill',i%2?'#fbf4e4':c);s.append(p)}
  const r=document.createElementNS(N,'rect');for(const [k,v] of [['width',320],['height',5],['fill','#0003']])r.setAttribute(k,v);s.append(r);return s};

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'locales-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

/* abrir(id): → href, o una función que lo abre. Devuelve {quita} */
export async function mountLocales(host,{call,abrir,cada=60000}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('loc-css'))document.head.append(h('link',{rel:'stylesheet',href:new URL('./assets/fuentes/css/fiesta.css',import.meta.url).href}),h('style',{id:'loc-css'},CSS));
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'loc','data-locales-panel':''},cuerpo,voz);host.append(box);
  let D=null,mal='',viejo=false,dicho='',pide=null,encendida=false;
  const loc=()=>I.lang()==='en'?'en-GB':'es-ES',dia=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString(loc(),{timeZone:'UTC',...o}),
    /* «a las 21:00», «a la 1:00» */
    las=x=>(I.lang()==='en'?'':/^1:/.test(x)?'la ':'las ')+x,tono=(l,i)=>l.tono||TOLDOS[i%TOLDOS.length];
  function puerta(l){const p=l.puerta;if(!p)return t('Sin horario en su web');if(p.siempre)return t('Abierto a todas horas');if(p.abierto)return t('Abierto hasta {h}',{h:las(p.hasta)});if(!p.abre)return t('Cerrado esta semana');
    const h=las(p.abre.hora);return p.abre.dias===0?t('Cerrado. Abre a {h}',{h}):p.abre.dias===1?t('Cerrado. Abre mañana a {h}',{h}):t('Cerrado. Abre el {d} a {h}',{h,d:dia(new Date(Date.parse(l.fecha+'T12:00:00Z')+p.abre.dias*864e5).toISOString().slice(0,10),{weekday:'long'})})}
  const aviso=a=>({llaman:()=>[t(a.n===1?'Una mesa está llamando':'{n} mesas están llamando',{n:a.n}),a.min>0?t(a.n===1?', desde hace {m} min':'. La que más espera, {m} min',{m:a.min}):''].join(''),tarde:()=>t(a.n===1?'Un pedido va tarde':'{n} pedidos van tarde',{n:a.n}),confirmar:()=>t(a.n===1?'Una reserva por confirmar':'{n} reservas por confirmar',{n:a.n}),sinweb:()=>t('Su web no está publicada'),cambios:()=>t('Hay cambios sin publicar')})[a.clase]();
  function local(l,i){
    const x=abrir(l.id),txt=t('Abrir {x}',{x:l.nombre});
    return h('article',{class:`loc-l ${l.puerta?.abierto?'abierto':'cerrado'}${l.noche?' noche':''}${l.urge?' urge':''}`,'data-local':l.id},
      h('div',{class:'loc-f'},h('div',{class:'loc-n'},h('h4',{},l.nombre)),toldo(tono(l,i)),h('div',{class:'loc-e','aria-hidden':'true'},h('span',{class:'loc-v'}),h('span',{class:'loc-p'}))),
      h('div',{class:'loc-d'},h('p',{},h('b',{},puerta(l))),
        l.avisos.length?h('ul',{class:'loc-a'},l.avisos.map(a=>h('li',{class:['llaman','tarde','confirmar'].includes(a.clase)?'ya':null},aviso(a)))):null,
        l.gente?h('p',{class:'g'},h('b',{},String(l.gente)),h('span',{},t(l.gente===1?'persona con reserva hoy':'personas con reserva hoy'))):h('p',{},t('Nadie con reserva hoy.')),
        l.faltan&&l.faltan!==l.gente?h('p',{class:'loc-s'},t(l.faltan===1?'Falta 1 por llegar.':'Faltan {n} por llegar.',{n:l.faltan})):null,
        l.llega?h('p',{class:'loc-s'},t(l.llega.n===1?'A {h} llega 1 persona.':'A {h} llegan {n} personas.',{h:las(l.llega.h),n:l.llega.n})):null,
        l.pedidos?h('p',{class:'loc-s'},t(l.pedidos===1?'1 pedido en marcha.':'{n} pedidos en marcha.',{n:l.pedidos})):null,
        typeof x==='string'?h('a',{class:'loc-b',href:x,'data-k':l.id},txt):h('button',{type:'button',class:'loc-b','data-k':l.id,onclick:x},txt)));
  }
  const semana=()=>h('div',{class:'loc-w'},h('h4',{},t('Los próximos siete días')),h('p',{},t('Personas con reserva. Cada local tiene su propia escala.')),
    D.locales.map((l,i)=>{const top=Math.max(1,...l.dias.map(d=>d.n));return h('section',{style:`--c:${tono(l,i)}`},h('h5',{},l.nombre),h('ul',{class:'loc-x'},l.dias.map(d=>h('li',{'aria-label':`${dia(d.d,{weekday:'long',day:'numeric'})}: ${t(d.n===1?'{n} persona':'{n} personas',{n:d.n})}`},h('i',{'aria-hidden':'true',style:`--h:${Math.round(d.n/top*50)}px`}),h('b',{'aria-hidden':'true'},String(d.n)),h('span',{'aria-hidden':'true'},dia(d.d,{weekday:'short'}).replace('.',''))))))}));
  const lema=()=>{const u=D.locales.filter(l=>l.urge);return u.length===1?t('{x} te necesita.',{x:u[0].nombre}):u.length?t('{n} locales te necesitan.',{n:u.length}):t('Todo en calma en tus locales.')};
  function pinta(){
    if(box.matches(':active'))return void setTimeout(pinta,400);   /* no se cambia nada bajo el dedo */
    if(D&&!encendida){encendida=true;box.classList.add('luz');setTimeout(()=>box.classList.remove('luz'),1500)}   /* la luz se enciende al llegar, no cada minuto */
    const k=document.activeElement?.closest?.('.loc')===box?document.activeElement.dataset.k:'';
    if(!D)cuerpo.replaceChildren(h('p',mal?{class:'loc-m',role:'alert'}:{class:'loc-s'},t(mal||'Mirando tus locales…')),mal==='No se ha podido mirar cómo están.'?h('button',{type:'button',class:'loc-b','data-k':'otra',onclick:lee},t('Probar otra vez')):'');
    else{
      const u=D.locales.some(l=>l.urge),hora=new Date(D.visto).toLocaleTimeString(loc(),{hour:'numeric',minute:'2-digit'});const hl=las(hora);
      cuerpo.replaceChildren(h('h3',{class:u?'no':null},lema()),h('p',{},viejo?t('Sin conexión. Esto es de {h}.',{h:hl}):t('Visto a {h}. Se mira solo cada minuto.',{h:hl})),h('div',{class:'loc-calle'+(D.locales.length>2&&D.locales.length!==4?' tres':'')},D.locales.map(local)),semana(),
        h('div',{class:'loc-z'},D.faltan>0?h('p',{},t(D.faltan===1?'Hay un local más que no sale aquí.':'Hay {n} locales más que no salen aquí.',{n:D.faltan})):null,h('button',{type:'button',class:'loc-b','data-k':'mira',onclick:lee},t('Mirar ahora'))));
      if(lema()!==dicho){dicho=lema();voz.textContent=dicho}
    }
    if(k)cuerpo.querySelector(`[data-k="${CSS_(k)}"]`)?.focus({preventScroll:true});
  }
  const CSS_=x=>window.CSS.escape(x);
  const lee=()=>pide||=(async()=>{try{
      const r=await call();if(r?.ok){D={...r,visto:Date.now()};viejo=false;mal=''}
      else if(r?.reason==='session'||r?.reason==='locales'){D=null;mal=r.reason==='session'?'Tu sesión ha caducado. Vuelve a entrar.':'Aún no está disponible en este entorno.'}
      else throw new Error(r?.reason||'red');
    }catch(e){if(D)viejo=true;else mal=e.message==='unavailable'?'Aún no está disponible en este entorno.':'No se ha podido mirar cómo están.'}finally{pide=null}pinta()})();
  pinta();await lee();
  let visto=false;const reloj=setInterval(()=>{if(box.isConnected)visto=true;else if(visto)return quita();if(!document.hidden&&D)lee()},cada),vuelve=()=>{if(!document.hidden&&D&&Date.now()-D.visto>cada)lee()};document.addEventListener('visibilitychange',vuelve);I.onChange(pinta);
  function quita(){clearInterval(reloj);document.removeEventListener('visibilitychange',vuelve);box.remove()}
  return {quita,lee,box};
}
/* Dentro del Studio: solo para quien es dueño de dos locales o más, y solo si alguno la tiene encendida. A los demás no les sale nada */
export async function mount(host,{token,ids,abrir}){
  if(ids.length<2)return null;const on=await Promise.all(ids.slice(0,24).map(id=>enabled({projectId:id}))),id=ids[on.indexOf(true)];if(!id)return null;
  const pide=async()=>{const r=await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({action:'locales',restaurantId:id})});return r.json()};
  let primera=pide();const r=await primera.catch(()=>null);if(r&&(r.reason==='locales'||r.ok&&r.locales.length+r.faltan<2))return null;
  return mountLocales(host,{abrir,call:()=>{const p=primera||pide();primera=null;return p}});
}
/* Encima de la lista de siempre si llega a tiempo; si tarda, debajo: lo que ya se ve no se mueve bajo el dedo. pon(sitio) recibe 'antes' o 'despues' */
export async function junto(pon,opciones,ms=2500){
  const host=h('div',{class:'loc-sitio'}),listo=mount(host,opciones).catch(()=>null);let tarde=false;
  const m=await Promise.race([listo,new Promise(ok=>setTimeout(()=>{tarde=true;ok(null)},ms))]);
  if(m){pon(host,'antes');return}
  if(tarde)listo.then(x=>{if(x)pon(host,'despues')});
}
