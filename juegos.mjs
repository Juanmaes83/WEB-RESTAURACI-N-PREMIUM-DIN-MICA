/* C6 · La ruleta, el rasca y el sorteo en «Mi cuenta» (29/12/2026, dormido con JUEGOS_TEST). Ver docs/JUEGOS-DEL-CLUB.md
   mount(caja,{brand,I,ask,play}) → {state,busy,destroy} · ask() trae el juego y los premios; play(event) juega un día.
   Nada de aquí decide si hay premio: el servidor lo decide y lo guarda antes de contestar, y esto lo dibuja. */
import {create,colours,letters} from './juegos-dibujo.mjs';
import {drawWinners,sha} from './commerce/juegos.mjs';
import {h,script,idiomas as deSellos} from './sellos.mjs';
export const EN={
'La ruleta del club':'The club wheel','Rasca y gana':'Scratch and win','El sorteo del club':'The club prize draw','La carta del premio':'The prize card','Coger mi carta':'Get my card','Darle la vuelta':'Turn it over','Toca la carta':'Tap the card','Toca la carta para darle la vuelta.':'Tap the card to turn it over.','Tus premios':'Your prizes','Cargando el juego…':'Loading the game…','No se ha podido cargar el juego.':'The game could not be loaded.','Volver a intentarlo':'Try again',
'Girar la ruleta':'Spin the wheel','Coger mi tarjeta':'Get my card','Coger mi papeleta':'Get my ticket','Ver el resultado ya':'Show the result now','Descubrir sin rascar':'Reveal without scratching','Un momento…':'One moment…',
'Rasca la plata con el dedo.':'Scratch the silver with your finger.','Tienes una jugada.':'You have one go.','Tienes {n} jugadas: una por cada día que has venido.':'You have {n} goes: one for each day you came.','Tienes una papeleta esperándote.':'There is a ticket waiting for you.',
'Hoy ya has jugado. Vuelve mañana.':'You have already played today. Come back tomorrow.','Tienes una jugada por cada día que vienes al local o recoges un pedido de la web.':'You get one go for each day you visit us or collect a web order.','Coge tu papeleta el día que vengas al local o recojas un pedido de la web.':'Get your ticket on the day you visit us or collect a web order.',
'El juego empieza el {d}.':'The game starts on {d}.','El juego terminó el {d}.':'The game ended on {d}.','Puedes jugar hasta el {d}.':'You can play until {d}.','Tu papeleta es la {t}.':'Your ticket is {t}.','El sorteo es después del {d}.':'The draw takes place after {d}.',
'¡Te ha tocado! {p}.':'You have won! {p}.','Esta vez no hay premio.':'No prize this time.','Te ha tocado':'You have won','Esta vez no':'Not this time','Gracias por jugar':'Thank you for playing','Rasca aquí':'Scratch here','Sorteo del {d}':'Draw on {d}','Una papeleta por persona. Es gratis.':'One ticket per person. It is free.','Jugar es gratis.':'Playing is free.',
'Se ha sorteado. Tu papeleta tiene premio: {p}.':'The draw has taken place. Your ticket has won: {p}.','Se ha sorteado. Tu papeleta no tiene premio.':'The draw has taken place. Your ticket has not won.','Se ha sorteado.':'The draw has taken place.','Papeletas con premio':'Winning tickets','Hay {n} papeletas.':'There are {n} tickets.','Hay 1 papeleta.':'There is 1 ticket.',
'Premios y probabilidad':'Prizes and odds','Premios del sorteo':'Draw prizes','{c} de cada 100':'{c} in 100','Quedan {n}':'{n} left','Queda 1':'1 left','Agotado: ya no puede tocar':'All gone: it can no longer come up','Sin premio':'No prize','{n} unidades':'{n} units','1 unidad':'1 unit',
'Tengo 18 años o más y acepto las bases.':'I am 18 or over and I accept the rules.','Marca la casilla para jugar.':'Tick the box to play.','Bases del juego':'Rules of the game','Las bases solo están en español.':'These rules are only available in Spanish.',
'Recógelo hasta el {d}.':'Collect it by {d}.','Entregado el {d}.':'Handed over on {d}.','Caducó el {d}.':'Expired on {d}.','Enseñar mi código':'Show my code','Esconder el código':'Hide the code','Enséñalo en el local para recoger tu premio. Vale hasta las {h} y se renueva solo.':'Show it at the restaurant to collect your prize. It is valid until {h} and renews itself.','Código para el local':'Code for the restaurant','Premio entregado. ¡Que aproveche!':'Prize handed over. Enjoy!',
'No hay conexión. Si habías jugado, tu resultado está guardado: vuelve a intentarlo.':'You are offline. If you had already played, your result is saved: try again.','El juego ya ha terminado.':'The game has already ended.','No se ha podido jugar. Inténtalo otra vez.':'The game did not go through. Try again.',
'Cómo comprobar que el sorteo es limpio':'How to check that the draw is fair','Antes de sortear guardamos un número secreto y enseñamos su huella. Al sortear enseñamos el número. Con él, cualquiera puede repetir la cuenta y ver que salen las mismas papeletas.':'Before the draw we store a secret number and show its fingerprint. When we draw, we show the number. With it, anyone can repeat the sum and see that the same tickets come out.','Huella':'Fingerprint','Número secreto':'Secret number','Repetir la cuenta aquí':'Repeat the sum here','La cuenta sale igual: mismas papeletas y misma huella.':'The sum matches: same tickets and same fingerprint.','La cuenta no sale igual. Avisa al local.':'The sum does not match. Tell the restaurant.'};
const CSS=`.ju{position:relative;margin:6px 0 8px}.ju p{margin:0}.ju [hidden]{display:none!important}.ju-mesa{position:relative;border-radius:14px;overflow:hidden;background:#1a0f08 url(./assets/momentos/mesa.webp) center/cover;padding:6%;isolation:isolate}.ju-mesa::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(90% 90% at 30% 20%,#0000 30%,#0009 100%)}
.ju-caja canvas{display:block;width:100%;height:auto}.ju-mesa[data-juego=ruleta] .ju-caja{max-width:27rem;margin:0 auto}.ju-mesa[data-juego=carta] .ju-caja{max-width:17rem;margin:0 auto}.ju-mesa:not([data-juego=ruleta]) .ju-caja canvas{border-radius:7px;filter:drop-shadow(2px 3px 2px #0009) drop-shadow(12px 18px 16px #000a)}
.ju-dice{margin-top:12px!important;color:var(--fg,inherit)!important;line-height:1.45}.ju-dice strong{display:block;font-size:1.08rem}.ju small{display:block;color:var(--mute,inherit);font-size:.88rem;line-height:1.45}.ju button{margin-top:12px}.ju h3{font-size:1rem;margin:18px 0 6px}
.ju ul{list-style:none;margin:0;padding:0}.ju li{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line,#8886);line-height:1.35}.ju li>span{flex:1;min-width:0;overflow-wrap:anywhere}.ju li b{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff6df;font-size:.95rem}.ju li b.no{color:#2a2118;background:#e8dcc4}
.ju-si{display:flex;gap:12px;align-items:center;min-height:44px;margin-top:12px;line-height:1.4;cursor:pointer}.ju-si input{width:24px;height:24px;flex:none;margin:0}.ju details{margin-top:10px}.ju summary{min-height:44px;display:flex;align-items:center;cursor:pointer;text-decoration:underline;text-underline-offset:3px}.ju-bases{white-space:pre-line;font-size:.95rem;line-height:1.5;overflow-wrap:anywhere}.ju code{display:block;overflow-wrap:anywhere;font-size:.82rem;line-height:1.5}
.ju-qr{margin-top:14px;padding:16px;border-radius:14px;background:#fff;color:#171714;text-align:center}.ju-qr p{color:#171714!important;font-size:.95rem;line-height:1.4}.ju-qr svg{display:block;width:min(100%,280px);height:auto;margin:0 auto 10px}.ju-libre{margin-top:14px}.ju-voz{min-height:1.4em;margin-top:8px!important}.ju-voz.oido{position:absolute;width:1px;height:1px;min-height:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.ju-tk{display:flex!important;flex-wrap:wrap;gap:4px 14px;font-variant-numeric:tabular-nums}`;
export const idiomas=()=>deSellos().then(I=>{I.add(EN);if(!document.getElementById('ju-css'))document.head.append(Object.assign(h('style',{id:'ju-css'}),{textContent:CSS}));return I});
const TITLE={ruleta:'La ruleta del club',rasca:'Rasca y gana',carta:'La carta del premio',sorteo:'El sorteo del club'},GO={ruleta:'Girar la ruleta',rasca:'Coger mi tarjeta',carta:'Coger mi carta',sorteo:'Coger mi papeleta'};
export function mount(host,{brand,I,ask,play,every=4000,openFor=5*60e3,calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches}){
  const t=I.t,en=()=>I.lang()==='en',nom=p=>p?(en()&&p.nameEn||p.name):'',loc=()=>en()?'en-GB':'es-ES',day=d=>new Date(/^\d{4}-\d\d-\d\d$/.test(d)?d+'T12:00:00':d).toLocaleDateString(loc(),{day:'numeric',month:'long'}),spaced=x=>x.slice(0,4)+' '+x.slice(4);
  const box=h('section',{class:'ju','data-juegos':'','aria-labelledby':'ju-t'}),voz=h('p',{class:'ju-voz',role:'status'}),caja=h('div',{class:'ju-caja'});host.replaceChildren(box);
  let S=null,art=null,made='',dead=false,failed=false,yes=false,wait=false,live=null,last,said=['',{}],open=0,timer=0,until=0,code=null,check='',folds={};
  const say=(k='',v={})=>{said=[k,v];voz.textContent=k?t(k,typeof v==='function'?v():v):'';voz.classList.toggle('oido',/^(¡Te ha tocado|Esta vez no hay|Tu papeleta es)/.test(k))},find=id=>S?.game?.prizes.find(p=>p.id===id);
  function words(r){const g=S.game,p=r&&find(r);return g.kind==='rasca'||g.kind==='carta'?{title:t(TITLE[g.kind]),cover:t(g.kind==='carta'?live?'Toca la carta':TITLE.carta:'Rasca aquí'),top:r?t('Te ha tocado'):t('Esta vez no'),main:r?nom(p):t('Gracias por jugar'),foot:t('Puedes jugar hasta el {d}.',{d:day(g.until)})}:{title:t('Sorteo del {d}',{d:day(g.until)}),foot:t('Una papeleta por persona. Es gratis.')}}
  function board(){const g=S?.game;if(!g){art?.destroy();art=null;made='';return}if(made!==g.id){art?.destroy();art=create(caja,g.kind,{accent:brand.accent,brand:brand.name,prizes:()=>S.game.prizes,words});made=g.id;if(g.kind==='sorteo'&&g.plays[0])art.show(g.plays[0].ticket)}else art.again()}
  function status(g){
    if(live)return g.kind==='carta'?[t('Toca la carta para darle la vuelta.')]:g.kind==='rasca'?[t('Rasca la plata con el dedo.')]:[t('Un momento…')];
    if(g.kind==='sorteo'){
      const mine=g.plays[0];if(g.drawnAt)return [!mine?t('Se ha sorteado.'):mine.prize?t('Se ha sorteado. Tu papeleta tiene premio: {p}.',{p:nom(find(mine.prize))}):t('Se ha sorteado. Tu papeleta no tiene premio.')];
      const when=t('El sorteo es después del {d}.',{d:day(g.until)}),many=g.players===1?t('Hay 1 papeleta.'):t('Hay {n} papeletas.',{n:g.players});
      if(mine)return [t('Tu papeleta es la {t}.',{t:spaced(mine.ticket)}),when+' '+many];if(g.phase==='soon')return [t('El juego empieza el {d}.',{d:day(g.from)})];if(g.phase==='over')return [t('El juego terminó el {d}.',{d:day(g.until)})];
      return g.todo.length?[t('Tienes una papeleta esperándote.'),when]:[t('Coge tu papeleta el día que vengas al local o recojas un pedido de la web.'),when];
    }
    const r=last===undefined?null:last?t('¡Te ha tocado! {p}.',{p:nom(find(last))}):t('Esta vez no hay premio.'),n=g.todo.length;
    const next=g.phase==='soon'?t('El juego empieza el {d}.',{d:day(g.from)}):g.phase==='over'?t('El juego terminó el {d}.',{d:day(g.until)}):n>1?t('Tienes {n} jugadas: una por cada día que has venido.',{n}):n?t('Tienes una jugada.'):g.when==='dia'?t('Hoy ya has jugado. Vuelve mañana.'):t('Tienes una jugada por cada día que vienes al local o recoges un pedido de la web.');
    return r?[r,next]:[next,g.phase==='open'?t('Puedes jugar hasta el {d}.',{d:day(g.until)}):''];
  }
  const fold=(key,title,...kids)=>{const d=h('details',{'data-ju-pliegue':key,open:!!folds[key]},h('summary',{},t(title)),...kids);d.ontoggle=()=>{folds[key]=d.open};return d};
  function prizes(g){
    const C=colours(brand.accent),none=100-g.prizes.reduce((s,p)=>s+(p.left?p.chance:0),0),draw=g.kind==='sorteo';
    return [h('h3',{},t(draw?'Premios del sorteo':'Premios y probabilidad')),h('ul',{'data-ju-premios':''},g.prizes.map((p,i)=>{const b=h('b',{'aria-hidden':'true'},String(i+1));b.style.background=C[i];return h('li',{},b,h('span',{},h('strong',{},nom(p)),h('small',{},draw?(p.stock===1?t('1 unidad'):t('{n} unidades',{n:p.stock})):p.left?t('{c} de cada 100',{c:p.chance})+' · '+(p.left===1?t('Queda 1'):t('Quedan {n}',{n:p.left})):t('Agotado: ya no puede tocar'))))}),
      !draw&&none>0?h('li',{},h('b',{class:'no','aria-hidden':'true'},'–'),h('span',{},h('strong',{},t('Sin premio')),h('small',{},t('{c} de cada 100',{c:none})))):null)];
  }
  function fair(g){
    if(g.kind!=='sorteo'||!g.seal)return null;const r=g.result,b=h('button',{type:'button',class:'ghost','data-ju-repetir':''},t('Repetir la cuenta aquí')),out=h('p',{role:'status','data-ju-cuenta':''},check?t(check):'');
    b.onclick=async()=>{const w=await drawWinners(g,r.seed,r.tickets);check=await sha(r.seed)===g.seal&&JSON.stringify(w)===JSON.stringify(r.winners)?'La cuenta sale igual: mismas papeletas y misma huella.':'La cuenta no sale igual. Avisa al local.';out.textContent=t(check)};
    return [r?h('h3',{},t('Papeletas con premio')):null,r?h('ul',{'data-ju-ganadoras':''},g.prizes.filter(p=>r.winners.some(w=>w.prize===p.id)).map(p=>h('li',{},h('span',{},h('strong',{},nom(p)),h('small',{class:'ju-tk'},r.winners.filter(w=>w.prize===p.id).map(w=>h('span',{},spaced(w.ticket)))))))):null,
      fold('limpio','Cómo comprobar que el sorteo es limpio',h('p',{},t('Antes de sortear guardamos un número secreto y enseñamos su huella. Al sortear enseñamos el número. Con él, cualquiera puede repetir la cuenta y ver que salen las mismas papeletas.')),h('small',{},t('Huella'),h('code',{},g.seal)),r?h('small',{},t('Número secreto'),h('code',{},r.seed)):null,r?b:null,out)];
  }
  function paint(){
    const had=box.contains(document.activeElement)?document.activeElement.dataset.ju:null,g=S?.game;
    if(!S){box.replaceChildren(h('h2',{id:'ju-t'},t('Tus premios')),h('p',{class:'ju-dice'},t(failed?'No se ha podido cargar el juego.':'Cargando el juego…')),failed?h('button',{type:'button',onclick:()=>{failed=false;paint();load()}},t('Volver a intentarlo')):'',voz);return}
    if(!g&&!S.prizes.length){box.replaceChildren();box.hidden=true;return}box.hidden=false;board();const kids=[h('h2',{id:'ju-t'},t(g?TITLE[g.kind]:'Tus premios'))];
    if(g){
      const [a,b]=status(g),can=!live&&!wait&&g.todo.length>0,mesa=h('div',{class:'ju-mesa','data-juego':g.kind},caja);kids.push(mesa,h('p',{class:'ju-dice'},h('strong',{},a),b||null));
      if(live)kids.push(h('button',{type:'button',class:'ghost','data-ju':'ya',onclick:()=>art.finish()},t(g.kind==='carta'?'Darle la vuelta':g.kind==='rasca'?'Descubrir sin rascar':'Ver el resultado ya')));
      if(can||wait){const c=h('input',{type:'checkbox','data-ju':'acepto',checked:yes});c.checked=yes;c.onchange=()=>{yes=c.checked;if(yes&&said[0]==='Marca la casilla para jugar.')say()};
        kids.push(h('label',{class:'ju-si'},c,h('span',{},t('Tengo 18 años o más y acepto las bases.'))),h('button',{type:'button','data-ju':'jugar',onclick:go,disabled:wait},t(wait?'Un momento…':GO[g.kind])))}
      const own=en()&&g.termsEn;kids.push(...mine(g),h('small',{class:'ju-libre'},t('Jugar es gratis.')),fold('bases','Bases del juego',en()&&!own?h('p',{},t('Las bases solo están en español.')):null,h('div',{class:'ju-bases',lang:own?'en':'es'},own||g.terms)),...prizes(g),...[fair(g)].flat().filter(Boolean));
    }
    if(!g)kids.push(...mine(null));kids.push(voz);box.replaceChildren(...kids);if(had)box.querySelector(`[data-ju="${had}"]`)?.focus({preventScroll:true});
  }
  function mine(g){
    const kids=[];if(S.prizes.length){const T=Date.now();if(g)kids.push(h('h3',{},t('Tus premios')));kids.push(h('ul',{'data-ju-mios':''},S.prizes.map(p=>h('li',{},h('span',{},h('strong',{},nom(p)),h('small',{},p.givenAt?t('Entregado el {d}.',{d:day(p.givenAt)}):Date.parse(p.until)>T?t('Recógelo hasta el {d}.',{d:day(p.until)}):t('Caducó el {d}.',{d:day(p.until)})))))));
      if(code){kids.push(h('button',{type:'button','data-ju':'codigo','aria-expanded':String(!!open),onclick:show},t(open?'Esconder el código':'Enseñar mi código')));if(open)kids.push(qr())}}
    return kids;
  }
  function qr(){const q=window.qrcode(0,'M');q.addData(code,'Alphanumeric');q.make();const x=h('div');x.innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true});const s=x.firstElementChild;s.setAttribute('role','img');s.setAttribute('aria-label',t('Código para el local'));return h('div',{class:'ju-qr','data-code':code},s,h('p',{},t('Enséñalo en el local para recoger tu premio. Vale hasta las {h} y se renueva solo.',{h:new Date(until).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})})))}
  function take(r){const looking=!!open;const given=()=>S?.prizes.filter(p=>p.givenAt).length??0,was=given();S={game:r.game,prizes:r.prizes||[]};failed=false;if(!r.code){code=null;open=0}else if(!code||until-Date.now()<90e3){code=r.code;until=Date.parse(r.until)}
    if(looking&&given()>was){open=0;say('Premio entregado. ¡Que aproveche!')}}
  async function load(){const r=await ask().catch(()=>null);if(dead||live||wait)return false;if(r?.status===404&&r.ok===false){host.replaceChildren();return false}if(!r?.ok){if(!S){failed=true;paint()}return false}const k=JSON.stringify([S,code,open]);take(r);if(k!==JSON.stringify([S,code,open]))paint();return true}
  async function go(){
    if(wait||live)return;if(!yes){say('Marca la casilla para jugar.');return box.querySelector('[data-ju=acepto]').focus()}
    const g=S.game,event=g.todo[0];wait=true;say();paint();const r=await play(event).catch(()=>null);wait=false;if(dead)return;
    if(!r?.ok){say(!r||!r.status?'No hay conexión. Si habías jugado, tu resultado está guardado: vuelve a intentarlo.':r.reason==='over'?'El juego ya ha terminado.':'No se ha podido jugar. Inténtalo otra vez.');paint();return void(r&&load())}
    const won=r.played.prize;
    if(g.kind==='sorteo'){take(r);await art.show(r.game.plays[0].ticket);say('Tu papeleta es la {t}.',{t:spaced(r.game.plays[0].ticket)});return paint()}
    /* el resultado no se escribe en ningún sitio hasta que el dibujo termina */
    live=r;const seen=art.show(won,{calm:calm()});if(!calm())paint();await seen;if(dead)return;live=null;last=won;take(r);won?say('¡Te ha tocado! {p}.',()=>({p:nom(find(won))})):say('Esta vez no hay premio.');paint();
  }
  async function show(){
    say();if(open){open=0;clearTimeout(timer);return paint()}try{await script('./vendor/qrcode-generator.js','qrcode')}catch{return say('No se ha podido cargar el juego.')}
    if(until-Date.now()<90e3){code=null;await load()}if(dead||!code)return paint();open=Date.now();paint();box.querySelector('.ju-qr')?.scrollIntoView?.({block:'nearest'});clearTimeout(timer);timer=setTimeout(watch,every);
  }
  async function watch(){if(dead||!open)return;if(Date.now()-open>openFor){open=0;return paint()}if(!document.hidden)await load();timer=setTimeout(watch,every)}
  const off=I.onChange(()=>{if(dead)return;say(...said);paint()});paint();letters().then(()=>{if(!dead&&art&&!art.busy()&&!live)art.again()});load();
  return {state:()=>S,busy:()=>!!live||wait,destroy(){dead=true;clearTimeout(timer);off();art?.destroy();box.remove()}};
}
