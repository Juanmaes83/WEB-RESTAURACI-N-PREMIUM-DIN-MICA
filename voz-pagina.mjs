/* B54 y B55 · Un mensaje de voz para quien celebra. El invitado graba, se escucha y decide si lo manda; solo lo oye quien tiene la otra llave.
   Las llaves y la clave del móvil son las de la cámara de la fiesta. Ver docs/VOZ-DE-LA-FIESTA.md */
import {ejemplo,h} from './celebraciones-api.mjs';
import {vuelta} from './web-evento-vuelta.mjs';
import {pase as elPase,vuelta as alaFiesta} from './web-evento-pase.mjs';
import {FONTS,PHOTOS,inkOn} from './commerce/invitacion.mjs';
import {nombre} from './commerce/camara-fiesta.mjs';
import {RAYAS,SEGUNDOS,limpiarWav,reloj} from './commerce/voz-fiesta.mjs';
import {deArchivo,graba,puede} from './voz-grabadora.mjs';
import * as cola from './camara-cola.mjs';
const I=window.RestaurantIdiomas,t=I.t,$=id=>document.getElementById(id),q=new URLSearchParams(location.search),UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,YO='fs-camara:',calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
I.add({'Un mensaje de voz':'A voice message','Ensayo · voces inventadas':'Rehearsal · made-up voices','No disponible.':'Not available.','No hay conexión. Prueba otra vez.':'No connection. Try again.','Probar otra vez':'Try again','Este enlace ya no vale. Pide otro en la fiesta.':'This link no longer works. Ask for another at the party.','Esta fiesta ya ha pasado y sus mensajes se han borrado.':'This party is over and its messages have been deleted.',
  'Deja un mensaje de voz':'Leave a voice message','Un minuto como mucho. Solo lo oirá quien celebra.':'One minute at most. Only the hosts will hear it.','¿No sabes por dónde empezar? Cuenta cómo os conocisteis.':'Not sure where to start? Tell how you met.','Tu nombre, si quieres':'Your name, if you like','Así sabrán de quién es.':'So they know who it’s from.','Grabar':'Record','Parar':'Stop','Grabando':'Recording','Preparando el micrófono…':'Getting the microphone ready…','Quedan diez segundos.':'Ten seconds left.',
  'No tenemos permiso para usar el micrófono. Actívalo en los ajustes del navegador, o elige una grabación que ya tengas.':'We don’t have permission to use the microphone. Allow it in your browser settings, or choose a recording you already have.','Este móvil no nos deja grabar aquí. Grábalo con la suya y elígela.':'This phone won’t let us record here. Record it with its own app and choose the file.','Elegir una grabación':'Choose a recording','Solo cabe el primer minuto.':'Only the first minute fits.','Ese archivo no se puede escuchar.':'That file can’t be played.','Es muy corto. Graba al menos un segundo.':'It’s very short. Record at least one second.','No se oye nada. Acércate al micrófono y prueba otra vez.':'We can’t hear anything. Get closer to the microphone and try again.',
  'Escúchalo antes de mandarlo':'Listen before you send it','Escuchar':'Listen','Pausa':'Pause','Mandar el mensaje':'Send the message','Grabar otra vez':'Record again','Mandando…':'Sending…','Sin cobertura. Se queda en este móvil y sale solo al volver.':'No signal. It stays on this phone and goes on its own when it’s back.','Mandado. Ya lo tienen.':'Sent. They have it.','Este mensaje no ha podido entrar.':'This message could not be added.','Guardado en este móvil. Los mensajes están en pausa y saldrá cuando se abran.':'Saved on this phone. Messages are paused and it will go when they open.',
  'Tus mensajes':'Your messages','Mensaje {n}, {s}':'Message {n}, {s}','Retirar':'Take back','¿Retirar este mensaje? Se borra y no se recupera.':'Take back this message? It is deleted and cannot be recovered.','Retirado.':'Taken back.','No se ha podido retirar. Prueba otra vez.':'It could not be taken back. Try again.','Has dejado tus tres mensajes. Retira uno si quieres grabar otro.':'You have left your three messages. Take one back if you want to record another.','Los mensajes están en pausa.':'Messages are paused.','Ya no se dejan más mensajes.':'No more messages now.','Te queda 1 mensaje.':'You have 1 message left.','Te quedan {n} mensajes.':'You have {n} messages left.','Se borran noventa días después de la fiesta.':'They are deleted ninety days after the party.','Un mensaje espera cobertura.':'One message is waiting for signal.',
  /* quien los oye */
  'Las voces de la fiesta':'The voices of the party','1 mensaje · {s}':'1 message · {s}','{n} mensajes · {s}':'{n} messages · {s}','Aún no hay mensajes. Vuelve en un rato.':'No messages yet. Come back in a while.','Solo los oyes tú. Quien los deja no oye los de los demás.':'Only you hear them. Those who leave them can’t hear the others.','Suena {q}':'Playing {q}','Escuchar todos seguidos':'Listen to them all','Descargar todos':'Download all','Mirar si hay nuevos':'Check for new ones','Ver más mensajes':'See more messages','Sin nombre':'No name','el {d}, a las {h}':'on {d}, at {h}','Escuchar a {q}':'Listen to {q}','Guardar':'Save','Guardar el mensaje de {q}':'Save the message from {q}','Borrar':'Delete','Borrar el mensaje de {q}':'Delete the message from {q}','¿Borrar este mensaje? No se recupera.':'Delete this message? It cannot be recovered.','Borrado.':'Deleted.','No se ha podido borrar. Prueba otra vez.':'It could not be deleted. Try again.','No se ha podido escuchar. Prueba otra vez.':'It could not be played. Try again.','No se ha podido guardar. Prueba otra vez.':'It could not be saved. Try again.','Preparando {n} de {m}…':'Preparing {n} of {m}…','Guardados {n} mensajes.':'{n} messages saved.','Guardado 1 mensaje.':'1 message saved.','Se borran noventa días después de la fiesta. Descárgalos antes.':'They are deleted ninety days after the party. Download them before then.'});
const gate=(k,again)=>{const g=$('gate');g.replaceChildren(t(k),...(again?[' ',h('button',{type:'button',class:'cb-sec',onclick:()=>location.reload()},t('Probar otra vez'))]:[]));g.hidden=false;$('cm').hidden=true;document.documentElement.dataset.voz='asleep'};
const clave=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g,'-').replace(/\//g,'_'),lee=k=>{try{return JSON.parse(localStorage.getItem(YO+k))||{}}catch{return {}}},pon=(k,v)=>{try{localStorage.setItem(YO+k,JSON.stringify(v))}catch{}};
const cuando=ms=>t('el {d}, a las {h}',{d:new Date(ms).toLocaleDateString(I.lang()==='en'?'en-GB':'es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'long'}),h:new Date(ms).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'})});
/* la tira: sesenta rayas con la voz de verdad. Lo que ya ha sonado, en ámbar */
const tira=l=>{const d=h('div',{class:'vz-tira','aria-hidden':'true'},Array.from({length:RAYAS},(_,i)=>h('i',{style:`--a:${(l?.[i]??0)/100}`})));d.va=x=>{const k=Math.round(x*RAYAS);[...d.children].forEach((e,i)=>e.classList.toggle('ya',i<k))};return d};
/* un solo altavoz para toda la página: al empezar uno se calla el otro */
const sonido=new Audio();let suena=null;
const calla=()=>{sonido.pause();const s=suena;suena=null;s?.fin?.()};
async function toca(s,url){calla();suena=s;s.empieza?.();sonido.src=url;try{await sonido.play()}catch(e){if(suena===s&&e.name!=='AbortError'){suena=null;s.fin?.();s.falla?.()}}}
let tic=0;const mide=()=>{cancelAnimationFrame(tic);if(!suena||sonido.paused)return;suena.va?.(sonido.currentTime,sonido.duration);if(!calma)tic=requestAnimationFrame(mide)};for(const e of ['playing','timeupdate'])sonido.addEventListener(e,mide);sonido.addEventListener('ended',()=>{const s=suena;suena=null;s?.fin?.();s?.sigue?.()});
const baja=(blob,name)=>{const u=URL.createObjectURL(blob),a=h('a',{href:u,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
(async()=>{
  addEventListener('hashchange',()=>location.reload());
  const r=q.get('r')||'',id=r?q.get('i')||'':'ensayo',m=location.hash.match(/^#([fm])=([A-Za-z0-9_-]{32})$/),mesa=r?m?.[1]==='m':q.get('ver')==='mesa';if(r&&!UUID.test(r))return gate('No disponible.');
  /* C49 · quien llega desde la web de su fiesta trae un pase en la pestaña; un enlace con llave manda siempre sobre él */
  const P=r&&!m&&UUID.test(id)?elPase(id):null,sin=()=>{if(!P)return gate('Este enlace ya no vale. Pide otro en la fiesta.');gate('Vuelve a entrar desde la web de la fiesta.');$('gate').append(' ',alaFiesta(r,id))};
  const post=b=>fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
  try{const x=await post({restaurantId:r||ejemplo(q)||'00000000-0000-4000-8000-000000000000',action:'voz-status'}),d=await x.json();if(!x.ok||d.enabled!==true)return gate('No disponible.')}catch{return gate('No hay conexión. Prueba otra vez.',true)}
  if(r&&(!m&&!P||!UUID.test(id)))return sin();
  const yo=lee(id);yo.roll??=clave();if(!mesa)pon(id,yo);
  const demo=r?null:(await import('./voz-demo.mjs')).demoApi(q),call=async(action,b={})=>{const c={...b,invitation:id,...(P?{pass:P.pass}:{key:m?.[2]||'demo'}),...(mesa?{}:{roll:yo.roll})};if(demo)return demo(action,c);const x=await post({...c,restaurantId:r,action}),d=await x.json().catch(()=>null);if(!d||x.status>=500)throw new Error('servidor');return {...d,status:x.status}};
  const put=demo?demo.put:async(url,x)=>{const y=await fetch(url,{method:'PUT',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'audio/wav'},body:x.bytes,signal:AbortSignal.timeout(9e4)});if(!y.ok)throw new Error('subida')};
  const fuera=x=>{calla();x.reason==='expired'?gate('Esta fiesta ya ha pasado y sus mensajes se han borrado.'):sin()};
  let d;try{d=await call(mesa?'vozMesa':'vozVer')}catch{return gate('No hay conexión. Prueba otra vez.',true)}if(!d.ok)return fuera(d);
  const main=$('cm'),c=d.content,k=c.color||c.brand||'#5b2230';main.style.setProperty('--marca',k);main.style.setProperty('--sobre-marca',inkOn(k));main.style.setProperty('--foto',`url("./${c.photo||PHOTOS[c.look]||PHOTOS.comedor}")`);main.style.setProperty('--letra',`"${FONTS[c.font]}"`);
  $('gate').hidden=true;main.hidden=false;document.documentElement.dataset.voz='awake';document.title=c.title;(mesa?escucha:invitado)({d,c,call,put,fuera,id,yo,pase:P,demo:!!demo,main});
})();
const barra=ctx=>{const b=ctx.barra??=h('header',{class:'cm-bar'},h('span',{}),I.picker());b.firstChild.textContent=ctx.demo?t('Ensayo · voces inventadas'):ctx.c.house||'';if((ctx.demo||ctx.pase)&&!b.querySelector('[data-vuelta]')){const a=ctx.pase?alaFiesta(q.get('r'),ctx.id):vuelta(q);if(a)b.firstChild.after(a)}return b};
const alIdioma=pinta=>I.onChange(()=>{const a=document.activeElement;pinta();if(a?.dataset?.idioma)a.focus()});

/* ══════════ quien deja el mensaje ══════════ */
function invitado(ctx){
  const {main,c,call,id,yo}=ctx,caja=id+':voz';let d=ctx.d,vista='lista',cinta=null,graba1=null,aviso='',pend=[],ocupado=false,sinMicro='';
  const di=x=>{aviso=x;const p=main.querySelector('[data-dice]');if(p)p.textContent=x},libres=()=>Math.max(0,d.max-d.used-pend.length);
  const nuevo=async()=>{const x=await call('vozVer');if(!x.ok){ctx.fuera(x);throw Error('fuera')}d=x};
  /* lo que no sale ahora espera en el móvil, junto a las fotos, y sale solo */
  async function envia(){
    if(ocupado)return;ocupado=true;let dice='',cambia=false;
    try{for(const x of await cola.todas(caja)){
      const y=await call('vozMete',{voice:x.id,author:x.author});
      if(!y.ok){if(y.reason==='key'||y.reason==='expired')return ctx.fuera(y);if(y.reason==='paused'){dice=t('Guardado en este móvil. Los mensajes están en pausa y saldrá cuando se abran.');break}if(y.status>=500)throw 0;await cola.quita(x.id);dice=t('Este mensaje no ha podido entrar.');cambia=true;continue}
      if(!y.done){await ctx.put(y.url,x);const z=await call('vozLista',{voice:x.id});if(!z.ok){if(z.reason!=='voice')throw 0;await cola.quita(x.id);dice=t('Este mensaje no ha podido entrar.');cambia=true;continue}}
      await cola.quita(x.id);dice=t('Mandado. Ya lo tienen.');cambia=true}
    }catch{if((await cola.todas(caja)).length)dice=t('Sin cobertura. Se queda en este móvil y sale solo al volver.')}
    finally{ocupado=false;pend=await cola.todas(caja)}
    if(cambia)await nuevo().catch(()=>{});if($('cm').hidden)return;if(vista==='lista'||vista==='manda'){const venia=vista==='manda';vista='lista';aviso=dice||aviso;pinta(venia)}else if(dice)di(dice);
  }
  const abandona=()=>{graba1?.tira();graba1=null};
  async function empieza(){
    if(graba1||vista==='micro')return;calla();yo.name=nombre(main.querySelector('#vz-n')?.value??yo.name);pon(id,yo);vista='micro';aviso='';sinMicro='';pinta();di(t('Preparando el micrófono…'));
    let k=-1,avisado=false,altos=[];
    try{const g=await graba({onTrozo(a,s){if(vista!=='graba')return;const i=Math.min(SEGUNDOS-1,Math.floor(s)),l=main.querySelector('.vz-tira')?.children,r=main.querySelector('[data-reloj]');altos[i]=Math.max(altos[i]||0,a);if(l?.[i]){l[i].style.setProperty('--a',Math.sqrt(altos[i]));l[i].classList.add('ya')}if(!calma)main.querySelector('.vz-boton')?.style.setProperty('--v',Math.sqrt(a).toFixed(2));if(i!==k){k=i;if(r)r.textContent=reloj(s)}if(!avisado&&s>=SEGUNDOS-10){avisado=true;di(t('Quedan diez segundos.'))}},alFinal:()=>acaba()});
      if(vista!=='micro'||document.hidden){g.tira();if(vista==='micro'){vista='lista';pinta()}return}graba1=g;vista='graba';aviso='';pinta();main.querySelector('.vz-boton')?.focus({preventScroll:true})}
    catch(e){vista='lista';sinMicro=e?.name==='NotAllowedError'?'No tenemos permiso para usar el micrófono. Actívalo en los ajustes del navegador, o elige una grabación que ya tengas.':'Este móvil no nos deja grabar aquí. Grábalo con la suya y elígela.';aviso='';pinta();main.querySelector('[data-elige]')?.focus()}
  }
  function admite(bytes,corta){const x=limpiarWav(bytes);if(!x){vista='lista';aviso=t('Es muy corto. Graba al menos un segundo.')}else if(!x.rayas.some(Boolean)){vista='lista';aviso=t('No se oye nada. Acércate al micrófono y prueba otra vez.')}else{if(cinta)URL.revokeObjectURL(cinta.url);cinta={...x,url:URL.createObjectURL(new Blob([x.bytes],{type:'audio/wav'}))};vista='oye';aviso=corta?t('Solo cabe el primer minuto.'):''}pinta(true)}
  async function acaba(){const g=graba1;if(!g)return;graba1=null;admite(await g.para())}
  const elige=()=>{const i=h('input',{type:'file',accept:'audio/*,.m4a,.mp3,.wav',class:'cb-vh','data-elige':'',onchange:async()=>{const f=i.files[0];i.value='';if(!f)return;yo.name=nombre(main.querySelector('#vz-n')?.value??yo.name);pon(id,yo);try{const x=await deArchivo(f);admite(x.bytes,x.corta)}catch{di(t('Ese archivo no se puede escuchar.'))}}});return h('label',{class:'cb-sec'},i,t('Elegir una grabación'))};
  async function manda(){if(!cinta)return;calla();const x={id:crypto.randomUUID(),fiesta:caja,bytes:cinta.bytes,author:yo.name||'',at:Date.now()};URL.revokeObjectURL(cinta.url);cinta=null;vista='manda';pinta();di(t('Mandando…'));await cola.mete(x);pend=await cola.todas(caja);envia()}
  const oir=()=>{const r=tira(cinta.rayas),n=h('span',{class:'vz-dura'},reloj(cinta.segundos)),b=h('button',{type:'button',class:'cb-sec','data-oir':'',onclick:()=>suena===s?calla():toca(s,cinta.url)},t('Escuchar')),s={empieza(){b.textContent=t('Pausa')},va(a,z){r.va(a/(z||1));n.textContent=reloj(a)},fin(){b.textContent=t('Escuchar');r.va(0);n.textContent=reloj(s.dura)},falla:()=>di(t('No se ha podido escuchar. Prueba otra vez.')),dura:cinta.segundos};return {r,n,b}};
  async function retira(v){if(!confirm(t('¿Retirar este mensaje? Se borra y no se recupera.')))return;try{const x=await call('vozQuitar',{voice:v});if(!x.ok&&x.reason!=='voice')throw 0;await nuevo();aviso=t('Retirado.');pinta(true)}catch{di(t('No se ha podido retirar. Prueba otra vez.'))}}
  function pinta(arriba){
    document.body.dataset.vista='voz';const n=libres(),dice=h('p',{'data-dice':'',role:'status'},aviso);aviso='';let hoja;
    if(vista==='graba')hoja=h('div',{class:'vz-hoja'},h('p',{class:'vz-rec'},h('b',{'data-reloj':'',role:'timer'},'0:00'),h('span',{},t('Grabando'))),tira(),h('button',{type:'button',class:'vz-boton para',onclick:acaba},h('i',{'aria-hidden':'true'}),h('span',{},t('Parar'))),dice);
    else if(vista==='oye'){const o=oir();hoja=h('div',{class:'vz-hoja'},h('h2',{tabIndex:-1},t('Escúchalo antes de mandarlo')),h('p',{class:'vz-de'},yo.name||''),o.r,h('div',{class:'cb-fila'},o.b,o.n),h('div',{class:'cb-fila'},h('button',{type:'button',class:'vz-si','data-manda':'',onclick:manda},t('Mandar el mensaje')),h('button',{type:'button',class:'cb-sec','data-otra':'',onclick:()=>{calla();URL.revokeObjectURL(cinta.url);cinta=null;vista='lista';pinta(true)}},t('Grabar otra vez'))),dice)}
    else if(vista==='manda'||vista==='micro')hoja=h('div',{class:'vz-hoja'},dice);
    else if(!d.can||!n)hoja=h('div',{class:'vz-hoja'},h('p',{class:'vz-fin'},t(!d.can?d.why==='paused'?'Los mensajes están en pausa.':'Ya no se dejan más mensajes.':'Has dejado tus tres mensajes. Retira uno si quieres grabar otro.')),dice);
    else{const sin=sinMicro||(puede()?'':'Este móvil no nos deja grabar aquí. Grábalo con la suya y elígela.');hoja=h('div',{class:'vz-hoja'},h('label',{class:'cm-n',for:'vz-n'},h('span',{},t('Tu nombre, si quieres')),h('input',{type:'text',id:'vz-n',maxlength:'60',autocomplete:'given-name',value:yo.name||''}),h('small',{},t('Así sabrán de quién es.'))),sin?h('p',{class:'vz-sin'},t(sin)):null,puede()?h('button',{type:'button',class:'vz-boton',onclick:empieza},h('i',{'aria-hidden':'true'}),h('span',{},t('Grabar'))):null,sin?elige():null,dice,h('p',{class:'vz-quedan'},n===1?t('Te queda 1 mensaje.'):t('Te quedan {n} mensajes.',{n})))}
    main.replaceChildren(barra(ctx),h('section',{class:'vz-deja'},h('div',{class:'cm-hola-t'},h('p',{class:'cm-fiesta'},c.title),h('h1',{tabIndex:-1},t('Deja un mensaje de voz')),h('p',{class:'cm-dice'},h('strong',{},t('Un minuto como mucho. Solo lo oirá quien celebra.')),h('br'),t('¿No sabes por dónde empezar? Cuenta cómo os conocisteis.'))),hoja,
      d.mine.length||pend.length?h('div',{class:'vz-mios'},h('h2',{},t('Tus mensajes')),pend.length&&vista==='lista'?h('p',{'data-cola':''},t('Un mensaje espera cobertura.')):null,h('ul',{},d.mine.map((v,i)=>{const s=reloj(Number(v.seconds));return h('li',{},tira(v.peaks),h('span',{class:'vz-dura'},s),h('button',{type:'button',class:'cb-sec','aria-label':t('Retirar')+'. '+t('Mensaje {n}, {s}',{n:i+1,s}),onclick:()=>retira(v.id)},t('Retirar')))})),h('p',{class:'cm-nota'},t('Se borran noventa días después de la fiesta.'))):null));
    if(arriba)main.querySelector('.vz-hoja h2,h1')?.focus({preventScroll:true});
  }
  alIdioma(()=>{if(vista!=='graba')pinta()});cola.todas(caja).then(l=>{pend=l;pinta();envia()});
  addEventListener('online',envia);addEventListener('pagehide',abandona);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(graba1)acaba();calla()}else envia()});setInterval(()=>{if(pend.length&&!document.hidden)envia()},15e3);
}

/* ══════════ quien los oye ══════════ */
function escucha(ctx){
  const {main,c,call}=ctx;let d=ctx.d,dice='',bajando=false,todos=false;const fichas=new Map(),quien=v=>v.author||t('Sin nombre');
  const di=x=>{dice=x;const p=main.querySelector('[data-dice]');if(p)p.textContent=x};
  const pide=async(offset=0)=>{const x=await call('vozMesa',{offset});if(!x.ok){ctx.fuera(x);throw Error('fuera')}return x};
  const trae=async(k='',hasta=0)=>{try{let x=await pide(),l=x.voices;while(l.length<Math.min(hasta,x.total)){const y=await pide(l.length);if(!y.voices.length)break;l=[...l,...y.voices.filter(v=>!l.some(z=>z.id===v.id))]}d={...x,voices:l};dice=k;pinta()}catch{if(!main.hidden)di(t('No hay conexión. Prueba otra vez.'))}};
  /* los enlaces duran cinco minutos: si uno ha caducado, se piden otra vez y se vuelve a intentar */
  /* el tocadiscos de la casa: cada voz es un disco. Si no carga, se oye igual */
  let disco=null;import('./voz-disco.mjs').then(m=>m.disco()).then(x=>{disco=x;ponDisco();suena?.empieza?.()}).catch(()=>{});
  async function pon1(v,otra){if(!v)return;const f=fichas.get(v.id);await toca({empieza(){disco?.pon(quien(v),ctx.main.querySelector('[data-ahora]'),t('Suena {q}',{q:quien(v)}));f.b.textContent=t('Pausa');f.li.classList.add('suena')},va(a,z){f.r.va(a/(z||1));f.n.textContent=reloj(a);disco?.va(a/(z||1))},fin(){disco?.para();f.b.textContent=t('Escuchar');f.li.classList.remove('suena');f.r.va(0);f.n.textContent=reloj(Number(v.seconds))},
    sigue(){if(!todos)return;const s=d.voices[d.voices.findIndex(x=>x.id===v.id)+1];if(!s){todos=false;return}pon1(s);fichas.get(s.id).li.scrollIntoView({block:'center'})},
    async falla(){if(otra){todos=false;return di(t('No se ha podido escuchar. Prueba otra vez.'))}await trae('',d.voices.length);const y=d.voices.find(x=>x.id===v.id);if(y)pon1(y,true)}},v.url||'data:,')}
  const baja1=async v=>{let r=await fetch(v.url).catch(()=>null);if(!r?.ok){const x=(await pide(Math.max(0,d.voices.indexOf(v)))).voices.find(y=>y.id===v.id);r=x&&await fetch(x.url)}if(!r?.ok)throw Error('baja');return new Uint8Array(await r.arrayBuffer())};
  const archivo=async v=>{const {archivoDe}=await import('./commerce/camara-fiesta.mjs');return archivoDe(v).replace(/\.\w+$/,'.wav')};
  async function guarda(v){try{baja(new Blob([await baja1(v)],{type:'audio/wav'}),(await archivo(v)).split('/')[1])}catch{di(t('No se ha podido guardar. Prueba otra vez.'))}}
  async function borra(v,i){if(!confirm(t('¿Borrar este mensaje? No se recupera.')))return;calla();todos=false;try{const x=await call('vozBorrar',{voice:v.id});if(!x.ok&&x.reason!=='voice')throw 0;await trae(t('Borrado.'),d.voices.length);(main.querySelectorAll('.vz-lista li')[Math.min(i,d.voices.length-1)]?.querySelector('button')||main.querySelector('h1'))?.focus()}catch{di(t('No se ha podido borrar. Prueba otra vez.'))}}
  /* de cuarenta en cuarenta: cien megas como mucho en cada archivo, para que un móvil aguante */
  async function todo(){
    if(bajando)return;bajando=true;const b=main.querySelector('[data-todos]');b?.setAttribute('aria-disabled','true');
    try{const {zip}=await import('./commerce/zip.mjs'),{archivoDe}=await import('./commerce/camara-fiesta.mjs');await trae('',Infinity);const l=[...d.voices];let k=0;for(let i=0;i<l.length;i+=40){const f=[];for(const v of l.slice(i,i+40)){di(t('Preparando {n} de {m}…',{n:++k,m:l.length}));f.push({name:await archivo(v),data:await baja1(v),at:v.at})}baja(new Blob(zip(f),{type:'application/zip'}),`${archivoDe.titulo(c.title)}-voces${l.length>40?'-'+(i/40+1):''}.zip`)}di(k===1?t('Guardado 1 mensaje.'):t('Guardados {n} mensajes.',{n:k}))}
    catch{di(t('No se ha podido guardar. Prueba otra vez.'))}finally{bajando=false;main.querySelector('[data-todos]')?.removeAttribute('aria-disabled')}
  }
  /* mientras llega, o si no llega, en su sitio hay un vinilo dibujado. Entra en él sin rehacer la lista: si algo se mueve o se rehace, se pierde el toque o el foco de quien ya está en un botón */
  const ponDisco=()=>{if(disco)main.querySelector('.vz-hueco')?.replaceWith(disco.node)};
  function pinta(){
    calla();fichas.clear();document.body.dataset.vista='voces';const s=reloj(Number(d.seconds)),B=(k,fn,x={})=>h('button',{type:'button',class:'cb-sec',onclick:fn,...x},t(k));
    main.replaceChildren(barra(ctx),h('section',{class:'vz-mesa'},h('div',{class:d.total?'vz-escena':''},d.total?h('div',{class:'vz-hueco','aria-hidden':'true'}):null,h('div',{class:'vz-lado'},h('div',{class:'cm-hola-t'},h('p',{class:'cm-fiesta'},c.title),h('h1',{tabIndex:-1},t('Las voces de la fiesta')),h('p',{class:'cm-dice'},h('strong',{},!d.total?t('Aún no hay mensajes. Vuelve en un rato.'):d.total===1?t('1 mensaje · {s}',{s}):t('{n} mensajes · {s}',{n:d.total,s})),h('br'),t('Solo los oyes tú. Quien los deja no oye los de los demás.'))),d.total?h('p',{class:'vz-ahora','data-ahora':'','aria-hidden':'true'}):null,
      h('div',{class:'cb-fila'},d.voices.length>1?h('button',{type:'button',class:'cm-abre','data-seguidos':'',onclick:()=>{todos=true;pon1(d.voices[0])}},t('Escuchar todos seguidos')):null,B('Mirar si hay nuevos',()=>trae('',d.voices.length)),d.total?B('Descargar todos',todo,{'data-todos':''}):null),h('p',{'data-dice':'',role:'status'},dice))),
      h('ul',{class:'vz-lista'},d.voices.map((v,i)=>{const r=tira(v.peaks),n=h('span',{class:'vz-dura'},reloj(Number(v.seconds))),b=B('Escuchar',()=>{const era=f.li.classList.contains('suena');todos=false;era?calla():pon1(v)},{'aria-label':t('Escuchar a {q}',{q:quien(v)}),'data-oir':''}),f={r,n,b};f.li=h('li',{},h('p',{class:'vz-de'},v.author||h('span',{},t('Sin nombre')),h('small',{},cuando(v.at))),r,h('div',{class:'cb-fila'},b,n,B('Guardar',()=>guarda(v),{'aria-label':t('Guardar el mensaje de {q}',{q:quien(v)}),'data-guarda':''}),B('Borrar',()=>borra(v,i),{'aria-label':t('Borrar el mensaje de {q}',{q:quien(v)}),'data-borra':''})));fichas.set(v.id,f);return f.li})),
      d.voices.length<d.total?B('Ver más mensajes',async()=>{const k=d.voices.length;await trae('',k+48);main.querySelectorAll('.vz-lista li')[k]?.querySelector('button')?.focus()},{'data-mas':''}):null,d.total?h('p',{class:'cm-nota'},t('Se borran noventa días después de la fiesta. Descárgalos antes.')):null));ponDisco();dice='';
  }
  alIdioma(pinta);pinta();document.addEventListener('visibilitychange',()=>document.hidden||suena||bajando||trae('',d.voices.length));
}
