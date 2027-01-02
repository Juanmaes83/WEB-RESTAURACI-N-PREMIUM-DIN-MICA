/* F59 · Studio · Previsión (2/1/2027, dormida con PREVISION_TEST). En «Reservas» del Studio y en «Servicio» del móvil.
   La mesa puesta: un plato por persona. Entero, ya reservado; con la línea a trazos, el que suele llegar después. Las cuentas son las de commerce/prevision.mjs.
   Ver docs/PREVISION.md */
import {EN} from './prevision-en.mjs';
import {MINIMO,SEMANAS} from './commerce/prevision.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(4))if(k!=null&&k!==false&&k!=='')n.append(k);return n};
const need=()=>window.RestaurantIdiomas?Promise.resolve():new Promise((ok,no)=>{const s=h('script',{src:new URL('./dos-idiomas.js',import.meta.url).href});s.onload=ok;s.onerror=no;document.head.append(s)});
const A=p=>new URL('./assets/biblioteca/momentos-horas-grupos/'+p,import.meta.url).href,U=':is(#studio,body) .prv',SERIF='var(--serif,"Playfair Display",Georgia,serif)',TR={manana:'Por la mañana',mediodia:'Mediodía',noche:'Noche'};
const TRAZOS='repeating-linear-gradient(135deg,#1c5a45 0 2px,#dfe9e2 2px 7px)';
const CSS=`${U}{--tinta:#1d1b17;--suave:#565044;--linea:#d6cfc1;--ya:#1c5a45;display:block;container-type:inline-size;min-width:0;font-family:inherit;font-weight:400;font-size:16px;line-height:1.45;color:var(--tinta)}
${U} *{box-sizing:border-box;max-width:none}${U} :is(h3,h4,h5,p,ul,ol,li,div,section,table,caption,th,td){margin:0;padding:0;border:0;list-style:none;color:inherit;letter-spacing:0;text-transform:none;min-width:0}${U} :is(p,li,span,b,th,td,caption){font-family:inherit;font-size:inherit;line-height:inherit;text-align:left}
${U} h3{font:400 clamp(27px,7.4cqi,38px)/1.1 ${SERIF};text-wrap:balance}${U} h3+p{margin-top:8px;max-width:60ch;color:var(--suave)}${U} h4{font:400 clamp(26px,7.4cqi,42px)/1.12 ${SERIF};text-wrap:balance;font-variant-numeric:lining-nums;outline:0}${U} h5{font-family:inherit;font-weight:600;font-size:17px;line-height:1.3}
${U} button,${U} summary{min-height:44px;font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;letter-spacing:0;text-transform:none;color:var(--tinta);cursor:pointer}${U} :is(button,summary,h4):focus-visible{outline:3px solid #1d4f91;outline-offset:2px}${U} .prv-otra{margin-top:12px;padding:9px 16px;border:1px solid var(--tinta);border-radius:0;background:transparent;box-shadow:none}
${U} .prv-d{display:grid;margin-top:20px;border-top:1px solid var(--linea)}${U} .prv-d button{display:grid;grid-template-columns:6.6em minmax(0,1fr) 2.6em;gap:12px;align-items:center;width:100%;min-height:52px;margin:0;padding:8px 10px;border:0;border-bottom:1px solid var(--linea);border-radius:0;background:transparent;box-shadow:none;text-align:left}${U} .prv-d button[aria-pressed=true]{background:#efe7d4;box-shadow:inset 5px 0 0 var(--tinta)}
${U} .prv-d span{font-weight:400}${U} .prv-d [aria-pressed=true] span{font-weight:700}${U} .prv-d b{font:400 23px/1 ${SERIF};text-align:right;font-variant-numeric:lining-nums tabular-nums}${U} .prv-d em{grid-column:2/-1;font-style:normal;font-weight:400;color:var(--suave)}${U} .prv-b{display:flex;gap:2px;height:16px}${U} .prv-b i{display:block;height:100%;width:var(--w)}${U} .prv-b i:first-child{background:var(--ya)}${U} .prv-b .mas{background:${TRAZOS};border:1px solid var(--ya);border-radius:0 4px 4px 0}
${U} .prv-ley{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:12px;font-size:15px;color:var(--suave)}${U} .prv-ley span{display:flex;align-items:center;gap:8px}${U} .prv-ley i{flex:none;width:22px;height:14px;background:var(--ya)}${U} .prv-ley .mas{background:${TRAZOS};border:1px solid var(--ya)}
${U} .prv-h{margin-top:30px}${U} .prv-h>p{margin-top:8px;max-width:56ch;color:var(--suave)}${U} .prv-s{margin-top:26px}${U} .prv-s h5{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px;padding-bottom:8px;font:400 25px/1.15 ${SERIF};font-variant-numeric:lining-nums}${U} .prv-s h5 b{font:inherit}
${U} .prv-m{display:flex;flex-wrap:wrap;gap:8px;padding:18px clamp(12px,4cqi,24px);background:#e9e3d6 url("${A('mantel-dia.webp')}") center/cover;box-shadow:inset 0 0 0 1px #0002}${U} .prv-m.noche{background:#17120d url("${A('mantel-noche.webp')}") center/cover}${U} .prv-m i{display:block;width:30px;aspect-ratio:1;border-radius:50%}${U} .prv-m .ya{background:radial-gradient(circle,#fff 0 46%,#d9d2c2 48% 51%,#fffdf8 54%);border:2px solid var(--ya);box-shadow:0 3px 5px #0006}${U} .prv-m .mas{border:2px dashed #4a4233}${U} .prv-m.noche .mas{border-color:#eadfc6}
${U} .prv-s>p{margin-top:12px;max-width:62ch}${U} .prv-s>p+p{margin-top:6px}${U} .prv-s .prv-n{color:var(--suave)}${U} details{margin-top:8px}${U} summary{display:flex;align-items:center;width:max-content;max-width:100%;list-style:none;text-decoration:underline;text-underline-offset:4px}${U} summary::-webkit-details-marker{display:none}
${U} table{width:100%;max-width:560px;border-collapse:collapse;font-variant-numeric:tabular-nums}${U} caption{padding:0 0 8px;color:var(--suave)}${U} :is(th,td){padding:9px 8px 9px 0;border-bottom:1px solid var(--linea);vertical-align:bottom;font-weight:400}${U} thead th{font-weight:600;border-bottom:2px solid var(--tinta)}${U} :is(th,td):not(:first-child){width:31%;padding-right:0;text-align:right}
${U} .prv-a{margin-top:34px;padding:20px clamp(14px,4cqi,26px) 24px;background:#efe7d4}${U} .prv-a>p{margin-top:6px;max-width:60ch}${U} .prv-a table{margin-top:14px}${U} .prv-a :is(th,td){border-bottom-color:#b9ae98}${U} .prv-f{margin-top:22px;color:var(--suave);max-width:62ch}
@container(min-width:820px){${U} .prv-col{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-template-rows:auto 1fr;column-gap:48px;align-items:start}${U} .prv-col>.prv-h{grid-column:2;grid-row:1/3}${U} .prv-h{margin-top:16px}}
@media(prefers-reduced-motion:no-preference){${U} .prv-m.pon i{animation:prv-pon .4s cubic-bezier(.2,.8,.2,1) both;animation-delay:min(calc(var(--i)*14ms),700ms)}@keyframes prv-pon{from{opacity:0;transform:translateY(-10px) scale(.9)}}}
@media(forced-colors:active){${U} :is(.prv-b i,.prv-m i,.prv-ley i){forced-color-adjust:none}${U} .prv-d button[aria-pressed=true]{outline:3px solid Highlight;outline-offset:-3px}}`;

export async function enabled({projectId,fetchImpl=fetch}={}){try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'prevision-status'})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}

export async function mountPrevision(host,{call}){
  await need();const I=window.RestaurantIdiomas,t=I.t;I.add(EN);if(!document.getElementById('prv-css'))document.head.append(h('style',{id:'prv-css'},CSS));
  const voz=h('p',{role:'status',style:'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'}),cuerpo=h('div'),box=h('div',{class:'prv','data-prevision-panel':''},cuerpo,voz);host.append(box);
  let D=null,mal='',dia='',abierto='';
  const loc=()=>I.lang()==='en'?'en-GB':'es-ES',fecha=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString(loc(),{timeZone:'UTC',...o}),gente=n=>t(n===1?'{n} persona':'{n} personas',{n}),
    diaN=i=>new Date(Date.parse(D.hoy+'T12:00:00Z')+i*864e5).toISOString().slice(0,10),sem=d=>fecha(d,{weekday:'long'}),
    /* «viernes» ya es plural; «sábado» y «domingo», no */
    sems=d=>{const s=sem(d);return I.lang()==='en'?s+'s':s.endsWith('s')?s:s+'s'},corto=d=>fecha(d,{day:'numeric',month:'short'}),
    nombre=d=>d===D.hoy?t('Hoy'):d===diaN(1)?t('Mañana'):(s=>s[0].toUpperCase()+s.slice(1))(fecha(d,{weekday:'long',day:'numeric'})),
    de=s=>s.pasado?s.vino:s.total??s.ya,
    /* si falta la cuenta de un servicio, del día solo se dice lo reservado: no se suman cosas distintas */
    cuenta=x=>{const sabe=x.servicios.length>0&&x.servicios.every(s=>s.pasado||s.total!==undefined),f=s=>s.pasado?s.vino:sabe?s.total:s.ya,total=x.servicios.reduce((n,s)=>n+f(s),0);return {sabe,total,ya:sabe?x.servicios.reduce((n,s)=>n+Math.min(s.pasado?s.vino:s.ya,f(s)),0):total}};

  function semana(){
    const C=D.dias.map(x=>({x,...cuenta(x)})),tope=Math.max(1,...C.map(c=>c.total));
    return h('div',{},h('ul',{class:'prv-d'},C.map(({x,ya,total,sabe})=>h('li',{},h('button',{type:'button','data-k':x.dia,'aria-pressed':String(x.dia===dia),onclick:()=>{dia=x.dia;pinta(x.dia);const q=cuerpo.querySelector('.prv-h');if(q&&q.getBoundingClientRect().top>innerHeight*.75)q.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}},
        h('span',{},nombre(x.dia)),x.cerrado?h('em',{},t('Cerrado')):!x.servicios.length||(!sabe&&!total)?h('em',{},t('Nada reservado')):[h('span',{class:'prv-b','aria-hidden':'true'},h('i',{style:`--w:${ya/tope*100}%`}),total>ya?h('i',{class:'mas',style:`--w:${(total-ya)/tope*100}%`}):null),h('b',{},String(total)),sabe?null:h('em',{},t('Solo lo reservado'))])))),
      h('p',{class:'prv-ley'},h('span',{},h('i'),t('Ya reservadas')),h('span',{},h('i',{class:'mas'}),t('Suelen llegar después'))));
  }
  function mesa(s){
    const n=de(s),ya=Math.min(s.ya,n),u=[1,2,5,10,20].find(x=>n/x<=60)||50,a=Math.round(ya/u),b=Math.max(0,Math.round(n/u)-a);
    return n?[h('div',{class:'prv-m pon '+s.tramo,role:'img','aria-label':s.pasado?gente(n):t('{a} ya reservadas y {b} que suelen llegar después',{a:ya,b:n-ya})},[...Array(a+b)].map((_,i)=>h('i',{class:i<a?'ya':'mas',style:`--i:${i}`}))),u>1?h('p',{class:'prv-n'},t('Cada plato son {n} personas.',{n:u})):null]:null;
  }
  function porque(s,d){
    if(s.pasado)return [h('p',{},t('Este servicio ya ha pasado.'))];
    const L=[],ds=sems(d),hay=t(s.ya===0?'Aún no hay ninguna reservada.':s.ya===1?'Hay una reservada.':'Hay {n} reservadas.',{n:s.ya});
    if(s.total===undefined){L.push(h('p',{},hay+' '+t('No se puede calcular cuántas más vendrán: hacen falta {m} {dias} con gente apuntada y hay {k}.',{m:MINIMO,dias:ds,k:s.base.length})))}
    else{
      const q={n:Math.abs(s.mas),dias:ds};
      L.push(h('p',{},hay+' '+t(s.mas===1?'Otros {dias}, a estas alturas, luego vino una más.':s.mas>0?'Otros {dias}, a estas alturas, luego vinieron {n} más.':s.mas===-1?'Otros {dias}, a estas alturas, al final vino una menos.':s.mas<0?'Otros {dias}, a estas alturas, al final vinieron {n} menos.':'Otros {dias}, a estas alturas, ya no cambió.',q)));
      L.push(h('p',{class:'prv-n'},t(s.desde===s.hasta?'Siempre ha sido así.':'Puede ir de {a} a {b}: el {dia} más flojo y el más fuerte de los que se miran.',{a:s.desde,b:s.hasta,dia:sem(d)})));
    }
    if(s.abiertos)L.push(h('p',{class:'prv-n'},t(s.abiertos===1?'Un {dia} no cuenta: quedaron reservas sin marcar si vinieron.':'{n} {dias} no cuentan: quedaron reservas sin marcar si vinieron.',{n:s.abiertos,dia:sem(d),dias:ds})));
    if(s.pedidos.total||s.pedidos.ya)L.push(h('p',{},s.pedidos.total===undefined?t(s.pedidos.ya===1?'Y un pedido para llevar, ya hecho.':'Y {n} pedidos para llevar, ya hechos.',{n:s.pedidos.ya}):t(s.pedidos.total===1?'Y un pedido para llevar.':'Y unos {n} pedidos para llevar.',{n:s.pedidos.total})));
    if(s.base.length){const k=d+s.tramo,x=h('details',{},h('summary',{'data-k':'d'+s.tramo},t('De dónde sale')),h('table',{},h('caption',{},t(s.base.length===1?'Un {dia} con gente apuntada, de los {m} últimos.':'{n} {dias} con gente apuntada, de los {m} últimos.',{n:s.base.length,m:SEMANAS,dia:sem(d),dias:ds})),h('thead',{},h('tr',{},h('th',{scope:'col'},t('Día')),h('th',{scope:'col'},t('Reservadas a estas alturas')),h('th',{scope:'col'},t('Vinieron')))),h('tbody',{},s.base.map(b=>h('tr',{},h('th',{scope:'row'},corto(b.dia)),h('td',{},String(b.antes)),h('td',{},String(b.vino)))))));x.open=abierto===k;x.addEventListener('toggle',()=>{if(x.open)abierto=k;else if(abierto===k)abierto=''});L.push(x)}
    return L;
  }
  function hoja(){
    const x=D.dias.find(d=>d.dia===dia),c=cuenta(x),vivo=x.servicios.some(s=>!s.pasado);
    const lema=x.cerrado?t('{dia}, cerrado.',{dia:nombre(dia)}):!x.servicios.length||(!c.sabe&&!c.total)?t('{dia}, nada reservado.',{dia:nombre(dia)}):t(!vivo?c.total===1?'{dia} ha venido una persona.':'{dia} han venido {g}.':!c.sabe?c.total===1?'{dia}, una reservada.':'{dia}, {n} reservadas.':c.total===1?'{dia}, una persona.':'{dia}, unas {g}.',{dia:nombre(dia),n:c.total,g:gente(c.total)});
    return h('section',{class:'prv-h','aria-labelledby':'prv-l'},h('h4',{id:'prv-l',tabindex:'-1'},lema),!x.cerrado&&!x.servicios.length?h('p',{},t('Tampoco hay otros {dias} con gente apuntada.',{dias:sems(dia)})):null,
      x.servicios.map(s=>h('section',{class:'prv-s','data-t':s.tramo},h('h5',{},h('span',{},t(TR[s.tramo])),h('b',{},s.pasado?gente(s.vino):s.total===undefined?t(s.ya===1?'{n} reservada':'{n} reservadas',{n:s.ya}):t('unas {n}',{n:s.total}))),mesa(s),porque(s,dia))));
  }
  function acierto(){
    if(D.error==null)return h('section',{class:'prv-a'},h('h5',{},t('¿Acierta?')),h('p',{},t('Aún no se puede saber. Cuando haya varios servicios seguidos apuntados, aquí verás lo que habría dicho la víspera y cuántos vinieron.')));
    return h('section',{class:'prv-a'},h('h5',{},t('¿Acierta?')),h('p',{},t(D.error===0?'En los últimos siete días, clavado.':D.error===1?'En los últimos siete días se ha ido, de media, en una persona por servicio.':'En los últimos siete días se ha ido, de media, en {n} personas por servicio.',{n:D.error})),
      h('table',{},h('thead',{},h('tr',{},h('th',{scope:'col'},t('Servicio')),h('th',{scope:'col'},t('Habría dicho la víspera')),h('th',{scope:'col'},t('Vinieron')))),h('tbody',{},D.prueba.map(p=>h('tr',{},h('th',{scope:'row'},fecha(p.dia,{weekday:'short',day:'numeric'})+' · '+t(TR[p.tramo]).toLowerCase()),h('td',{},String(p.dijo)),h('td',{},String(p.vino)))))));
  }
  function pinta(k=''){
    const cab=[h('h3',{id:'prv-t'},t('Cuánta gente se espera')),h('p',{},t('Los próximos siete días. Lo reservado, más lo que suele llegar después. No sale en tu web.'))];
    if(!D||mal){cuerpo.replaceChildren(...cab,h('p',{style:'margin-top:20px'},mal?t(mal):t('Echando cuentas…')),...(mal&&mal!==NO&&mal!==PAPEL?[h('button',{type:'button',class:'prv-otra','data-k':'otra',onclick:()=>lee()},t('Probar otra vez'))]:[]));return}
    cuerpo.replaceChildren(...cab,h('div',{class:'prv-col'},semana(),hoja(),acierto()),
      h('p',{class:'prv-f'},t('Calculado a las {h} con el libro de reservas.',{h:D.hora})+' '+t('No sabe de fiestas, partidos ni lluvia: eso lo pones tú.')+(D.sedes>1?' '+t('Suma todos tus locales.'):'')));
    if(k)[...cuerpo.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k)?.focus({preventScroll:true});
  }
  const NO='Aún no está disponible. Falta poner en marcha su base.',PAPEL='Tu papel no puede ver esto.';
  async function lee(){
    if(!D){mal='';pinta()}
    const r=await call({action:'prevision'}).catch(()=>({}));
    if(!r.ok){if(D)return;mal=r.reason==='unavailable'||r.reason==='off'?NO:r.reason==='role'?PAPEL:r.reason==='session'?'Tu sesión ha caducado. Vuelve a entrar.':'No se ha podido calcular.';pinta();return}
    const k=cuerpo.contains(document.activeElement)?document.activeElement.dataset.k:'';D=r;mal='';
    /* se abre por hoy si aún queda servicio; si no, por el primer día con gente */
    if(!D.dias.some(x=>x.dia===dia))dia=(D.dias.find(x=>x.servicios.some(s=>!s.pasado))||D.dias[0]).dia;
    pinta(k);
  }
  I.onChange(()=>pinta());await lee();return {lee};
}

export async function mount(panel,{token,projectId}){
  if(!panel||panel.querySelector('[data-prevision-panel]'))return null;
  const call=async b=>(await fetch('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},body:JSON.stringify({restaurantId:projectId,...b})})).json();
  const sec=h('section',{class:'rs-bill','aria-labelledby':'prv-t'});panel.append(sec);const m=await mountPrevision(sec,{call});let visto=false;
  new IntersectionObserver(e=>{const v=e.some(x=>x.isIntersecting);if(v&&!visto&&!sec.contains(document.activeElement))m.lee();visto=v}).observe(sec);return m;
}
