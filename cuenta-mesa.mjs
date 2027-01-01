/* F60 · Dividir la cuenta (cuenta-mesa.html?r=<local>&c=<código de la mesa>, 1/1/2027). Dormida: CUENTA_CLARA_TEST.
   A partes iguales o cada uno lo suyo. Las cuentas están en commerce/cuenta.mjs: las partes suman el total al céntimo.
   · No cobra ni avisa a nadie: se paga al camarero. El servidor solo da la carta con sus precios; lo que se apunta no sale del móvil.
   · La propina empieza en «Sin propina». Ninguna opción viene marcada por nosotros para que se dé.
   · Lo apuntado dura hasta cerrar la pestaña. Ver docs/DIVIDIR-LA-CUENTA.md */
import {calcula,centimos,reparte,MAX_PERSONAS,MAX_LINEAS,MAX} from './commerce/cuenta.mjs';
import {EN} from './cuenta-mesa-en.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,CODE=/^[0-9a-f]{16}$/,PLATO='assets/biblioteca/momentos-antojo/plato-con-migas.webp';
const llano=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const nuevo=()=>({modo:'iguales',n:2,nombres:[],total:'',lineas:[],tique:'',dif:false,prop:'no',fija:''});
/* lo guardado en la pestaña puede venir roto: solo entra lo que tiene sentido */
export function lee(g){
  const s=nuevo(),t=(v,n)=>String(v??'').slice(0,n);if(!g||typeof g!=='object')return s;
  if(g.modo==='suyo')s.modo='suyo';if(Number.isInteger(g.n)&&g.n>1&&g.n<=MAX_PERSONAS)s.n=g.n;
  if(Array.isArray(g.nombres))s.nombres=g.nombres.slice(0,MAX_PERSONAS).map(x=>t(x,24));
  s.total=t(g.total,12);s.tique=t(g.tique,12);s.fija=t(g.fija,12);s.dif=g.dif===true;if(['5','10','euro','otra'].includes(g.prop))s.prop=g.prop;
  if(Array.isArray(g.lineas))s.lineas=g.lineas.filter(l=>l&&Number.isInteger(l.minor)&&l.minor>0&&l.minor<=MAX&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<100&&l.name).slice(0,MAX_LINEAS).map(l=>({k:t(l.k,80),name:t(l.name,160),...(l.id?{id:t(l.id,120),v:t(l.v,120)}:{}),minor:l.minor,qty:l.qty,de:Array.isArray(l.de)?[...new Set(l.de)].filter(x=>Number.isInteger(x)&&x>=0&&x<s.n):[]}));
  return s;
}
export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch}={}){
  const I=globalThis.RestaurantIdiomas,t=I.t,q=new URLSearchParams(loc.search),r=q.get('r')||'',code=q.get('c')||'',doc=document;I.add(EN);
  if(q.get('l')==='en')doc.documentElement.lang=doc.documentElement.dataset.locale='en';
  const h=(k,o={},...n)=>{const e=doc.createElement(k);for(const [a,v] of Object.entries(o))if(a==='class')e.className=v;else if(a in e&&a!=='list')e[a]=v;else e.setAttribute(a,v);e.append(...n.filter(x=>x!=null&&x!==false));return e};
  root.className='cc';
  const aviso=(frase,estado,otra)=>{const pinta=()=>{const b=otra&&h('button',{type:'button',class:'mp-si'},t('Volver a intentarlo'));if(b)b.onclick=()=>{root.replaceChildren(h('p',{},t('Cargando…')));carga()};root.replaceChildren(h('h1',{},t('Dividir la cuenta')),h('p',{role:'status'},t(frase)),...(b?[b]:[]))};doc.title=t('Dividir la cuenta');repinta=pinta;pinta();doc.documentElement.dataset.cuenta=estado};
  let repinta=()=>{};I.onChange(()=>repinta());
  if(!UUID.test(r)||!CODE.test(code)){aviso('Este código de mesa no es válido. Pide ayuda al personal.','mal');return null}
  const K='fs-cuenta:'+r+':'+code;let D=null,S;try{S=lee(JSON.parse(sessionStorage.getItem(K)))}catch{S=nuevo()}
  const guarda=()=>{try{sessionStorage.setItem(K,JSON.stringify(S))}catch{}};
  const euros=m=>(m/100).toLocaleString(I.lang()==='en'?'en-GB':'es-ES',{style:'currency',currency:D?.currency||'EUR'});
  const quien=i=>S.nombres[i]?.trim()||t('Persona {n}',{n:i+1}),mesa=()=>D?.label||t('tu mesa'),y=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' '+t('y')+' '+a.at(-1);
  const delPlato=l=>D.items.find(i=>i.id===l.id),nomPlato=i=>I.lang()==='en'&&i.en?.name||i.name,nomLinea=l=>{const i=l.id&&delPlato(l),v=i?.variants?.find(x=>x.id===l.v);return i?nomPlato(i)+(v?' · '+v.label:''):l.name};
  const live=h('p',{class:'cc-vivo',role:'status'});live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0';
  const di=s=>{live.textContent='';setTimeout(()=>{live.textContent=s},60)};
  const cuentas=()=>{const total=centimos(S.total),tique=S.tique.trim()?centimos(S.tique):null,fija=centimos(S.fija);return calcula({modo:S.modo,personas:S.n,total,lineas:S.lineas,tique,diferencia:S.dif,propina:S.prop==='no'?{tipo:'no'}:S.prop==='euro'?{tipo:'euro'}:S.prop==='otra'?{tipo:'fija',valor:fija||0}:{tipo:'pct',valor:Number(S.prop)}})};
  const mal=(v,f=true)=>f&&v.trim()&&centimos(v)===null;

  /* ── la mesa ── */
  const escena=h('div',{class:'cc-mesa','aria-hidden':'true'}),tique=h('div',{class:'cc-tique'},h('small'),h('b'));escena.append(tique);
  function pintaMesa(R){
    const n=S.n,de=n<=4?29:n<=6?26:n<=8?23:n<=12?18.5:13.5,rad=n<=4?34:n<=8?34.5:n<=12?38:41,chico=n>8;
    const ya=[...escena.querySelectorAll('.cc-plato')];ya.slice(n).forEach(e=>e.remove());
    for(let i=0;i<n;i++){
      let e=ya[i];if(!e){e=h('div',{class:'cc-plato cc-nuevo'},h('img',{src:PLATO,alt:'',decoding:'async'}),h('i'),h('div',{class:'cc-papel'}));escena.append(e)}
      const a=-Math.PI/2+i*2*Math.PI/n;for(const [k,v] of Object.entries({x:Math.cos(a)*rad,y:Math.sin(a)*rad,d:de,g:`${i*67%360}deg`,p:`${[-3,2,-1,3][i%4]}deg`}))e.style.setProperty('--'+k,v);
      /* en su plato, lo que ha tomado: hasta tres fotos */
      const f=S.modo==='suyo'?[...new Set(S.lineas.filter(l=>l.de.includes(i)).map(l=>delPlato(l)?.foto).filter(Boolean))].slice(0,3):[],clave=f.join('|'),c=e.children[1];
      if(c.dataset.f!==clave){c.dataset.f=clave;c.replaceChildren(...f.map((u,j)=>{const m=h('img',{src:u,alt:''}),p=f.length===1?[88,6,6]:f.length===2?[[56,2,8],[56,42,36]][j]:[[50,25,0],[50,0,44],[50,50,44]][j];['w','l','t'].forEach((k,z)=>m.style.setProperty('--'+k,p[z]+'%'));return m}))}
      const p=e.children[2];p.className='cc-papel'+(chico?' cc-n':'');p.replaceChildren(...(chico?[h('b',{},String(i+1))]:[...(S.nombres[i]?.trim()?[h('small',{},quien(i))]:[]),h('b',{},R.cuenta?euros(R.paga[i]):String(i+1))]));
    }
    tique.firstChild.textContent=R.totalPropina?t('Total'):t('Cuenta');tique.lastChild.textContent=R.cuenta?euros(R.cuenta+R.totalPropina):'—';
  }
  /* ── lo que paga cada uno ── */
  const res=h('section',{'aria-labelledby':'cc-res'});
  function texto(R){return [t('Dividir la cuenta')+' · '+mesa(),...R.paga.map((p,i)=>`${quien(i)}: ${euros(p)}`),t('Cuenta')+': '+euros(R.cuenta),...(R.totalPropina?[t('Propina')+': '+euros(R.totalPropina)]:[]),t('Total')+': '+euros(R.suma)].join('\n')}
  async function comparte(b){
    const s=texto(cuentas());if(navigator.share)try{await navigator.share({text:s});return}catch(e){if(e.name==='AbortError')return}
    let bien=false;try{await navigator.clipboard.writeText(s);bien=true}catch{}const m=t(bien?'Copiado. Pégalo donde quieras.':'No se ha podido copiar.');res.querySelector('[data-copia]').textContent=m}
  function pintaRes(R){
    const k=[h('h2',{id:'cc-res'},t('Lo que paga cada uno'))];
    if(!R.cuenta)k.push(h('p',{class:'mp-nota'},t(S.modo==='iguales'?'Escribe el total y lo verás aquí.':'Apunta lo que habéis tomado y lo verás aquí.')));
    else{
      const sinQuien=y(R.sin.map(i=>nomLinea(S.lineas[i])));
      if(R.sin.length)k.push(h('p',{class:'mp-aviso'},t('Falta decir de quién es: {x}.',{x:sinQuien})+' '+t('Lo que falta no está en la suma.')));else if(!R.listo)k.push(h('p',{class:'mp-aviso'},t('Decide qué hacer con la diferencia del tique.')));
      k.push(h('ul',{class:'cc-res'},...R.paga.map((p,i)=>h('li',{'data-paga':String(p)},h('span',{},quien(i)),h('b',{},euros(p)),R.propina[i]?h('small',{},t('{a} de la cuenta y {b} de propina',{a:euros(R.base[i]),b:euros(R.propina[i])})):null))));
      if(R.listo){
        k.push(h('p',{class:'cc-sum'},h('span',{},t('Suma')),h('span',{'data-suma':String(R.suma)},euros(R.suma))),h('p',{class:'mp-nota'},t(R.totalPropina?'Es la cuenta justa, {a}, más {b} de propina.':'Es la cuenta justa: {a}.',{a:euros(R.cuenta),b:euros(R.totalPropina)})));
        const min=Math.min(...R.paga),mas=R.paga.map((p,i)=>p===min+1?i:-1).filter(i=>i>=0);if(S.modo==='iguales'&&mas.length)k.push(h('p',{class:'mp-nota'},t(mas.length>1?'No se divide exacto: {x} ponen un céntimo más.':'No se divide exacto: {x} pone un céntimo más.',{x:y(mas.map(quien))})));
        const c=h('button',{type:'button',class:'mp-si','data-k':'comparte'},t('Compartir el reparto')),z=h('button',{type:'button','data-k':'cero'},t('Empezar de cero'));c.onclick=()=>comparte(c);z.onclick=()=>{if(!confirm(t('¿Borrar lo apuntado?')))return;S=nuevo();guarda();pinta('modo:iguales')};
        k.push(h('div',{class:'cc-acc'},c,z),h('p',{role:'status','data-copia':'',style:'margin:.6rem 0 0'}));
      }
    }
    res.replaceChildren(...k);
  }
  /* lo que cambia al escribir, sin tocar el campo donde se escribe */
  let pie=null;
  const calc=()=>{const R=cuentas();pintaMesa(R);pintaRes(R);pie?.(R);guarda();return R};
  const error=(i,m,v)=>{const f=mal(v);i.setAttribute('aria-invalid',f?'true':'false');m.textContent=f?t('Escribe una cantidad, como 84,30.'):''};
  function dinero(k,rotulo,nota){
    const m=h('p',{class:'mp-mal',id:'cc-m-'+k}),i=h('input',{id:'cc-'+k,'data-k':k,inputMode:'decimal',autocomplete:'off',maxLength:12,value:S[k],placeholder:I.lang()==='en'?'0.00':'0,00','aria-describedby':'cc-m-'+k});
    i.oninput=()=>{S[k]=i.value;if(i.getAttribute('aria-invalid')==='true')error(i,m,i.value);calc()};i.onchange=()=>error(i,m,i.value);if(mal(S[k]))error(i,m,S[k]);
    return h('div',{class:'cc-eur'},h('label',{htmlFor:i.id},t(rotulo)),i,nota?h('p',{class:'mp-nota',style:'margin:.35rem 0 0'},t(nota)):null,m);
  }
  const op=(name,valor,rotulo,elegido,cambia)=>{const i=h('input',{type:'radio',name,value:valor,checked:elegido,'data-k':name+':'+valor});i.onchange=()=>cambia(valor);return h('label',{class:'cc-op'},i,rotulo)};

  /* ── la carta, para no escribir los platos ── */
  const abreHoja=(d,vuelve)=>{doc.body.append(d);d.onclose=()=>{d.remove();pinta(vuelve)};d.onclick=e=>{if(e.target===d)d.close()};d.showModal()};
  const cabHoja=(id,titulo,d)=>{const x=h('button',{type:'button',class:'mp-cierra','aria-label':t('Cerrar')},'×');x.onclick=()=>d.close();return h('div',{class:'mp-h-cab'},h('h2',{id,tabIndex:-1},t(titulo)),x)};
  function carta(){
    const d=h('dialog',{class:'mp-hoja cc-hoja cc','aria-labelledby':'cc-c-t'}),b=h('input',{type:'text',enterKeyHint:'search','aria-label':t('Buscar en la carta'),placeholder:t('Buscar en la carta'),autocomplete:'off','data-k':'busca'}),l=h('div'),dicho=h('p',{class:'mp-nota',role:'status',style:'margin:.6rem 0 0;min-height:1.5em'}),ok=h('button',{type:'button',class:'mp-si mp-pagar'},t('Listo'));ok.onclick=()=>d.close();
    const pon=(i,v)=>{const k='c:'+i.id+(v?'|'+v.id:''),ya=S.lineas.find(x=>x.k===k);if(ya)ya.qty=Math.min(99,ya.qty+1);else if(S.lineas.length<MAX_LINEAS)S.lineas.push({k,id:i.id,v:v?.id||'',name:i.name+(v?' · '+v.label:''),minor:v?v.priceMinor:i.priceMinor,qty:1,de:[]});guarda();const x=S.lineas.find(x=>x.k===k);dicho.textContent=t('Apuntado: {n}',{n:nomLinea(x||{name:i.name})+(x?.qty>1?' × '+x.qty:'')})};
    const filas=()=>{const s=llano(b.value.trim()),n=[];for(const c of D.secciones){const de=D.items.filter(i=>i.sec===c.id&&(!s||llano(nomPlato(i)).includes(s)));if(de.length)n.push(h('h3',{style:'margin:1.1rem 0 0'},I.lang()==='en'&&de.find(i=>i.en?.sec)?.en.sec||c.label),h('ul',{class:'cc-carta'},...de.flatMap(i=>(i.variants||[null]).map(v=>{const z=h('button',{type:'button','data-plato':i.id+(v?'|'+v.id:'')},i.foto?h('img',{src:i.foto,alt:'',loading:'lazy',decoding:'async'}):null,h('span',{},nomPlato(i)+(v?' · '+v.label:'')),h('b',{},euros(v?v.priceMinor:i.priceMinor)));z.onclick=()=>pon(i,v);return h('li',{},z)}))))}l.replaceChildren(...(n.length?n:[h('p',{style:'margin:1rem 0'},t('No hay nada con ese nombre.'))]))};
    b.oninput=filas;filas();d.append(h('div',{},cabHoja('cc-c-t','Añadir de la carta',d),h('p',{class:'mp-nota'},t('Toca un plato para apuntarlo. Si lo tomasteis dos, tócalo dos veces.')),b,l,h('div',{style:'position:sticky;bottom:0;background:var(--bg);padding:.1rem 0 0'},dicho,ok)));abreHoja(d,'carta');d.querySelector('h2').focus();
  }
  function amano(){
    const d=h('dialog',{class:'mp-hoja cc-hoja cc-baja cc','aria-labelledby':'cc-o-t'}),a=h('input',{id:'cc-que',maxLength:60,autocomplete:'off','data-k':'que'}),p=h('input',{id:'cc-cuanto',maxLength:12,inputMode:'decimal',autocomplete:'off','data-k':'cuanto'}),m=h('p',{class:'mp-mal',role:'alert'});
    const f=h('form',{noValidate:true},cabHoja('cc-o-t','Escribir otra cosa',d),h('div',{class:'cc-fil'},h('div',{},h('label',{htmlFor:'cc-que'},t('Qué es')),a),h('div',{},h('label',{htmlFor:'cc-cuanto'},t('Cuánto cuesta')),p)),m,h('button',{class:'mp-si mp-pagar',type:'submit'},t('Apuntarlo')));
    f.onsubmit=e=>{e.preventDefault();const n=a.value.trim(),c=centimos(p.value);a.setAttribute('aria-invalid',String(!n));p.setAttribute('aria-invalid',String(!c));if(!n||!c){m.textContent=t(!n?'Escribe qué es.':'Escribe una cantidad, como 84,30.');(!n?a:p).focus();return}if(S.lineas.length<MAX_LINEAS)S.lineas.push({k:'m:'+Date.now().toString(36)+S.lineas.length,name:n,minor:c,qty:1,de:[]});d.close()};
    d.append(f);abreHoja(d,'amano');a.focus();
  }
  function linea(l,R){
    const n=nomLinea(l),i=l.id&&delPlato(l),pulsa=(k,f,...x)=>{const b=h('button',{type:'button','data-k':k,...x[1]},x[0]);b.onclick=()=>{f();pinta(k)};return b},li=h('li',{class:'cc-l'+(l.de.length?'':' cc-falta'),'data-linea':l.k});
    const todos=l.de.length===S.n,parte=l.de.length>1?reparte(l.minor*l.qty,l.de.map(()=>1)):[];
    li.append(...[i?.foto?h('img',{src:i.foto,alt:'',decoding:'async'}):null,h('div',{},h('h3',{},n),l.qty>1?h('span',{class:'cc-det'},`${l.qty} × ${euros(l.minor)}`):null),h('b',{},euros(l.minor*l.qty)),
      h('div',{class:'cc-pie'},h('p',{},t(l.de.length?'¿Quién lo ha tomado?':'Falta decir quién lo ha tomado.'),parte.length&&parte[0]===parte.at(-1)?h('span',{},t('{p} cada uno',{p:euros(parte[0])})):null),h('div',{class:'mp-mas',role:'group','aria-label':n},pulsa('menos:'+l.k,()=>{if(--l.qty<1){S.lineas=S.lineas.filter(x=>x!==l)}},'−',{'aria-label':t('Quitar uno: {n}',{n})}),h('output',{},String(l.qty)),pulsa('mas:'+l.k,()=>{l.qty=Math.min(99,l.qty+1)},'+',{'aria-label':t('Añadir uno: {n}',{n})}))),h('div',{class:'cc-de',role:'group','aria-label':t('Quién ha tomado {n}',{n})},
        ...Array.from({length:S.n},(_,j)=>pulsa('q:'+l.k+':'+j,()=>{l.de=l.de.includes(j)?l.de.filter(x=>x!==j):[...l.de,j].sort((a,b)=>a-b)},quien(j),{class:'cc-q','aria-pressed':String(l.de.includes(j))})),pulsa('q:'+l.k+':todos',()=>{l.de=todos?[]:Array.from({length:S.n},(_,j)=>j)},t('Todos'),{class:'cc-q','aria-pressed':String(todos)}))].filter(Boolean));return li;
  }
  function pinta(foco){
    repinta=()=>{doc.querySelectorAll('dialog.cc-hoja').forEach(d=>{d.onclose=null;d.close();d.remove()});pinta()};doc.title=t('Dividir la cuenta');pie=null;
    const atras=h('a',{class:'mp-atras',href:`/mesa.html?r=${encodeURIComponent(r)}&c=${code}`},t('Volver a {m}',{m:mesa()}));
    const gente=d=>()=>{S.n=Math.max(2,Math.min(MAX_PERSONAS,S.n+d));for(const l of S.lineas)l.de=l.de.filter(x=>x<S.n);S.nombres.length=Math.min(S.nombres.length,S.n);pinta(d<0?'-1':'+1');di(t('{n} personas',{n:S.n}))};
    const me=h('button',{type:'button','data-k':'-1','aria-label':t('Una persona menos'),disabled:S.n<=2},'−'),ma=h('button',{type:'button','data-k':'+1','aria-label':t('Una persona más'),disabled:S.n>=MAX_PERSONAS},'+');me.onclick=gente(-1);ma.onclick=gente(1);
    const det=h('details',{open:S.abre===true},h('summary',{'data-k':'nombres'},t('Poner nombres')),h('div',{class:'cc-noms'},...Array.from({length:S.n},(_,i)=>{const e=h('input',{'data-k':'n:'+i,'aria-label':t('Persona {n}',{n:i+1}),placeholder:t('Persona {n}',{n:i+1}),value:S.nombres[i]||'',maxLength:24,autocomplete:'off'});e.oninput=()=>{while(S.nombres.length<i)S.nombres.push('');S.nombres[i]=e.value;calc();for(const b of root.querySelectorAll('.cc-q[data-k$=":'+i+'"]'))b.textContent=quien(i)};return e})));det.ontoggle=()=>{S.abre=det.open};
    const personas=h('section',{'aria-labelledby':'cc-p'},h('div',{class:'cc-pers'},h('h2',{id:'cc-p'},t('Cuántos sois')),h('div',{class:'mp-mas',role:'group','aria-labelledby':'cc-p'},me,h('output',{'data-n':''},String(S.n)),ma)),det);
    const medio=[];
    if(S.modo==='iguales')medio.push(h('section',{},dinero('total','Total de la cuenta','Cópialo del tique.')));
    else{
      const c=h('button',{type:'button',class:'mp-si','data-k':'carta'},t('Añadir de la carta')),o=h('button',{type:'button','data-k':'amano'},t('Escribir otra cosa'));c.onclick=carta;o.onclick=amano;
      medio.push(h('section',{'aria-labelledby':'cc-q'},h('h2',{id:'cc-q'},t('Qué habéis tomado')),S.lineas.length?h('ul',{class:'cc-lin'},...S.lineas.map(l=>linea(l))):null,h('div',{class:'cc-mas'},D.items.length?c:null,o)));
      if(S.lineas.length){const e=h('p',{style:'margin:.7rem 0'}),b=h('button',{type:'button','data-k':'dif'});b.onclick=()=>{S.dif=!S.dif;calc()};
        pie=R=>{const hay=S.tique.trim()&&centimos(S.tique)!==null;e.hidden=!hay;b.hidden=!hay||!R.dif;b.style.display=b.hidden?'none':'';if(hay)e.textContent=!R.dif?t('Cuadra al céntimo.'):t(R.dif>0?'En el tique hay {p} más: puede ser el pan o el cubierto.':'En el tique hay {p} menos: puede ser un descuento.',{p:euros(Math.abs(R.dif))})+(S.dif?' '+t('Está repartido entre todos.'):'');b.textContent=t(S.dif?'No repartirlo':'Repartirlo entre todos')};
        medio.push(h('section',{'aria-labelledby':'cc-t'},h('h2',{id:'cc-t'},t('¿Cuadra con el tique?')),dinero('tique','Total del tique, si quieres comprobarlo'),e,b))}
    }
    const pone=v=>{S.prop=v;pinta('prop:'+v)},propina=h('section',{},h('fieldset',{},h('legend',{},t('Propina, si queréis')),h('div',{class:'cc-prop'},...[['no',t('Sin propina')],['5','5 %'],['10','10 %'],['euro',t('Redondear al euro')],['otra',t('Otra cantidad')]].map(([v,x])=>op('prop',v,x,S.prop===v,pone)))),S.prop==='euro'?h('p',{class:'mp-nota',style:'margin:.6rem 0 0'},t('Cada uno paga hasta el euro siguiente.')):S.prop==='otra'?h('div',{style:'margin:1rem 0 0'},dinero('fija','Propina en euros')):null);
    const modo=h('fieldset',{},h('legend',{},t('Cómo la dividimos')),h('div',{class:'cc-modo'},...[['iguales','A partes iguales'],['suyo','Cada uno lo suyo']].map(([v,x])=>op('modo',v,t(x),S.modo===v,v=>{S.modo=v;pinta('modo:'+v)}))));
    root.replaceChildren(h('div',{class:'mp-cab'},atras,I.picker()),h('h1',{tabIndex:-1},t('Dividir la cuenta')),h('p',{class:'mp-nota'},t('Esto solo hace las cuentas. Se paga al camarero, como siempre.')+(D.pedir?' '+t('Lo que ya pagaste desde el móvil no va aquí.'):'')),
      h('div',{class:'cc-dos'},h('div',{class:'cc-izq'},escena),h('div',{},modo,personas,...medio,propina,res)),live);
    calc();if(foco)(root.querySelector(`[data-k="${CSS.escape(foco)}"]`)||root.querySelector('[data-k=carta],[data-k=amano]'))?.focus({preventScroll:true});doc.documentElement.dataset.cuenta='listo';
  }
  async function carga(){
    try{const x=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'cuenta-mesa',code})}),d=await x.json().catch(()=>({}));
      if(!d.ok)return aviso(d.reason==='mesa'?'Esta mesa no está activa. Pide ayuda al personal.':x.status===404?'Esta página no está disponible.':'Sin conexión. Vuelve a intentarlo.',x.status===404?'no':'falla',x.status!==404);
      D={...d,items:d.items||[],secciones:d.secciones||[]};pinta()}catch{aviso('Sin conexión. Vuelve a intentarlo.','falla',true)}
  }
  doc.documentElement.dataset.cuenta='cargando';carga();return {get estado(){return S},cuentas};
}
