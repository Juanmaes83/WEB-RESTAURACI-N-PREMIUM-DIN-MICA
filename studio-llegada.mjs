/* F23 · Studio · Mesa al llegar (1/1/2027, dormido con MESA_AL_LLEGAR_TEST). En «El día a día › Reservas», y en el móvil de dueño, encargado y atención.
   La sala vista desde arriba, con su plano de verdad. Mesa con gente: mantel y vela encendida. Mesa libre: madera y vela apagada.
   Se toca a quien llega, se iluminan las mesas donde cabe y se confirma. Quien manda es la base. Ver docs/MESA-AL-LLEGAR.md */
import {TOPE_GENTE,MINUTOS,clave,estados,sugiere,faltan} from './commerce/llegada.mjs';
import {EN} from './llegada-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/'+p,import.meta.url).href,G='biblioteca/momentos-horas-grupos/',SUELO={terraza:G+'suelo-jardin.webp',reservado:G+'suelo-salon.webp'};
const U=':is(#studio,body) .lle',SERIF='var(--serif,"Playfair Display",Georgia,serif)';
const CSS=`${U}{--luz:#f0b35a;--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;--noche:#16100a;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box}${U} :is(section,h4,h5,p,ul,li){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:normal;text-transform:none;min-width:0}
${U} .lle-t{font:400 clamp(27px,7.4cqi,38px)/1.1 ${SERIF};text-wrap:balance}${U} .lle-in{margin-top:8px;max-width:62ch;color:var(--suave)}${U} .lle-n{font-size:15px;color:var(--suave);max-width:62ch}
${U} button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;color:var(--tinta);font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer}${U} button:focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
${U} .lle-dos{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;margin-top:20px}${U} .lle-g+.lle-g{margin-top:22px}${U} .lle-g h5{font:400 22px/1.2 ${SERIF};padding-bottom:8px;border-bottom:1px solid var(--tinta)}${U} .lle-g h5 span{font:600 15px/1.3 "DM Sans","Instrument Sans",system-ui,sans-serif;color:var(--suave);margin-left:8px;font-variant-numeric:lining-nums}
${U} .lle-l button{display:grid;grid-template-columns:66px minmax(0,1fr);gap:2px 12px;justify-content:stretch;justify-items:start;align-items:baseline;width:100%;padding:12px 10px 12px 8px;border:0;border-bottom:1px solid var(--linea);text-align:left;font-weight:400;line-height:1.35}${U} .lle-l button:hover{background:#f6efdf}${U} .lle-l button[aria-pressed=true]{background:var(--tinta);color:#fffdf8}
${U} .lle-l :is(b,i,small){min-width:0;overflow-wrap:anywhere;font-style:normal;color:inherit}${U} .lle-l i{white-space:nowrap;font:400 21px/1.2 ${SERIF};font-variant-numeric:lining-nums tabular-nums}${U} .lle-l b{font-weight:600;font-size:17px}${U} .lle-l small{grid-column:2;font-size:15px;color:var(--suave)}${U} .lle-l small.tarde{color:#8a3b12;font-weight:600}${U} .lle-l button[aria-pressed=true] small{color:#e5dccb}
${U} .lle-v{position:relative;overflow:auto hidden;background:var(--noche);scrollbar-width:thin;scrollbar-color:#8d7a5c var(--noche);overscroll-behavior-x:contain}${U} .lle-v:focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
${U} .lle-s,${U} .lle-s *{max-width:none}${U} .lle-s{position:relative;isolation:isolate;overflow:hidden;margin:auto}${U} .lle-z{position:absolute;z-index:0;background:#2a1c10 center/cover;box-shadow:inset 0 0 0 1px #00000080,inset 0 0 calc(var(--u)*9) #000000b3}${U} .lle-z::before{content:"";position:absolute;inset:0;background:#120a04a8}${U} .lle-z.r,${U} .lle-z.r::before{border-radius:50%}${U} .lle-z p{position:absolute;left:10px;top:7px;font:400 18px/1.2 ${SERIF};color:#fff6e6;text-shadow:0 1px 3px #000}
${U} .lle-f{position:absolute;z-index:1;display:grid;place-items:center;font-weight:600;font-size:14px;line-height:1.1;color:#f3e9d8;background:#0c0805d9;white-space:nowrap}${U} .lle-f.window{background:#cfe0ea8c}${U} .lle-f.plant{border-radius:50%;background:radial-gradient(#6f8f4e,#2f4a24)}${U} .lle-f.label{background:none}
${U} .lle-silla{position:absolute;z-index:1;pointer-events:none;translate:-50% -50%;filter:drop-shadow(1px 3px 3px #000a) brightness(.72)}${U} .lle-silla.on{filter:drop-shadow(1px 3px 3px #000a)}
${U} .lle-m{position:absolute;z-index:2;display:grid;align-content:center;justify-items:center;gap:0;min-width:0;min-height:0;padding:0;border:0;color:#fff6e6;background:#3d2716 center/180% url("${A('momentos/mesa.webp')}");box-shadow:0 5px 12px #000b,inset 0 0 0 100px #1e0f05a6,inset 0 0 0 101px #fff3;font-variant-numeric:lining-nums tabular-nums}${U} .lle-m.r{border-radius:50%}
${U} .lle-m b{font:400 clamp(18px,calc(var(--u)*3),30px)/1 ${SERIF};color:inherit}${U} .lle-m.larga b{font-size:clamp(16px,calc(var(--u)*2.2),24px)}${U} .lle-m span{margin-top:3px;font-size:14px;font-weight:600;line-height:1;white-space:nowrap;color:inherit}
${U} .lle-m.ocupada{color:#1d1b17;background:#f4ecdd;box-shadow:0 5px 12px #000b,inset 0 0 calc(var(--u)*2) #c0904c8c,0 0 calc(var(--u)*5) calc(var(--u)*.8) #ff9a3c94}${U} .lle-m .vela{position:absolute;width:22px;height:22px;right:-3px;top:-5px;pointer-events:none;filter:brightness(.55) saturate(.5)}${U} .lle-m.ocupada .vela{width:30px;height:30px;right:-7px;top:-9px;filter:drop-shadow(0 0 7px #ffb45c)}
${U} .lle-m.pronto span,${U} .lle-m.apartada span{padding:2px 5px;background:#fff6e6;color:#1d1b17}${U} .lle-m.avisa::after{content:"!";position:absolute;left:-7px;top:-7px;width:22px;height:22px;border-radius:50%;background:#9b1c1c;color:#fff;font-size:15px;line-height:22px;text-align:center}
${U} .busca .lle-m:not(.vale){filter:brightness(.45) saturate(.7)}${U} .busca .lle-m.vale{outline:2px solid #ffe0ad;outline-offset:2px}${U} .busca .lle-m.pronto.vale{outline-style:dashed}${U} .lle-s .lle-m.ya{filter:none;outline:4px solid var(--luz);outline-offset:3px;z-index:3}${U} .lle-s .lle-m:focus-visible{outline:4px solid #fff;outline-offset:3px;filter:none;z-index:4}
${U} .lle-k{display:flex;flex-wrap:wrap;gap:6px 18px;padding-top:10px;font-size:15px;color:var(--suave)}${U} .lle-k li{display:flex;gap:7px;align-items:center}${U} .lle-k i{width:16px;height:16px;border-radius:50%;background:#4b301b;box-shadow:inset 0 0 0 1px #0006}${U} .lle-k .o{background:#fbf3e3;box-shadow:0 0 0 1px #8d7a5c,0 0 7px 2px #f59a3c}${U} .lle-k .p{background:#4b301b;outline:2px dashed #7a4a08;outline-offset:1px}
${U} .lle-b{position:sticky;bottom:var(--pie,var(--nav,0px));z-index:5;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin-top:14px;padding:12px 14px;background:var(--noche);color:#fffdf8}${U} .lle-b>p{flex:1 1 200px;font-size:16px;line-height:1.35;font-weight:600;overflow-wrap:anywhere}${U} .lle-b p small{display:block;font-size:15px;font-weight:400;color:#e5dccb}
${U} .lle-o{display:flex;flex-wrap:wrap;gap:8px;align-items:center}${U} .lle-b button{border-color:#fffdf8;color:#fffdf8;overflow-wrap:anywhere}${U} .lle-b button:hover{background:#ffffff26}${U} .lle-b button.ok{background:var(--luz);border-color:var(--luz);color:#1d1b17}${U} .lle-b button:focus-visible{outline-color:#fff}${U} .lle-b button[disabled]{opacity:.55;cursor:default}
${U} .lle-c{display:flex;align-items:center}${U} .lle-c button{width:44px;padding:0;font-size:22px}${U} .lle-c output{min-width:46px;text-align:center;font:400 24px/1 ${SERIF};font-variant-numeric:lining-nums tabular-nums;color:#fffdf8}
@container(min-width:900px){${U} .lle-dos{grid-template-columns:minmax(270px,330px) minmax(0,1fr);gap:32px;align-items:start}}
@media(prefers-reduced-motion:no-preference){${U} .lle-m{transition:filter .25s,background-color .8s,box-shadow .8s}${U} .busca .lle-m.ya{animation:lle-late 1.6s ease-in-out infinite}@keyframes lle-late{50%{outline-offset:7px}}}
@media(forced-colors:active){${U} .lle-m{border:2px solid}${U} .lle-m.ocupada{border-style:double;border-width:5px}${U} .lle-l button[aria-pressed=true]{outline:3px solid}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'llegada-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

export async function mountLlegada(host,{call,cambia=null}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('lle-css'))document.head.append(h('style',{id:'lle-css'},CSS));
  const live=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'lle','data-llegada-panel':''},cuerpo,live);host.append(box);
  /* quien: a quién se le busca sitio · mesa: la elegida · ida: preguntando si ya se fueron */
  let state='wait',D=null,leido=0,quien=null,mesa='',amano=false,ida=false,nota='',manda=false,ancho=0,movido=0;   /* amano: la mesa la ha tocado la persona; si no, sigue a la recomendada */
  const di=x=>{live.textContent='';requestAnimationFrame(()=>{live.textContent=x})},gente=n=>n===1?t('1 persona'):t('{n} personas',{n}),nom=x=>/^\d+$/.test(x)?t('Mesa {t}',{t:x}):x,quienEs=x=>x.guest==='Sin reserva'||!x.guest?t('Sin reserva'):x.guest;
  const ya=()=>Date.parse(D.now)+(Date.now()-leido),min=iso=>Math.max(0,Math.round((ya()-Date.parse(iso))/6e4)),T=id=>D.tables.find(x=>x.id===id),sentado=m=>D.sentados.find(s=>clave(s.table)===clave(m.name)),sueltos=()=>D.sentados.filter(s=>!D.tables.some(m=>clave(m.name)===clave(s.table)));
  const mismo=(k,x)=>quien?.kind===k&&quien.id===x.id;

  function elige(q){quien=q;amano=false;ida=false;nota='';mesa=q?sugiere(D,q)||'':'';pinta();if(q){const m=mesa&&T(mesa);di(`${quienEs(q)} · ${gente(q.party)}. ${m?nom(m.name)+', '+t('recomendada'):t('No hay ninguna mesa libre donde quepan.')}`);mira(true)}}
  /* lleva la vista a la sala y a la mesa elegida */
  function mira(baja){const v=cuerpo.querySelector('.lle-v'),b=v?.querySelector('.ya');if(!v)return;movido=Date.now();const calma=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';if(b)v.scrollTo({left:b.offsetLeft+b.offsetWidth/2-v.clientWidth/2,behavior:calma});
    if(baja){const s=box.closest('#studio-scroll'),r=v.getBoundingClientRect(),a=s?s.getBoundingClientRect().top:0,f=s?s.getBoundingClientRect().bottom:innerHeight;if(r.top<a||r.bottom>f-90)(s||window).scrollBy({top:r.top-a-72,behavior:calma})}}

  function fila(k,x){
    const hora=k==='espera'?`${min(x.at)}′`:k==='mover'?'':x.time,f=k==='reserva'?-faltan(x,D.aqui):0;
    return h('li',{},h('button',{type:'button','data-k':`${k}:${x.id}`,'aria-pressed':String(mismo(k,x)),onclick:()=>elige(mismo(k,x)?null:{...x,kind:k})},h('i',{},hora||'·'),h('b',{},quienEs(x)),h('small',{},[gente(x.party),x.table&&nom(x.table),k==='espera'&&t('Desde hace {n} min',{n:min(x.at)}),x.status==='pending'&&t('Sin confirmar'),x.status==='offered'&&t('Con mesa ofrecida'),x.status==='coming'&&t('Viene a la mesa')].filter(Boolean).join(' · ')),f>=10&&h('small',{class:'tarde'},t('Llega {n} min tarde',{n:f})),x.notes&&h('small',{},x.notes)));
  }
  const grupo=(titulo,k,l)=>l.length?h('section',{class:'lle-g'},h('h5',{},t(titulo),h('span',{},String(l.length))),h('ul',{class:'lle-l'},l.map(x=>fila(k,x)))):null;

  function sillas(m,u,on){
    const n=Math.min(16,m.max||0),s=Math.max(3.1,Math.min(4.6,n>6?3.7:4.4)),L=[],cx=m.x+m.w/2,cy=m.y+m.h/2;if(!n)return L;
    const pon=(x,y,g)=>L.push(h('img',{class:'lle-silla'+(on?' on':''),src:A(G+'cenital-silla.webp'),alt:'','aria-hidden':'true',style:`left:${x*u}px;top:${y*u}px;width:${s*u}px;rotate:${g}deg`}));
    if(m.shape==='round')for(let i=0;i<n;i++){const a=i/n*2*Math.PI-Math.PI/2;pon(cx+Math.cos(a)*(m.w/2+s*.2),cy+Math.sin(a)*(m.h/2+s*.2),a*180/Math.PI-90)}
    else{const ar=Math.ceil(n/2);for(let i=0;i<n;i++){const top=i<ar,c=top?ar:n-ar,j=top?i:i-ar;pon(m.x+m.w*(j+.5)/c,top?m.y-s*.2:m.y+m.h+s*.2,top?180:0)}}
    return L;
  }
  /* en la mesa va su número; si otra de la misma zona tiene el mismo («Mesa 1» y «Terraza 1» sin plano), lleva delante su inicial */
  function numero(m){const n=x=>/(\d+)$/.exec(x.name)?.[1],k=n(m);return k&&!/^(mesa )?\d+$/i.test(m.name.trim())&&D.tables.some(x=>x!==m&&x.zone===m.zone&&n(x)===k)?m.name.trim()[0].toUpperCase()+k:k}
  function plano(E){
    const P=D.plan,cab=Math.max(260,(cuerpo.querySelector('.lle-v')||box).clientWidth||320),menor=Math.min(...D.tables.map(m=>Math.min(m.w,m.h))),u=Math.max(Math.min(cab/P.width,P.zones.length?99:13),54/menor),W=Math.round(P.width*u),H=Math.round(P.height*u);ancho=box.clientWidth;
    const S=h('div',{class:'lle-s'+(quien?' busca':''),style:`--u:${u}px;width:${W}px;height:${H}px`}),z=P.zones.length?P.zones:[{x:0,y:0,w:P.width,h:P.height,name:'',kind:'sala'}];
    const abajo=Math.max(...z.map(q=>q.y+q.h));if(P.zones.length&&D.tables.some(m=>!m.zone))z.push({x:0,y:abajo,w:P.width,h:P.height-abajo,name:t('Otras mesas'),kind:'sala'});
    for(const q of z)S.append(h('div',{class:'lle-z'+(q.shape==='round'?' r':''),style:`left:${q.x*u}px;top:${q.y*u}px;width:${q.w*u}px;height:${q.h*u}px;background-image:url("${A(SUELO[q.kind]||G+'suelo-comedor.webp')}")`},q.name&&h('p',{},q.name)));
    for(const f of P.features)S.append(h('div',{class:'lle-f '+f.type,style:`left:${f.x*u}px;top:${f.y*u}px;width:${f.w*u}px;height:${f.h*u}px`},['bar','kitchen','door','label'].includes(f.type)?f.label:''));
    /* en orden de lectura: el teclado recorre la sala de arriba abajo */
    for(const m of [...D.tables].sort((a,b)=>a.y-b.y||a.x-b.x)){
      const e=E.get(m.id),on=e.que==='ocupada',vale=quien&&!on&&e.que!=='apartada'&&e.cabe,num=numero(m),w=Math.max(44,m.w*u),q=e.de&&quienEs(e.de);
      const dice=[nom(m.name),on?t('{q}, {g}, desde hace {n} min',{q,g:gente(e.de.party),n:min(e.de.since)}):e.que==='apartada'?t('ofrecida a {q}',{q}):e.que==='pronto'?t('la espera {q} a las {h}',{q,h:e.de.time}):t('libre'),!on&&m.max&&t('hasta {n} personas',{n:m.max}),quien&&!on&&!e.cabe&&t('no caben {n}',{n:quien.party}),e.avisa&&t(e.avisa==='cuenta'?'pide la cuenta':'llama al camarero'),quien&&m.id===sugiere(D,quien)&&t('recomendada')].filter(Boolean).join(', ');
      S.append(...sillas(m,u,on),h('button',{type:'button','data-k':'mesa:'+m.id,class:['lle-m',e.que,m.shape==='round'&&'r',!num&&'larga',vale&&'vale',m.id===mesa&&'ya',e.avisa&&'avisa'].filter(Boolean).join(' '),'aria-label':dice,'aria-pressed':String(m.id===mesa),style:`left:${m.x*u}px;top:${m.y*u}px;width:${w}px;height:${Math.max(44,m.h*u)}px`,onclick:()=>toca(m,e)},
        h('b',{},num||(w<90?m.name.slice(0,3)+'.':m.name)),h('span',{},on?min(e.de.since)+'′':e.que==='pronto'?e.de.time:e.que==='apartada'?'···':m.max?'× '+m.max:''),h('img',{class:'vela',src:A(G+(on?'cenital-vela-encendida.webp':'cenital-vela-apagada.webp')),alt:''})));
    }
    return h('div',{class:'lle-v',role:'group','aria-label':t('La sala, vista desde arriba'),tabindex:W>cab+1?'0':null},S);
  }
  function toca(m,e){nota='';ida=false;if(quien&&e.que==='ocupada'&&!(quien.kind==='mover'&&sentado(m)?.id===quien.id)){quien=null}amano=true;mesa=mesa===m.id&&!quien?'':m.id;if(!quien&&mesa&&e.que!=='ocupada')quien={kind:'nuevo',id:'',guest:'',party:Math.min(2,m.max||2)};pinta();di(cuerpo.querySelector('.lle-b>p')?.textContent||'')}

  function barra(E){
    const m=mesa&&T(mesa),e=m&&E.get(m.id),B=(k,x,f,o={})=>h('button',{type:'button','data-k':k,disabled:manda,onclick:f,...o},x),deja=B('deja',t('Dejarlo'),()=>{const k=quien?.kind;const id=quien?.id;quien=null;mesa='';nota='';pinta();cuerpo.querySelector(`[data-k="${k}:${id}"]`)?.focus({preventScroll:true})});
    const p=(a,b)=>h('p',{},a,b&&h('small',{},b));let txt,ops;
    if(quien){
      const q=quienEs(quien),nuevo=quien.kind==='nuevo',gris=nota||(!m?sugiere(D,quien)?t('Elige su mesa'):t('No hay ninguna mesa libre donde quepan.'):[!e.cabe&&t('No caben en {t}: es para {n}.',{t:nom(m.name),n:m.max}),e.que==='pronto'&&t('{t} la espera {q} a las {h}. Si la das, {q} se queda sin mesa puesta.',{t:nom(m.name),q:quienEs(e.de),h:e.de.time})].filter(Boolean).join(' '));
      const suya=m&&quien.kind==='mover'&&sentado(m)?.id===quien.id,sienta=m&&!suya&&['libre','pronto'].includes(e.que)&&B('sienta',manda?t('Sentando…'):e.que==='pronto'?t('Darla igualmente'):!e.cabe?t('Sentarlos igualmente'):t(quien.kind==='mover'?'Pasar a {t}':'Sentar en {t}',{t:nom(m.name)}),()=>sentar(m,e.que==='pronto'),{class:'ok'});
      txt=p(manda?t('Sentando…'):`${q} · ${gente(quien.party)}`,gris||(suya?t('Elige su mesa'):''));
      const mas=(d,l)=>B(d<0?'menos':'mas',d<0?'−':'+',()=>{quien.party=Math.min(TOPE_GENTE,Math.max(1,quien.party+d));const a=mesa&&estados(D,quien).get(mesa);if(!amano||!a||!a.cabe||a.que!=='libre')mesa=sugiere(D,quien)||'';nota='';pinta();mira();di(cuerpo.querySelector('.lle-b>p')?.textContent||'')},{'aria-label':t(l),disabled:manda||(d<0?quien.party<=1:quien.party>=TOPE_GENTE)});
      ops=[nuevo&&h('div',{class:'lle-c',role:'group','aria-label':t('Cuántos son')},mas(-1,'Una persona menos'),h('output',{},String(quien.party)),mas(1,'Una persona más')),sienta,deja];
    }else if(m&&e.que==='ocupada'){
      const s=e.de;txt=p(`${nom(m.name)} · ${quienEs(s)}`,nota||(ida?t('¿Ya se han ido? La mesa quedará libre.'):[gente(s.party),t('Desde hace {n} min',{n:min(s.since)})].join(' · ')));
      ops=ida?[B('ida',t('Sí, se han ido'),()=>libera(s,m),{class:'ok'}),B('siguen',t('Siguen aquí'),()=>{ida=false;pinta();cuerpo.querySelector('[data-k=libre]')?.focus()})]:[B('libre',t('Mesa libre'),()=>{ida=true;pinta();cuerpo.querySelector('[data-k=ida]')?.focus();di(t('¿Ya se han ido? La mesa quedará libre.'))},{class:'ok'}),B('mueve',t('Cambiar de mesa'),()=>elige({...s,kind:'mover'}))];
    }else{
      const n=D.tables.filter(x=>E.get(x.id).que==='libre').length;txt=p(nota||(n===1?t('1 mesa libre de {m}',{m:D.tables.length}):t('{n} mesas libres de {m}',{n,m:D.tables.length})));ops=[B('nuevo',t('Llegan sin reserva'),()=>elige({kind:'nuevo',id:'',guest:'',party:2}),{class:'ok'})];
    }
    return h('div',{class:'lle-b'},txt,h('div',{class:'lle-o'},ops));
  }
  function pinta(){
    const top=[h('h4',{class:'lle-t',id:'lle-t'},t('Mesa al llegar'))],foco=document.activeElement?.closest?.('.lle [data-k]')?.dataset.k,izq=cuerpo.querySelector('.lle-v')?.scrollLeft||0,lx=h('p',{class:'lle-n',style:'margin-top:12px'},t('No avisa a nadie ni cobra. La visita termina al pulsar «Mesa libre».'));
    if(state!=='ok'){cuerpo.replaceChildren(...top,h('p',{class:'lle-in'},t({wait:'Leyendo la sala…',off:'Aún no está disponible en este entorno.',role:'Solo el dueño, el encargado o atención pueden dar mesa.',error:'No se ha podido leer la sala. Prueba otra vez.'}[state])),...(state==='error'?[h('p',{style:'margin-top:16px'},h('button',{type:'button',onclick:()=>carga()},t('Probar otra vez')))]:[]));return}
    if(!D.tables.length){cuerpo.replaceChildren(...top,h('p',{class:'lle-in',style:'font-weight:600'},t('Aún no hay mesas')),h('p',{class:'lle-in'},t('Dibuja tu sala en «Reservas › Plano y horarios», o crea los QR de tus mesas en «Sala». Aparecerán aquí.')));return}
    const E=estados(D,quien),lista=[grupo('Por llegar','reserva',D.llegan),grupo('Esperando mesa','espera',D.espera),grupo('Sentados sin mesa puesta','mover',sueltos())].filter(Boolean);
    if(!D.llegan.length)lista.unshift(h('p',{class:'lle-n'},t('No falta nadie por llegar esta noche.')));
    const sala=h('div',{},h('div'),h('ul',{class:'lle-k'},[['','Libre'],['o','Con gente'],['p','La esperan pronto']].map(([c,x])=>h('li',{},h('i',{class:c,'aria-hidden':'true'}),t(x)))),barra(E),lx);
    cuerpo.style.minHeight=cuerpo.offsetHeight+'px';   /* mientras se redibuja, la página no encoge ni salta */
    cuerpo.replaceChildren(...top,h('p',{class:'lle-in'},t('Toca a quien ha llegado y elige su mesa. La vela encendida es una mesa con gente.')),h('div',{class:'lle-dos'},h('div',{},lista),sala));
    /* el ancho de la sala se mide ya colocada */
    const v=h('div',{class:'lle-v'});sala.firstChild.replaceWith(v);v.replaceWith(plano(E));const n=cuerpo.querySelector('.lle-v');n.scrollLeft=izq;cuerpo.style.minHeight='';
    if(foco){const b=cuerpo.querySelector(`[data-k="${window.CSS.escape(foco)}"]`);(b&&!b.disabled?b:cuerpo.querySelector('.lle-b button:not([disabled])'))?.focus({preventScroll:true})}
  }
  const toma=r=>{if(r?.tables){D=r;leido=Date.now()}};
  async function sentar(m,force){
    if(manda)return;const q=quien;manda=true;nota='';pinta();const r=await call({action:'llegada-sentar',kind:q.kind,id:q.id,table:m.name,party:q.party,guest:q.guest,force}).catch(()=>null);manda=false;toma(r);
    if(r?.ok){quien=null;mesa='';nota=t('{q}, en {t}.',{q:quienEs(q),t:nom(m.name)});pinta();cuerpo.querySelector(`[data-k="mesa:${window.CSS.escape(m.id)}"]`)?.focus({preventScroll:true});di(nota);cambia?.();return}
    fallo(r,q,m);
  }
  async function libera(s,m){
    if(manda)return;manda=true;pinta();const r=await call({action:'llegada-libre',id:s.id}).catch(()=>null);manda=false;toma(r);
    if(r?.ok){mesa='';ida=false;nota=t('{t}, libre.',{t:nom(m.name)});pinta();cuerpo.querySelector(`[data-k="mesa:${window.CSS.escape(m.id)}"]`)?.focus({preventScroll:true});di(nota);cambia?.();return}
    ida=false;fallo(r,null,m);
  }
  function fallo(r,q,m){
    if(r?.reason==='gone'||r?.reason==='table'){quien=null;mesa='';nota=t('Otra persona ya lo ha cambiado. La sala está al día.')}
    else if(r?.reason==='busy'||r?.reason==='held'){mesa=sugiere(D,q)||'';nota=t(r.reason==='busy'?'Esa mesa se acaba de ocupar. Elige otra.':'Esa mesa está ofrecida a otra persona. Elige otra.')}
    else if(r?.reason==='soon')nota=t('{q} la espera a las {h}. Decide si la das.',{q:r.guest,h:r.time});
    else nota=t('No se ha guardado. Prueba otra vez.');
    pinta();mira();cuerpo.querySelector('.lle-b button:not([disabled])')?.focus({preventScroll:true});di(nota);
  }
  async function carga(){state='wait';pinta();const r=await call({action:'llegada'}).catch(()=>({ok:false}));state=r.ok?'ok':r.reason==='unavailable'||r.reason==='off'?'off':r.reason==='role'?'role':'error';if(r.ok)toma(r);pinta()}
  /* al refrescar: si alguien ya sentó a la persona elegida, o la mesa se ocupó, se dice; lo demás no se mueve */
  async function repasa(){
    if(state!=='ok'||manda)return;const antes=JSON.stringify(quien);const r=await call({action:'llegada'}).catch(()=>null);
    /* redibujar a mitad de un deslizamiento lo corta: se espera a que acabe */
    while(Date.now()-movido<1000)await new Promise(k=>setTimeout(k,200));
    if(!r?.ok||manda||JSON.stringify(quien)!==antes)return;toma(r);
    if(quien&&quien.kind!=='nuevo'){const x={reserva:D.llegan,espera:D.espera,mover:D.sentados}[quien.kind].find(y=>y.id===quien.id);if(x)quien={...x,kind:quien.kind};else{quien=null;mesa='';nota=t('Otra persona ya lo ha cambiado. La sala está al día.')}}
    if(mesa){const e=estados(D,quien).get(mesa);if(!e)mesa='';else if(quien&&quien.kind!=='mover'&&['ocupada','apartada'].includes(e.que)){mesa=sugiere(D,quien)||'';nota=t('Esa mesa se acaba de ocupar. Elige otra.')}else if(!quien&&e.que!=='ocupada'){mesa='';ida=false}}
    pinta();
  }
  I.onChange(()=>{if(box.isConnected){nota='';pinta()}});let luego=0;   /* pintar cambia el alto de lo mismo que se vigila: se hace en el fotograma siguiente, y así Safari no avisa de un ajuste sin entregar */
  new ResizeObserver(()=>{cancelAnimationFrame(luego);luego=requestAnimationFrame(()=>{if(state==='ok'&&D.tables.length&&Math.abs(box.clientWidth-ancho)>2)pinta()})}).observe(box);
  await carga();return {box,carga,repasa};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-llegada-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'lle-t'});panel.append(sec);
  const m=await mountLlegada(sec,{call,cambia:()=>document.dispatchEvent(new Event('reservas:cambio'))});let visto=false;
  new IntersectionObserver(e=>{const v=e.some(x=>x.isIntersecting);if(v&&!visto){m.repasa();const sc=document.getElementById('studio-scroll');if(sc)m.box.style.setProperty('--pie',`-${getComputedStyle(sc).paddingBottom}`)}visto=v}).observe(sec);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visto&&m.box.isConnected)m.repasa()});
  /* otra persona puede estar sentando a la vez: cada 20 s, solo si se está mirando */
  const reloj=setInterval(()=>{if(!m.box.isConnected&&!document.getElementById('studio'))return clearInterval(reloj);if(visto&&!document.hidden&&m.box.isConnected)m.repasa()},20000);return m;
}
