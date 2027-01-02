/* C47 · Rondas de mesa, en el móvil del cliente (2/1/2027, dormida con RONDAS_MESA_TEST). La monta mesa-pedir.mjs cuando mesa-carta dice rondas:true.
   Una persona abre la ronda, los demás añaden lo suyo y quien la abrió paga todo junto. Lo que eliges se apunta solo: no hay un paso de más.
   Aquí no se decide nada: los topes, quién manda y si está pagada lo dice el servidor. Ver docs/RONDAS-DE-MESA.md */
import {cuenta,sillas} from './commerce/ronda.mjs';
import {EN} from './mesa-ronda-en.mjs';
const MAL={barra:'Máximo {n} bebidas de barra por persona en cada ronda.','tope-persona':'Máximo {n} platos por persona en cada ronda.',tope:'La ronda está llena: no caben más de {n} platos.',llena:'En esta ronda ya no cabe nadie más.',muchas:'Esta mesa ya tiene varias rondas abiertas. Únete a una.',otra:'Ya estás en otra ronda de esta mesa.',fuera:'Ya no estás en esa ronda.',manda:'Solo puede hacerlo quien abrió la ronda.',
  paying:'Se está pagando: ahora no se puede cambiar nada.',paid:'Esta ronda ya está pagada.',gone:'Esa ronda ya no está abierta.',pago:'El pago ya se ha empezado. Si no se paga, la ronda se cierra sola.',vacia:'No queda nada que se pueda pedir. Elegid otra cosa.',cerrado:'El local está cerrado ahora. Puedes mirar la carta, pero no pedir.',paused:'La cocina va llena y ahora no entran más pedidos. Prueba otra vez a las {h} o llama al camarero.',mesa:'Esta mesa no está activa. Pide ayuda al personal.',nombre:'Escribe tu nombre.'};
const RED='Sin conexión. Vuelve a intentarlo.',NO='No se ha podido. Vuelve a intentarlo.';
export async function crea(C){
  const {h,t,I,root,code,doc=document}=C;I.add(EN);
  if(!doc.getElementById('mr-css'))await new Promise(ok=>{const l=h('link',{rel:'stylesheet',href:new URL('./mesa-ronda.css',import.meta.url).href,id:'mr-css'});l.onload=l.onerror=ok;doc.head.append(l)});
  const KL='fs-ronda:'+code,llave=(()=>{let k='';try{k=localStorage.getItem(KL)||''}catch{}if(!/^[0-9a-f-]{36}$/.test(k)){const b=crypto.getRandomValues(new Uint8Array(16));k=[...b].map(x=>x.toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/,'$1-$2-$3-$4-');try{localStorage.setItem(KL,k)}catch{}}return k})();
  let V={rondas:[],mia:null},listo=false,pendiente=false,reloj=0,cola=Promise.resolve(),bien={},nota='',mal=false,sacar='',caida=0,pagando=false,ultima='',firma='',turno=0;
  const api=async(action,b={})=>{try{const r=await C.post('/api/quotes',{action,code,llave,...b});return r.status>=500?{status:0}:r}catch{return {status:0}}};
  const di=r=>t(!r.status?RED:MAL[r.reason]||NO,{n:r.max,h:r.vuelve});
  const mias=()=>Object.entries(C.bolsa).map(([k,qty])=>{const [id,v,ex]=C.parte(k);return {id,v,ex,qty}}),aBolsa=L=>C.limpia(Object.fromEntries(L.map(l=>[C.clave(l.id,l.v,l.ex),l.qty])),C.D.items);
  const quieta=()=>!!V.mia&&V.mia.state==='paying';
  const visto=id=>{try{return sessionStorage.getItem('fs-ronda-vista')===id}catch{return false}},ver=id=>{try{sessionStorage.setItem('fs-ronda-vista',id)}catch{}};
  const mia=()=>V.mia&&!(V.mia.state==='paid'&&visto(V.mia.id))?V.mia:null;
  /* lo que dice el servidor. Lo mío manda en este móvil mientras está sin guardar */
  function toma(r){
    if(!('mia' in r))return false;const a=V.mia,b=r.mia;V={rondas:r.rondas||[],mia:b||null};caida=0;
    if(!listo&&b&&b.state!=='paid'){C.bolsa=bien=aBolsa(b.gente.find(g=>g.yo)?.lines||[])}
    if(b?.state==='paid'&&!visto(b.id)&&a?.state!=='paid'){pendiente=false;const q={...C.bolsa};for(const l of b.gente.find(g=>g.yo)?.lines||[]){const k=C.clave(l.id,l.v,l.ex);if((q[k]||0)>l.qty)q[k]-=l.qty;else delete q[k]}C.bolsa=q;nota='';mal=false}
    if(listo&&a&&!b){pendiente=false;nota=t(a.manda?'Has cerrado la ronda.':'Ya no estás en la ronda de {h}. Lo que elegiste sigue aquí.',{h:a.host});mal=false}
    listo=true;return true;
  }
  /* si la ronda se acaba estando en su pantalla, se vuelve a la carta: ahí se lee por qué y sigue lo elegido */
  const pinta=()=>{if(!mia()&&root.classList.contains('mr-p')){if(C.enRonda())history.replaceState(null,'',location.pathname+location.search);C.pinta(true)}else C.pinta()};
  const huella=()=>JSON.stringify([V,nota,mal,sacar,caida>1,pagando,pendiente]);
  function repinta(fuerza){const f=huella();if(!fuerza&&f===firma)return;firma=f;if(root.querySelector('dialog[open]'))return;
    const k=doc.activeElement?.closest?.('[data-k]')?.dataset.k,enRonda=root.classList.contains('mr-p'),y=scrollY;
    if(C.enRonda()&&(mia()||enRonda))pinta();else if(root.querySelector('.mr-c')){root.querySelector('.mr-c').replaceWith(tarjeta());C.barra()}
    scrollTo(0,y);if(k)(root.querySelector(`[data-k="${CSS.escape(k)}"]:not([disabled])`)||root.querySelector('h1'))?.focus({preventScroll:true})}
  /* guardar lo mío: de uno en uno y siempre la lista entera */
  const pon=()=>cola=cola.then(async()=>{const m=V.mia;if(!m||!pendiente||m.state!=='open')return;const quise={...C.bolsa},r=await api('ronda-pon',{id:m.id,nombre:C.nombre,lineas:mias()});
    if(!r.status){caida++;repinta();return}
    const igual=JSON.stringify(quise)===JSON.stringify(C.bolsa);if(r.ok){bien=quise;if(igual)pendiente=false}else{nota=di(r);mal=true;const q={...C.bolsa};
      /* se pasó de un tope: se quita de lo último que tocó hasta que quepa, no todo lo que llevaba */
      if(['barra','tope','tope-persona'].includes(r.reason)&&(q[ultima]||0)>(bien[ultima]||0)){if(--q[ultima]<1)delete q[ultima];C.bolsa=q;setTimeout(pon)}else{pendiente=false;C.bolsa={...bien}}}
    toma(r);if(!r.ok)pinta();repinta()});
  function cambia(k){ultima=k;if(!V.mia||V.mia.state!=='open')return;pendiente=true;nota='';mal=false;clearTimeout(reloj);reloj=setTimeout(pon,350)}
  async function mira(){if(doc.hidden||pagando)return;if(pendiente){clearTimeout(reloj);return pon()}const n=++turno,r=await api('ronda-ver');if(n!==turno||pendiente||pagando)return;if(r.ok)toma(r);else caida++;repinta()}
  (function late(){setTimeout(async()=>{if(!root.isConnected)return;await mira();late()},V.mia?4000:9000)})();
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)mira()});

  /* la hoja del nombre: para abrir una ronda o unirse a una */
  function hoja(r,vuelve){
    const i=h('input',{type:'text',id:'mr-nombre',autocomplete:'given-name',maxLength:40,value:C.nombre,'aria-describedby':'mr-n mr-mal'}),m=h('p',{class:'mp-mal',id:'mr-mal',role:'alert'}),b=h('button',{type:'submit',class:'mp-si mp-pagar'},t(r?'Unirme':'Abrir la ronda')),x=h('button',{type:'button',class:'mp-cierra','aria-label':t('Cerrar')},'×');
    const f=h('form',{noValidate:true},h('div',{class:'mp-h-cab'},h('h2',{id:'mr-t',tabIndex:-1},r?t('La ronda de {h}',{h:r.host}):t('Abrir una ronda')),x),h('p',{},t(r?'Lo que elijas se apunta en su ronda. Paga {h}.':'Los demás escanean el mismo QR y se unen. Tú pagas la ronda entera.',{h:r?.host})),h('label',{htmlFor:'mr-nombre'},t('Tu nombre'),i),h('p',{class:'mp-nota',id:'mr-n'},t('Lo ven los de tu mesa y la cocina.')),m,b);
    const d=h('dialog',{class:'mp-hoja','aria-labelledby':'mr-t'},f);x.onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};i.oninput=()=>{i.removeAttribute('aria-invalid');m.textContent=''};
    let hecho=false;d.onclose=()=>{d.remove();if(hecho)location.hash='#pedido';else{repinta(true);root.querySelector(`[data-k="${vuelve}"]`)?.focus()}};
    f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;C.nombre=i.value.trim();if(!C.nombre){i.setAttribute('aria-invalid','true');m.textContent=t('Escribe tu nombre.');i.focus();return}
      b.disabled=true;turno++;let z=r?{ok:true}:await api('ronda-abre',{nombre:C.nombre}),id=r?.id||z.mia?.id;
      if(z.ok){const y=await api('ronda-pon',{id,nombre:C.nombre,lineas:mias()});if(!y.ok&&!r)await api('ronda-sale',{id});z=y}
      b.disabled=false;if(!z.ok){m.textContent=di(z);b.focus();return}listo=true;bien={...C.bolsa};pendiente=false;nota='';mal=false;toma(z);hecho=true;d.close()};
    root.append(d);d.showModal();d.querySelector('h2').focus();
  }
  const personas=n=>t(n===1?'1 persona':'{n} personas',{n});
  function tarjeta(){
    const m=mia(),c=h('section',{class:'mr-c','aria-label':t('Pedir juntos')});
    if(nota&&!mia())c.append(h('p',{class:mal?'mr-mal':'mr-ok',role:mal?'alert':'status'},nota));
    if(m){const s=m.state==='paid'?'La ronda de {h} ya está pedida.':m.state==='paying'?'{h} está pagando la ronda. Ahora no se puede cambiar nada.':m.manda?'Tu ronda está abierta. Lo que elijas se apunta solo.':'Estás en la ronda de {h}. Lo que elijas se apunta solo.';
      c.append(h('h2',{},t('Ronda {n}',{n:m.n})),h('p',{},t(s,{h:m.host})),h('a',{class:'mp-b',href:'#pedido','data-k':'ver'},t('Ver la ronda')));return c}
    if(!C.D.abierto){c.hidden=!nota;return c}
    const a=h('button',{type:'button','data-k':'abrir',class:V.rondas.length?'':'mp-si'},t('Abrir una ronda'));a.onclick=()=>hoja(null,'abrir');
    c.append(h('h2',{},t('¿Pedís juntos?')),h('p',{},t('Uno abre la ronda, cada uno añade lo suyo desde su móvil y se paga de una vez.')),h('div',{class:'mr-b'},...V.rondas.map(r=>{const b=h('button',{type:'button',class:'mr-u',disabled:r.state!=='open','data-k':'une:'+r.id},h('span',{},t('Unirme a la ronda de {h}',{h:r.host})),h('small',{},r.state==='open'?personas(r.gente):t('Se está pagando')));b.onclick=()=>hoja(r,'une:'+r.id);return b}),a));
    return c;
  }
  const suma=()=>{const m=V.mia;return cuenta(m.gente.map(g=>g.yo&&m.state==='open'?{...g,lines:mias()}:g),C.D.items)};
  function barra(){const m=mia();if(!m||m.state==='paid')return null;const s=suma(),f=doc.createDocumentFragment();if(nota)f.append(h('p',{class:mal?'mr-mal':'mr-ok',role:mal?'alert':'status'},nota));f.append(h('a',{class:'mp-b mp-si',href:'#pedido'},h('span',{},t('Ver la ronda ({n})',{n:s.n})),h('span',{},C.euros(s.total))));return f}
  /* la mesa desde arriba: un plato por persona */
  function dibujo(m,s){
    const P=sillas(s.gente.length),d=h('div',{class:'mr-m','aria-hidden':'true','data-n':s.gente.length>8?'muchos':'pocos'},h('div',{class:'mr-t'},h('b',{},C.euros(s.total)),h('span',{},m.state==='paid'?t('Pedida'):m.state==='paying'?t('Pagando'):personas(s.gente.length))));
    s.gente.forEach((g,i)=>{const e=h('div',{class:'mr-s'+(g.yo?' yo':'')+(g.n?' llena':'')},h('i',{},[...g.name][0].toLocaleUpperCase()),g.n?h('b',{},String(g.n)):null);e.style.left=P[i].x+'%';e.style.top=P[i].y+'%';d.append(e)});return d;
  }
  const accion=async(action,b,ok='')=>{turno++;const r=await api(action,b);sacar='';nota='';mal=false;if(toma(r)&&r.ok)nota=ok||nota;
    else{nota=di(r);mal=true}pinta();firma=huella();root.querySelector('h1')?.focus({preventScroll:true})};
  function persona(g,m){
    const abierta=m.state==='open',mio=g.yo&&abierta,L=h('ul',{class:'mr-l'},...g.L.map(({l,m:x})=>{const k=C.clave(l.id,l.v,l.ex),i=C.D.items.find(i=>i.id===l.id),n=i?C.nom(i):t('Un plato que ya no está en la carta');
      return h('li',x?{}:{class:'no'},h('span',{},mio?n:`${l.qty} × ${n}`,x?.elegido?h('small',{},x.elegido):null,x?null:h('small',{},t('Agotado: no se cobra'))),h('b',{},x?C.euros(x.unit*l.qty):'—'),mio&&x?C.cuantos(k,n+(x.elegido?', '+x.elegido:''),q=>{C.pinta();C.foco(q,k)}):null)}));
    const a=h('li',{class:'mr-g'+(g.yo?' yo':'')},h('div',{class:'mr-gc'},h('h3',{},g.name,g.yo?h('small',{},t('Tú')):null,g.paga?h('small',{},t(m.state==='paid'?'Ha pagado':'Paga')):null),h('b',{},C.euros(g.total))),g.L.length?L:h('p',{class:'mp-nota'},t(g.yo?'Aún no has elegido nada.':'Aún no ha elegido nada.')));
    if(mio)a.append(h('a',{class:'mp-atras',href:'#','data-k':'carta'},t('Añadir de la carta')));
    if(m.manda&&abierta&&!g.yo){if(sacar===g.id){const s=h('button',{type:'button','data-k':'si:'+g.id},t('Sacar a {h}',{h:g.name})),n=h('button',{type:'button','data-k':'no:'+g.id},t('No, que se quede'));s.onclick=()=>accion('ronda-saca',{id:m.id,quien:g.id},t('{h} ya no está en la ronda.',{h:g.name}));n.onclick=()=>{sacar='';C.pinta();root.querySelector(`[data-k="saca:${g.id}"]`)?.focus()};a.append(h('p',{class:'mp-nota'},t('Se quita lo que ha elegido y no podrá volver a entrar.')),h('div',{class:'mr-b'},s,n))}
      else{const s=h('button',{type:'button',class:'mp-atras','data-k':'saca:'+g.id,'aria-label':t('Sacar a {h} de la ronda',{h:g.name})},t('Sacar de la ronda'));s.onclick=()=>{sacar=g.id;C.pinta();root.querySelector(`[data-k="no:${g.id}"]`)?.focus()};a.append(s)}}
    return a;
  }
  async function paga(b){
    if(pagando)return;pagando=true;turno++;b.disabled=true;b.textContent=t('Abriendo el pago…');clearTimeout(reloj);
    const fin=(x,si=false)=>{pagando=false;nota=x;mal=!si;pinta();firma=huella();root.querySelector('.mp-pagar,h1')?.focus()};
    if(pendiente)await pon();await cola;if(pendiente||mal){pagando=false;if(!mal){nota=t(RED);mal=true}C.pinta();root.querySelector('h1').focus();return}
    const z=await api('ronda-paga',{id:V.mia.id}),antes=suma().total;
    if(z.status!==201||!z.quote){toma(z);return fin(di(z))}
    try{
      if(z.quote.breakdown?.totalMinor!==antes){const s=await api('ronda-sigue',{id:V.mia.id});toma(s);if(!await C.trae())return;return fin(t('Ha cambiado algo: ahora son {p}. Míralo y vuelve a pulsar «Pagar».',{p:C.euros(z.quote.breakdown.totalMinor)}))}
      await C.paga(z.quote);
    }catch{toma(await api('ronda-sigue',{id:V.mia.id}));fin(t('No se pudo abrir el pago. No se ha cobrado nada. Vuelve a intentarlo.'))}
  }
  function pantalla(atras){
    const m=mia(),s=suma(),E=[];root.className='pedido mr-p';
    const estado=m.state==='paid'?'Ronda pedida. Ya está en la cocina y os la llevamos: {m}.':m.state==='paying'?(m.manda?'Estás pagando esta ronda. Nadie puede cambiar nada.':'{h} está pagando. Ahora no se puede cambiar nada.'):m.manda?'Diles que escaneen el QR de la mesa y se unan. Cuando estéis todos, paga.':'Paga {h}. Cuando lo haga, lo verás aquí.';
    if(nota)E.push(h('p',{class:mal?'mr-mal':'mr-ok',role:mal?'alert':'status'},nota));if(caida>1)E.push(h('p',{class:'mr-mal',role:'status'},t('Sin conexión. Lo intentamos solos; lo que ves puede no estar al día.')));
    const B=[];
    if(m.state==='paid'){const b=h('button',{type:'button',class:'mp-si mp-pagar','data-k':'otra'},t('Pedir algo más'));b.onclick=()=>{ver(m.id);pinta()};B.push(b)}
    else{if(m.manda){const b=h('button',{type:'button',class:'mp-si mp-pagar','data-k':'paga',disabled:!s.total},t(m.state==='paying'?'Seguir con el pago · {p}':'Pagar la ronda · {p}',{p:C.euros(s.total)}));b.onclick=()=>paga(b);B.push(b,h('p',{class:'mp-nota'},t('Pagas ahora con tarjeta, en la página segura de Stripe. No se suma a la cuenta de la mesa.')))}
      if(m.state==='paying'&&m.manda){const b=h('button',{type:'button','data-k':'sigue'},t('No he pagado: volver a abrir'));b.onclick=()=>accion('ronda-sigue',{id:m.id},t('La ronda vuelve a estar abierta.'));B.push(b)}
      if(m.state==='open'){const b=h('button',{type:'button',class:'mr-x','data-k':'sale'},t(m.manda?'Cerrar la ronda sin pedir':'Salir de la ronda'));b.onclick=()=>accion('ronda-sale',{id:m.id});B.push(b)}}
    root.replaceChildren(C.cab(m.state==='paid'?h('span',{}):atras),h('h1',{tabIndex:-1},t('Ronda {n} · {m}',{n:m.n,m:C.mesa()})),h('p',{class:'mr-e'},t(estado,{h:m.host,m:C.mesa()})),...E,dibujo(m,s),h('ul',{class:'mr-gs'},...s.gente.map(g=>persona(g,m))),h('p',{class:'mp-total'},h('span',{},t('Total de la ronda')),h('span',{'data-total':''},C.euros(s.total))),...B,h('p',{class:'mp-nota'},t('¿Alergias? Díselo al camarero antes de pedir.')),C.live);
    root.querySelector('[data-k=carta]')?.addEventListener('click',e=>{e.preventDefault();atras.click()});firma=huella();
  }
  const R={mia,quieta,cambia,tarjeta,barra,pantalla,async refresca(){const r=await api('ronda-ver');if(r.ok)toma(r);return r.ok===true},avisaQuieta(){C.live.textContent=t(MAL.paying)}};
  return await R.refresca()?R:null;
}
