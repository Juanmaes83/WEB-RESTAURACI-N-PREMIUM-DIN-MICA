/* Lote E · La pantalla del local (pantalla.html?r=<local>). Plato, precio, pizarra, letrero y QR, para verse desde lejos.
   · Cada segundo se comprueba qué sigue vigente con la hora del servidor: la pizarra se retira a su hora aunque no haya red.
   · Si no queda nada vigente, solo la marca. · Aquí no se escribe nada ni se guarda ningún dato de nadie. */
import {awake,card,h,photo,plate,script} from './sala-api.mjs';
import {playlist,still,serverClock,menuUrl} from './commerce/sala.mjs';
import {createFlap,fitCols,wrap} from './tablilla.mjs';
import {createSign} from './letrero.mjs';
import {EN} from './sala-en.mjs';
import {inkOn} from './commerce/invitacion.mjs';
const I=window.RestaurantIdiomas,t=I.t,html=document.documentElement,q=new URLSearchParams(location.search),id=q.get('r')||'',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ROWS=4;I.add(EN);
const gate=document.getElementById('puerta'),root=document.getElementById('tele'),wait=ms=>new Promise(r=>setTimeout(r,ms));
const sleep=text=>{html.dataset.pantalla='dormida';gate.textContent=text};
async function start(){
  if(!await awake(id))return sleep('Esta pantalla no está disponible ahora.');
  const demo=id?null:await import('./sala-demo.mjs'),ask=demo?demo.demoCard(q):()=>card(id),KEY='food-studio.pantalla.'+id;
  let data=null,clock=serverClock(),seen=null,every=id?60000:4000,gone=false;
  const keep=()=>{if(id)try{localStorage.setItem(KEY,JSON.stringify({data,clock:clock.save()}))}catch{}};
  if(id)try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s?.data?.at&&s.clock){data=s.data;clock=serverClock(s.clock)}}catch{}
  async function refresh(){
    try{const d=await ask();if(d.ok&&d.pantalla?.enabled){data=d;clock.set(d.at);seen=clock.now();gone=false;keep()}else{data=null;gone=true;if(id)try{localStorage.removeItem(KEY)}catch{}}root.dataset.red='1'}catch{root.dataset.red='0'}
    return data;
  }
  await refresh();if(!data&&gone)return sleep('Este local no tiene la pantalla encendida.');if(!data)return sleep('Sin conexión. Esta pantalla necesita conectarse una vez.'),setTimeout(()=>location.reload(),20000);

  /* ---------- la escena ---------- */
  const mesa=h('section',{class:'pl-mesa','aria-hidden':'true'}),tiza=h('section',{class:'mo pl-tiza','aria-hidden':'true'}),fiesta=h('section',{class:'pl-fiesta','aria-hidden':'true'}),casa=h('p',{class:'pl-casa'}),flapC=h('canvas',{class:'pl-tablilla','aria-hidden':'true'}),qrBox=h('div',{class:'pl-qr'}),letrero=h('section',{class:'pl-letrero','aria-hidden':'true'}),lee=h('p',{class:'pl-lee',role:'status'});
  const state=h('span',{class:'pl-red'}),full=h('button',{type:'button',onclick:()=>document.fullscreenElement?document.exitFullscreen():html.requestFullscreen?.()}),mandos=h('div',{class:'pl-mandos'},demo?h('span',{class:'pl-ensayo'}):null,state,full);
  root.replaceChildren(h('div',{class:'pl-dos'},h('div',{class:'pl-izq'},mesa,tiza),h('div',{class:'pl-lado'},casa,h('div',{class:'pl-marco'},flapC),qrBox)),fiesta,letrero,lee,mandos);gate.hidden=true;root.hidden=false;
  const names=()=>[...data.dishes.flatMap(d=>[d.name,d.nameEn]),data.board?.menu.title||''].filter(Boolean),flap=createFlap(flapC,{cols:fitCols(names(),ROWS-1),rows:ROWS,calm}),sign=createSign(letrero,{calm});
  let now=null,at=-1,timer=0,board=null,turn=0,lang='es',plates=[],dead=false;
  const QR=await script('vendor/qrcode-generator.js','qrcode').catch(()=>null);
  function qr(){
    const url=menuUrl(location.origin,id||demo.DEMO_ID);if(!QR||qrBox.dataset.url===url)return;const c=QR(0,'M');c.addData(url);c.make();const n=c.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(c.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;
    qrBox.dataset.url=url;const svg=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+8}v${n+8}H0z"/><path fill="#0d0b0a" d="${d}"/></svg>`,'image/svg+xml').documentElement;
    svg.setAttribute('role','img');svg.setAttribute('aria-label',t('Código QR de la carta'));qrBox.replaceChildren(svg,h('p',{},h('b',{lang:'es'},'La carta en tu móvil'),h('span',{lang:'en'},'The menu on your phone')));
  }
  const nameOf=d=>lang==='en'?d.nameEn:d.name;
  const flaps=(text,price)=>{const l=wrap(text,flapCols,ROWS-1).lines.map(s=>({text:s}));while(l.length<ROWS-1)l.push({text:''});l.push({text:wrap(price||'',flapCols,1).lines[0]||'',ink:1,align:'right'});flap.set(l)};let flapCols=fitCols(names(),ROWS-1);
  function clearMesa(but){for(const p of plates)if(p!==but){p.dataset.sale='1';setTimeout(()=>p.remove(),calm?0:1100)}plates=but?[but]:[]}
  async function show(s){
    now=s;const my=++turn;lang=data.pantalla.lang==='both'?(turn%2?'es':'en'):data.pantalla.lang;html.lang=html.dataset.locale=lang;casa.textContent=data.name;qr();root.dataset.sola=s.alone?'1':'0';
    if(s.kind!=='sign')sign.light(false);
    if(s.kind!=='board'&&board){const b=board;board=null;setTimeout(()=>{b.destroy();if(board)now?.kind==='board'&&board.finish?.()},900)}
    if(s.kind==='dish'){
      const p=await photo(s.dish.image);if(my!==turn)return;const full=!p.cut,n=full?h('img',{src:p.img.src,alt:'',class:'pl-foto'}):Object.assign(plate(p,1100),{className:'pl-plato'});mesa.append(n);clearMesa(n);
      flaps(nameOf(s.dish),s.dish.price);lee.textContent=[nameOf(s.dish),s.dish.price].filter(Boolean).join(' · ');
    }else if(s.kind==='board'){
      const M=await chalk();if(my!==turn||!data.board)return;board?.destroy();clearMesa(null);board=M.pizarra(tiza,{menu:data.board.menu,words:x=>t(x),full:true,media:Object.fromEntries([['slate','pizarra'],['hand','mano-tiza'],['cloth','mano-trapo']].map(([k,f])=>[k,'assets/momentos/'+f+'.webp']))});
      flaps(data.board.menu.title,data.board.menu.price);lee.textContent=[data.board.menu.title,...['primeros','segundos','postres'].flatMap(k=>data.board.menu[k].filter(l=>!l.off).map(l=>l.name)),data.board.menu.price].filter(Boolean).join('. ');
    }else if(s.kind==='event'){
      /* E3 · el evento de hoy: la foto y el papel de su invitación. Ni invitados ni enlace */
      const e=s.event,c=/^#[0-9a-f]{6}$/i.test(e.color||'')?e.color:'#5b2230',i=h('img',{src:'./'+e.image,alt:''});await i.decode().catch(()=>{});if(my!==turn)return;clearMesa(null);fiesta.style.setProperty('--marca',c);fiesta.style.setProperty('--sobre',inkOn(c));
      fiesta.replaceChildren(i,h('div',{class:'pl-carton'},h('span',{class:'pl-sello'},e.seal),h('p',{},t('Hoy, en esta casa')),h('h2',{class:e.title.length>34?'largo':''},e.title),e.hosts&&!e.title.includes(e.hosts)?h('p',{},e.hosts):null,h('p',{class:'pl-hora'},[e.time,e.place].filter(Boolean).join(' · '))));lee.textContent=[t('Hoy, en esta casa')+': '+e.title,e.time,e.place].filter(Boolean).join('. ');
    }else{sign.set({name:data.name,phrase:lang==='en'?data.pantalla.signEn||data.pantalla.sign:data.pantalla.sign,accent:data.accent});sign.light(true);lee.textContent=data.name}
    root.dataset.escena=s.kind;root.dataset.clave=s.key;root.dataset.vueltas=String(turn);
    /* unos píxeles de aquí para allá en cada escena: una tele no debe quedarse con la imagen marcada */
    root.style.setProperty('--dx',[0,5,-4,3][turn%4]+'px');root.style.setProperty('--dy',[0,-4,3,5][turn%4]+'px');
  }
  const chalk=()=>script('momentos-datos.js','MomentosDatos').then(()=>script('momentos.js','Momentos')).then(async M=>{if(!M.pizarra)await new Promise((ok,no)=>{const s=h('script',{src:'./momentos-mesa.js'});s.onload=ok;s.onerror=no;document.head.append(s)});return M});
  const last=s=>s.kind==='dish'?data.pantalla.seconds*1000:s.kind==='board'?Math.max(16000,data.pantalla.seconds*2000):s.kind==='event'?Math.max(10000,data.pantalla.seconds*1000):7000;
  async function next(){
    clearTimeout(timer);if(dead)return;const list=playlist(data,clock.now());at=now?list.findIndex(s=>s.key===now.key):-1;const s=list[(at+1)%list.length];
    if(s.alone&&now?.alone){timer=setTimeout(next,7000);return}
    try{await show(s)}catch(e){console.warn('[pantalla]',s.key,e?.message||e);/* una foto que no llega no deja la tele en blanco: se pasa a la siguiente */ now=s;timer=setTimeout(next,list.length>1?400:7000);return}
    const n=list[(list.findIndex(x=>x.key===s.key)+1)%list.length];if(n?.kind==='dish')photo(n.dish.image).catch(()=>{});
    timer=setTimeout(next,last(s));
  }
  /* cada segundo: si lo que se ve ha dejado de valer, se quita ya */
  setInterval(()=>{if(now&&!still(now,data,clock.now()))next()},1000);
  const words=()=>{const e=mandos.querySelector('.pl-ensayo');if(e)e.textContent=t('Ensayo · datos ficticios');full.textContent=document.fullscreenElement?t('Salir de pantalla completa'):t('Pantalla completa');state.textContent=root.dataset.red==='0'?t('Sin conexión desde las {h}',{h:seen?new Date(seen).toLocaleTimeString(lang==='en'?'en-GB':'es-ES',{hour:'2-digit',minute:'2-digit'}):'—'}):''};
  let hide=0;const wake=()=>{words();mandos.dataset.ver='1';clearTimeout(hide);hide=setTimeout(()=>{if(!mandos.matches(':focus-within'))mandos.dataset.ver='0'},3500)};for(const e of ['pointermove','pointerdown','keydown','focusin'])addEventListener(e,wake,{passive:true});document.addEventListener('fullscreenchange',words);wake();
  (async function loop(){for(;;){await wait(every);const before=JSON.stringify([data?.dishes,data?.board?.menu,data?.pantalla]);await refresh();if(!data){dead=true;root.hidden=true;gate.hidden=false;sleep('Este local no tiene la pantalla encendida.');setTimeout(()=>location.reload(),every);return}
    if(before!==JSON.stringify([data.dishes,data.board?.menu,data.pantalla])){const c=fitCols(names(),ROWS-1);if(c!==flapCols){flapCols=c;flap.resize(c)}if(now?.kind==='board'&&board&&data.board)board.set(data.board.menu)}}})();
  /* que la tele no se apague sola */
  const lock=async()=>{try{if(!document.hidden)await navigator.wakeLock?.request('screen')}catch{}};lock();document.addEventListener('visibilitychange',lock);
  html.dataset.pantalla='viva';window.pantalla={next,state:()=>({scene:now,data,now:clock.now(),lang,flap:flap.read(),cols:flapCols}),clock};next();
}
start().catch(e=>{console.error('[pantalla]',e);sleep('Esta pantalla no está disponible ahora.')});
