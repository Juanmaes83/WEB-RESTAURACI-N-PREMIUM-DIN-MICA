/* Home comercial (28/12/2026), dormida. Sin dependencias, sin cookies, sin medición y sin envíos: la única petición es
   home-status, que la despierta y trae los precios. Las cuentas y el repaso se quedan en la página. */
(function(root){
'use strict';
const D={
  /* estado honesto de cada pieza. demo: se ve hoy en la demo · ensayo: construido y apagado · desarrollo: en preparación */
  estados:{demo:'En la demo',ensayo:'En ensayo',desarrollo:'En desarrollo'},
  servicios:[
    ['Tu panel','Un solo sitio para cambiar tu web',[
      ['Platos, precios y fotos','Los editas y ves el resultado al lado.','demo'],
      ['Temas, idiomas y secciones','Eliges el aspecto y qué se enseña.','demo'],
      ['Biblioteca','Imágenes y sonidos ordenados, con su procedencia.','demo'],
      ['Tu marca','Tu logo, tus colores y tu letra, en todas partes a la vez.','ensayo'],
      ['Buscadores','Título, descripción y datos de tu local para Google y asistentes.','demo'],
      ['Publicar y volver atrás','Nada sale hasta que publicas y puedes recuperar la versión anterior.','ensayo'],
      ['Equipo y permisos','Cada persona ve solo lo suyo.','ensayo'],
      ['Varios locales','Todos en la misma cuenta.','ensayo']]],
    ['Carta y web','El plato se entiende y apetece',[
      ['Carta y ficha de cada plato','Con foto, precio, origen y maridaje si los das.','demo'],
      ['Alérgenos','Los confirma una persona. Si falta el dato, se dice.','demo'],
      ['Productores','Quién está detrás, solo con lo que tú cuentas.','demo'],
      ['Mapa y contacto','Cómo llegar y un botón para escribirte por WhatsApp.','demo'],
      ['Carta Viva','Tocas el nombre y aparece el plato.','ensayo'],
      ['Portadas','Escenas con tus platos para abrir la web.','ensayo'],
      ['Momentos','Escenas que cuentan la hora, el oficio o la mesa.','ensayo'],
      ['Vídeos de tus platos','Un vídeo corto donde ahora hay una foto.','ensayo'],
      ['Tu bodega y el sumiller','Tus vinos con su etiqueta, y una sugerencia para cada plato.','ensayo'],
      ['La carta en una pantalla','La de hoy, en la televisión del local.','ensayo'],
      ['Carta en papel, inglés y voz','La misma carta en una hoja A4, traducida o leída.','ensayo']]],
    ['Mesa y sala','Menos paseos para lo mismo',[
      ['QR por mesa','Cambias la carta y el QR impreso sigue valiendo.','ensayo'],
      ['Llamar o pedir la cuenta','Desde la mesa, sin levantar la mano.','ensayo'],
      ['Pedir desde la mesa','Con el mismo QR de la carta.','ensayo'],
      ['Lista de espera','Se apuntan con el QR y les ofreces mesa con un plazo.','ensayo'],
      ['Pizarra del día','Escribes el menú y sale en la web.','ensayo'],
      ['Seguimiento del pedido','El cliente ve cómo va, también si se retrasa.','ensayo'],
      ['Etiqueta NFC en la mesa','Acercar el móvil en lugar de escanear.','desarrollo']]],
    ['Reservas','Ninguna en un papel suelto',[
      ['Reservar desde tu web','A cualquier hora, sin llamar.','ensayo'],
      ['Libro de reservas','Avisa si una mesa ya está cogida.','ensayo'],
      ['Fiestas y grupos','Piden su fiesta desde la web y tú respondes con un precio.','ensayo'],
      ['Próximas noches','Música, catas y cenas con su cartel.','ensayo'],
      ['Señal opcional','Con tus reglas. Hoy es simulada: no cobra.','ensayo'],
      ['Recordatorios','Un aviso antes de la cita, si el cliente lo acepta.','desarrollo'],
      ['Reservas desde Google o Instagram','Aún no están conectadas.','desarrollo']]],
    ['Pedidos, cocina y cobros','Sala y cocina miran lo mismo',[
      ['Pedidos y presupuestos','Con bolsa y resumen claro.','ensayo'],
      ['Monta tu plato','El precio y los alérgenos se recalculan con cada cambio.','ensayo'],
      ['Recoger o recibir en casa','Con tus zonas, tus horas y lo que cuesta.','ensayo'],
      ['Tienda','Cajas, vinos y regalos de tu casa.','ensayo'],
      ['Cocina y barra','Cada una ve su parte y marca cuándo está lista.','ensayo'],
      ['Agotado en un toque','Desaparece de la carta al momento.','ensayo'],
      ['Repetir pedido','Con los precios y alérgenos de hoy.','ensayo'],
      ['Cobro por internet','Probado sin dinero real. Hoy no cobra.','ensayo']]],
    ['Clientes que vuelven','Sabes quién viene y quién falta',[
      ['Club sin aplicación','Un canje por persona, sin tarjetas.','ensayo'],
      ['Juegos y cupones','Juegan mientras esperan y ganan algo tuyo.','ensayo'],
      ['Ficha del cliente','Solo crece con su permiso.','ensayo'],
      ['Opinión privada','Te llega a ti, igual para todos, sin esconder ninguna.','ensayo'],
      ['Respuestas a reseñas','Plantillas que revisas antes de usar.','ensayo'],
      ['Resumen semanal','Qué ha pasado y de dónde sale cada número.','ensayo'],
      ['Calculadora','Con tus datos y los supuestos a la vista.','ensayo']]],
    ['Empezar','Con tu carta de siempre',[
      ['Alta desde una foto','Lee la carta y tú corriges antes de publicar.','ensayo'],
      ['Informe de tu carta','Tres mejoras revisadas por una persona.','ensayo'],
      ['Tu propio dominio','Aún no está incluido.','desarrollo']]],
    ['Atención 24/7','Todavía no está activa',[
      ['Respuestas a preguntas frecuentes','Solo con lo que dice tu carta publicada.','desarrollo'],
      ['Quejas en un solo sitio','Registradas una vez, sin duplicar.','desarrollo']]]
  ],
  locales:[
    ['Restaurante gastronómico','catedral','«Catedral del Fuego»: la brasa levanta una nave y al fondo llega el plato.','Arcos de fuego en la oscuridad con un plato de carne'],
    ['Casa de comidas','huerta','«La huerta»: la mata crece, se recoge y el tomate acaba en tu ensalada.','Tomateras al atardecer con una caja de tomates'],
    ['Cocina asiática','mercado','«Mercado de noche»: un paseo por los puestos con tus platos más pedidos.','Mercado nocturno con ramen, bollos al vapor y sushi'],
    ['Bar de barrio','vermut','«La hora del vermut»: tapas y aceitunas girando alrededor del sol de mediodía.','Tapas alrededor de una rodaja de naranja que hace de sol'],
    ['Grupos y celebraciones','banquete','«El banquete»: tus platos flotan sobre una mesa larga ya puesta.','Platos y vino flotando sobre una mesa larga']
  ],
  platos:{
    gambas:['Gambas al ajillo','Ajo, guindilla y aceite de oliva.','Alérgenos: crustáceos.','13,50 €','tapas/gambas-ajillo.webp'],
    lubina:['Lubina a la brasa','Entera, con limón y hierbas.','Alérgenos: pescado.','22,00 €','pescados/lubina-brasa.webp'],
    chuleton:['Chuletón a la brasa','Poco hecho, con sal gruesa.','Sin alérgenos declarados en este ejemplo.','38,00 €','carnes/chuleton-brasa.webp'],
    tarta:['Tarta de queso','Horneada, cremosa por dentro.','Alérgenos: leche, huevo y gluten.','6,50 €','postres/tarta-queso.webp']
  },
  /* de más a menos urgente: el repaso enseña como mucho tres */
  repaso:[
    ['¿El QR de la mesa abre la carta de hoy, con los precios de hoy?','Cambia el PDF por una carta que puedas editar. El QR debe llevar siempre a la de hoy.'],
    ['¿Cada plato indica sus alérgenos?','Añade los alérgenos plato a plato y que los confirme alguien de cocina.'],
    ['¿Se lee en el móvil sin ampliar con los dedos?','Pasa la carta a texto. Un folleto escaneado obliga a ampliar y se abandona.'],
    ['¿Tus tres platos estrella tienen foto propia?','Haz una buena foto de los tres platos que más te interesa vender y ponlos arriba.'],
    ['¿Se puede reservar desde la carta sin llamar?','Pon un botón de reserva visible en la carta y en la web.'],
    ['¿Sabes qué clientes han vuelto este mes?','Empieza por algo sencillo: un club voluntario al que se apunten desde la mesa.']
  ]
};
/* cuenta de comisiones: solo con los dos números del visitante; céntimos exactos y nada supuesto */
const num=s=>{const v=String(s??'').trim().replace(/\s/g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(v)?Number(v):null};
const eur=c=>(c/100).toLocaleString('es-ES',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2,useGrouping:'always'})+' €';
function comision(com,cu){const n=num(com),e=num(cu);if(n===null||e===null||!Number.isInteger(n)||n<1||n>999999||e<=0||e>999)return null;return Math.round(n*Math.round(e*100))}
const eurEN=c=>'€'+(c/100).toLocaleString('en-GB',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
const mejoras=r=>D.repaso.filter((_,i)=>r[i]===false).slice(0,3).map(q=>q[1]);
const minutos=h=>{const [a,b]=h.split(':').map(Number);return a*60+b};
const api={D,num,eur,comision,mejoras,minutos};
if(typeof module==='object'&&module.exports){module.exports=api;return}
root.HomeComercial=api;

const doc=document,$=(s,c=doc)=>c.querySelector(s),$$=(s,c=doc)=>[...c.querySelectorAll(s)],el=(t,c,x)=>{const n=doc.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};
/* español e inglés: la clave es la frase en español. El diccionario solo se baja si alguien pide inglés */
let idioma='es',EN=null;const crudo=new WeakMap(),alCambiar=[],faltan=new Set(),limpia=x=>x.replace(/\s+/g,' ').trim();
function t(es,v){let x=es;if(idioma==='en'&&EN){if(Object.hasOwn(EN,es))x=EN[es];else faltan.add(es)}return v?x.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m):x}
/* lo escrito en la página: texto a texto, guardando el original. Lo que lleva una cuenta o la marca se pinta aparte */
function traduce(base){
  const w=doc.createTreeWalker(base,NodeFilter.SHOW_TEXT);
  for(let n=w.nextNode();n;n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,[data-brand],[data-precio],[data-vivo],.hc-idioma'))continue;const o=crudo.get(n)??n.data,k=limpia(o);if(!/\p{L}/u.test(k))continue;crudo.set(n,o);n.data=o.match(/^\s*/)[0]+t(k)+o.match(/\s*$/)[0]}
  for(const n of [base,...$$('[alt],[aria-label]',base)])for(const a of ['alt','aria-label']){const v=n.getAttribute?.(a);if(!v||n.closest('.hc-idioma'))continue;const g=crudo.get(n)||{};g[a]??=v;crudo.set(n,g);n.setAttribute(a,t(g[a]))}
}
async function ponIdioma(l){
  if(l==='en'&&!EN)EN=await import('./home-comercial-en.mjs').then(m=>m.default).catch(()=>null);if(l==='en'&&!EN)return;
  idioma=l;doc.documentElement.lang=l;$$('[data-idioma]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.idioma===l)));
  doc.title=`${doc.body.dataset.marca||''}: ${t('tus mesas llenas, sin comisiones por cubierto')}`;$('meta[name=description]').content=t(descripcion);
  traduce($('#home'));for(const f of alCambiar)f();
}
const descripcion=$('meta[name=description]').content;api.faltan=faltan;
const calma=matchMedia('(prefers-reduced-motion:reduce)'),BIB='./assets/biblioteca/';
(async()=>{
  const gate=$('#gate'),home=$('#home');
  const d=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'home-status'})})
    .then(async r=>{const x=await r.json().catch(()=>({}));return r.ok&&x.ok===true&&x.enabled===true?x:null}).catch(()=>null);
  const pr=d?.prices;
  /* sin permiso del servidor, o sin sus tres precios, la página no se enseña */
  if(!pr||!['carta','pedidos','sala'].every(k=>Number.isInteger(pr[k])&&pr[k]>0)){home.remove();gate.textContent='Ensayo interno: no disponible en este entorno.';doc.documentElement.dataset.home='asleep';return}
  const marca=doc.body.dataset.marca||'';$$('[data-brand]').forEach(n=>{n.textContent=marca});
  $$('[data-precio]').forEach(n=>{n.textContent=`${pr[n.dataset.precio]} €`});
  servicios();$$('[data-e]').forEach(n=>{n.textContent=D.estados[n.dataset.e]});
  if(d.legal===true)$$('[data-legal]').forEach(n=>{const a=el('a','',n.textContent);a.href='legal.html#'+n.dataset.legal;n.replaceChildren(a)});
  gate.remove();home.hidden=false;doc.documentElement.dataset.home='awake';
  movil();escaparate();cuenta();repaso();dia();alCambiar.push(preguntas);
  $$('[data-idioma]').forEach(b=>b.addEventListener('click',async()=>{await ponIdioma(b.dataset.idioma);const u=new URL(location);idioma==='en'?u.searchParams.set('lang','en'):u.searchParams.delete('lang');history.replaceState(null,'',u)}));
  await ponIdioma(new URLSearchParams(location.search).get('lang')==='en'?'en':'es');
  if(location.hash)$(location.hash.replace(/[^#\w-]/g,''))?.scrollIntoView();
})();

function servicios(){
  $('#menu').append(...D.servicios.map(([t,b,items],i)=>{
    const x=el('details'),s=el('summary'),u=el('ul');s.append(el('b','',t),el('span','',b));x.open=i<2||innerWidth>820;
    u.append(...items.map(([n,p,e])=>{const l=el('li'),st=el('span');st.dataset.e=e;l.append(el('b','',n),el('i'),st,el('p','',p));return l}));x.append(s,u);return x}));
}
/* la carta del móvil: se toca de verdad. Una sola demostración al llegar, y se calla en cuanto alguien toca */
function movil(){
  const m=$('#movil'),plato=$('.hc-plato',m),carta=$('.hc-carta',m),foto=$('#plato-foto');let ult=null,tocado=false,reloj=0;
  const abre=(k,foco)=>{const p=D.platos[k];if(!p)return;foto.src=`${BIB}${p[4]}`;['nombre','texto','al'].forEach((x,i)=>{$('#plato-'+x).textContent=t(p[i])});$('#plato-precio').textContent=p[3];
    m.dataset.abierto=k;plato.inert=false;carta.inert=true;if(foco)$('#plato-volver').focus({preventScroll:true})};
  const cierra=foco=>{delete m.dataset.abierto;plato.inert=true;carta.inert=false;if(foco)ult?.focus({preventScroll:true})};
  const mio=()=>{tocado=true;clearTimeout(reloj)};
  $$('[data-plato]',m).forEach(b=>b.addEventListener('click',()=>{mio();ult=b;abre(b.dataset.plato,true)}));
  $('#plato-volver').addEventListener('click',()=>{mio();cierra(true)});
  m.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.dataset.abierto){mio();cierra(true)}});m.addEventListener('focusin',mio);
  alCambiar.push(()=>{if(m.dataset.abierto)abre(m.dataset.abierto)});
  if(calma.matches)return;
  new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();if(tocado)return;
    reloj=setTimeout(()=>{abre('lubina');reloj=setTimeout(()=>cierra(),3600)},1300)},{threshold:.6}).observe(m);
}
function escaparate(){
  const box=$('.hc-tipos'),img=$('#esc-foto'),txt=$('#esc-texto');let ahora=0;crudo.set(img,{});
  const pon=i=>{const [,f,d,alt]=D.locales[i];img.src=`${BIB}home-comercial/escena-${f}.webp`;img.alt=t(alt);txt.textContent=t(d);ahora=i;[...box.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))};
  box.append(...D.locales.map(([n],i)=>{const b=el('button','',n);b.type='button';b.addEventListener('click',()=>pon(i));return b}));pon(0);alCambiar.push(()=>pon(ahora));
}
function cuenta(){
  const a=$('#c-com'),b=$('#c-eur'),r=$('#c-res');$('#cuenta').addEventListener('submit',e=>e.preventDefault());
  const ver=()=>{const c=comision(a.value,b.value);
    r.textContent=c!==null?t('Hoy pagas {x} al mes en comisiones. Aquí la comisión es 0 € y solo pagas la cuota.',{x:idioma==='en'?eurEN(c):eur(c)}):a.value.trim()&&b.value.trim()?t('Revisa los números: comensales enteros y euros por comensal, por ejemplo 2,50.'):t('Rellena los dos datos y verás la cuenta.')};
  a.addEventListener('input',ver);b.addEventListener('input',ver);alCambiar.push(ver);
}
function repaso(){
  const f=$('#repaso'),r=$('#repaso-r'),ans=D.repaso.map(()=>null);f.addEventListener('submit',e=>e.preventDefault());
  $('#repaso-q').append(...D.repaso.map(([q],i)=>{const s=el('fieldset'),w=el('div','hc-sn');s.append(el('legend','',q),w);
    for(const [t,v] of [['Sí',true],['No',false]]){const l=el('label'),n=el('input');n.type='radio';n.name=`q${i}`;n.addEventListener('change',()=>{ans[i]=v;ver()});l.append(n,el('span','',t));w.append(l)}return s}));
  const ver=()=>{const quedan=ans.filter(x=>x===null).length,m=mejoras(ans);r.replaceChildren();
    if(quedan)return r.append(el('p','',quedan===1?t('Te queda una pregunta.'):t('Te quedan {n} preguntas.',{n:quedan})));
    if(!m.length)return r.append(el('p','',t('Tu carta pasa el repaso. Buen trabajo.')));
    const o=el('ol');o.append(...m.map(x=>el('li','',t(x))));r.append(el('p','',t(m.length===1?'Empieza por aquí:':'Empieza por aquí, en este orden:')),o)};alCambiar.push(()=>{if(ans.some(x=>x!==null))ver()});
}
/* un día en el local: el reloj de la pared marca la hora de la comanda que se está leyendo */
function dia(){
  const s=$('#problemas'),box=$('.hc-dia-foto',s),fotos=$('.hc-fotos',s),cs=$$('.hc-comanda',s).map(n=>({n,h:minutos(n.dataset.hora),f:n.dataset.foto})),H=$('#aguja-h'),M=$('#aguja-m'),fmt=matchMedia('(max-width:820px)');
  const GEO={ancha:{w:1920,h:1086,x:.6684,y:.3345,hora:.071,min:.108,ox:.6684,oy:.42},alta:{w:1086,h:1920,x:.5026,y:.2933,hora:.17,min:.258,ox:.5,oy:.455}},PIE={h:{w:222,h:900,p:819},m:{w:117,h:1000,p:948}};
  let g,imgs={},lista=false,pend=0;
  const pinta=()=>{pend=0;if(!lista)return;const alto=innerHeight,ref=alto*.62,ys=cs.map(c=>c.n.getBoundingClientRect().top);
    let i=0;while(i<cs.length-1&&ys[i+1]<ref)i++;
    let h=cs[i].h;if(!calma.matches&&i<cs.length-1&&ys[i]<ref){const k=(ref-ys[i])/(ys[i+1]-ys[i]);h+=(cs[i+1].h-h)*Math.max(0,Math.min(1,(k-.55)/.45))}
    for(const k in imgs)imgs[k].toggleAttribute('data-on',k===cs[i].f);
    s.dataset.hora=`${Math.floor(h/60)}:${String(Math.round(h%60)).padStart(2,'0')}`;
    H.style.transform=`rotate(${h/2}deg)`;M.style.transform=`rotate(${h*6}deg)`};
  const mide=()=>{const W=box.clientWidth,A=box.clientHeight,k=Math.max(W/g.w,A/g.h),w=g.w*k,h=g.h*k,x=(W-w)*g.ox+g.x*w,y=(A-h)*g.oy+g.y*h;
    for(const [n,L,p] of [[H,g.hora*w,PIE.h],[M,g.min*w,PIE.m]]){const q=L/p.p;n.style.width=`${p.w*q}px`;n.style.height=`${p.h*q}px`;n.style.left=`${x-p.w*q/2}px`;n.style.top=`${y-L}px`;n.style.transformOrigin=`50% ${L}px`}pinta()};
  const carga=()=>{const t=fmt.matches?'alta':'ancha';g=GEO[t];imgs={};fotos.replaceChildren(...[...new Set(cs.map(c=>c.f))].map(k=>{const n=el('img');n.alt='';n.decoding='async';n.src=`${BIB}momentos-horas-grupos/horas-${t}-${k}.webp`;imgs[k]=n;return n}));lista=true;mide()};
  /* las fotos se piden cuando la sección está cerca, no al abrir la página */
  new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();carga();fmt.addEventListener('change',carga);new ResizeObserver(mide).observe(box);
    addEventListener('scroll',()=>{if(!pend)pend=requestAnimationFrame(pinta)},{passive:true})},{rootMargin:'900px 0px'}).observe(s);
}
/* datos para buscadores: salen de las mismas preguntas que se leen. Con noindex no hacen nada; quedan listos para el día de publicar */
function preguntas(){
  $('script[type="application/ld+json"]')?.remove();const n=el('script');n.type='application/ld+json';n.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',inLanguage:idioma,mainEntity:$$('#preguntas details').map(x=>({'@type':'Question',name:$('summary',x).textContent.trim(),acceptedAnswer:{'@type':'Answer',text:$('p',x).textContent.trim()}}))});doc.head.append(n);
}
})(typeof window==='object'?window:globalThis);
