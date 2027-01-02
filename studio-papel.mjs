/* C45 · «Quién ve qué» en el Studio del ordenador. Dormido salvo EQUIPO_STUDIO_TEST.
   Aquí solo se enseña u oculta: quien manda es la base (supabase/candidates/equipo_studio.sql) y el servidor de cada pieza.
   Los papeles son los del Studio del móvil y la cocina (staff_roles). Ver docs/QUIEN-VE-QUE.md */
const EFECTOS=['hero-portada','katana','carta-pop','carta-pantalla','archivo-etiquetas','synced-catalog','menuWall','conveyor','turntable','composer','meter','anatomy','xray','loupe','uncover','staged-plating','relight',
  'surface-swap','process-story','oven-to-box','oven-journey','doner-journey','casa-abierta','immersive-visit','momentos','motion'];
/* ve: solo estas pestañas. no: todas menos estas. Reservas, sala y fiestas siguen siendo del dueño: sus tablas solo le conocen a él */
export const PAPELES={
  kitchen:{nombre:'Cocina',frase:'Ves los pedidos y marcas cada paso.',entra:'pedidos',ve:['negocio-pedidos']},
  attention:{nombre:'Atención al cliente',frase:'Ves pedidos, clientes y mensajes.',entra:'pedidos',ve:['negocio-pedidos','negocio-clientes','negocio-mensajes']},
  editor:{nombre:'Editor',frase:'Cambias la carta y la web. El dueño publica.',entra:'platos',guarda:true,
    ve:['dishes','order','beverages','cellar','experiencias','content','class6','media','library','visit','modules','producers','memories','noches','seo-geo','publicar-redes','video-platos',...EFECTOS]},
  manager:{nombre:'Encargado',frase:'Llevas el día a día, la carta y la web. El dueño publica.',entra:'pedidos',guarda:true,
    no:['negocio-equipo','negocio-costes','negocio-compras','negocio-guia','negocio-higiene','negocio-turno','negocio-reservas','negocio-llegada','negocio-prevision','negocio-terraza','negocio-mesa','negocio-fiestas','negocio-hoy','reservations','project','gallery','services','sales-tools']}};
export const deja=(papel,panel)=>{const p=PAPELES[papel];return !p||(p.ve?p.ve.includes(panel):!p.no.includes(panel))};
const EN={'Cocina':'Kitchen','Atención al cliente':'Front desk','Editor':'Editor','Encargado':'Manager','Ves los pedidos y marcas cada paso.':'You see the orders and mark each step.','Ves pedidos, clientes y mensajes.':'You see orders, customers and messages.',
  'Cambias la carta y la web. El dueño publica.':'You change the menu and the website. The owner publishes.','Llevas el día a día, la carta y la web. El dueño publica.':'You run the day, the menu and the website. The owner publishes.',
  'Quién ve qué':'Who sees what','Elige un puesto y mira lo que verá al entrar con su cuenta.':'Pick a role to see what they get when they sign in.','Lo que ve':'What they see','Todas las de tu web':'All the website ones',
  'Lo que no puede':'What they can’t do','Puesto':'Role',
  'Cambiar la carta o la web, ver clientes, cobros y equipo.':'Change the menu or website, see customers, payments or the team.','Cambiar la carta o la web, ver cobros y equipo.':'Change the menu or website, see payments or the team.',
  'Tocar el nombre, la marca o las reseñas, borrar platos, ver pedidos y clientes, y publicar.':'Touch the name, brand or reviews, delete dishes, see orders and customers, or publish.',
  'Reservas y sala, equipo y plan, y publicar.':'Bookings and dining room, team and plan, or publish.'};
const NIEGA={kitchen:'Cambiar la carta o la web, ver clientes, cobros y equipo.',attention:'Cambiar la carta o la web, ver cobros y equipo.',
  editor:'Tocar el nombre, la marca o las reseñas, borrar platos, ver pedidos y clientes, y publicar.',manager:'Reservas y sala, equipo y plan, y publicar.'};
const ingles=()=>/^en/i.test(document.documentElement.dataset.locale||document.documentElement.lang||'');
const t=x=>ingles()?EN[x]||window.RestaurantStudioOrdenDatos?.EN?.[x]||x:x;
const el=(k,c,x)=>{const n=document.createElement(k);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const pregunta=async(action,restaurantId)=>{try{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,restaurantId})}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}};
export const enabled=id=>pregunta('equipo-studio-status',id);

/* Quien no es el dueño: con el módulo encendido entra con su papel; apagado, no entra, como hoy.
   Devuelve la fila con `papel`, o null si no tiene acceso. */
export async function abrir({request,id,fila}){
  if(await enabled(id)){
    const r=await request('/rest/v1/rpc/restaurant_studio_open',{method:'POST',body:{p_project:id}}).catch(()=>null);
    if(r?.id===id&&PAPELES[r.role]){const {role,...x}=r;return {...x,papel:role}}
  }
  /* los permisos por persona de la ficha 02 (EQUIPO_TEST) van aparte y siguen como estaban */
  return fila&&await pregunta('equipo-status',id)?fila:null;
}
export const locales=request=>request('/rest/v1/rpc/restaurant_studio_places',{method:'POST',body:{}}).then(r=>Array.isArray(r)?r:[]).catch(()=>[]);

const estilo=x=>{const s=document.createElement('style');s.textContent=x;document.head.append(s)};
/* el Studio, con lo de ese papel y nada más. Es una hoja de estilo: vale para las piezas que llegan tarde.
   Las secciones «negocio-…» se pintan dentro del panel «project» con data-negocio: ese caso no se tapa */
export function viste(papel){
  const p=PAPELES[papel];if(!p)return;
  document.documentElement.dataset.papel=papel;
  const lista=p.ve||p.no,uno=k=>`[data-panel="${CSS.escape(k)}"]`,filtro=p.ve?`:not(${lista.map(uno).join(',')})`:`:is(${lista.map(uno).join(',')})`;
  estilo(`#studio :is(.studio-nav button[data-panel],.studio-panel:not([data-negocio]))${filtro},#studio :is([data-cloud-publish],.sto-publica),#studio [data-cloud-publish]~a[href*=restaurantPublication][hidden]{display:none!important}
  #studio :is(${['rs-connect-title','rs-pos-title','rs-bill-title','te-t','tp-t'].map(x=>`[aria-labelledby="${x}"]`).join(',')}){display:none!important}
  #studio .sp-papel{display:block;margin:8px 0 0;max-width:46ch;font:15px/1.4 system-ui;letter-spacing:0;text-transform:none;color:inherit}#studio .sp-papel b{display:inline;font:600 15px/1.4 system-ui;letter-spacing:0;text-transform:none}`);
  const pon=()=>{const c=document.querySelector('#studio .studio-titleline');if(!c)return;let n=c.querySelector('.sp-papel');if(!n){n=el('span','sp-papel');c.append(n)}n.replaceChildren(el('b','',t(p.nombre)),document.createTextNode(' · '+t(p.frase)))};
  pon();new MutationObserver(pon).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale','lang']});
  /* la primera pestaña del Studio puede ser una que no le toca: se entra por la suya, una sola vez */
  let n=0;const llega=setInterval(()=>{
    const O=window.RestaurantStudioOrden,listo=document.documentElement.dataset.studioOrden==='listo';
    if(++n>120)return clearInterval(llega);
    if(!listo&&n<40)return;
    const b=[...document.querySelectorAll('#studio .studio-nav button[data-panel]')].find(x=>getComputedStyle(x).display!=='none');if(!b)return;
    clearInterval(llega);
    /* las zonas del menú en las que no le queda nada */
    const D=window.RestaurantStudioOrdenDatos,vacias=(D?.ZONAS||[]).map(z=>z[0]).filter(z=>!D.SECCIONES.some(x=>x.zona===z&&!x.en&&deja(papel,x.panel)));
    if(vacias.length)estilo(vacias.map(z=>`#studio .sto-zonas [data-zona=${z}]`).join(',')+(['efectos','ajustes'].every(z=>vacias.includes(z))?',#studio .sto-zonas [data-zona=mas]':'')+'{display:none!important}');
    if(listo&&O?.va)O.va(p.entra);else b.click();
  },250);
}

/* para el dueño: qué verá cada puesto, con las mismas fotos del menú */
export function cuadro(panel){
  if(panel.querySelector('.sp-cuadro'))return;
  estilo(`#studio .sp-cuadro{padding:1rem;font:16px/1.45 system-ui;color:#17140f}#studio .sp-cuadro h4{font:600 19px/1.2 system-ui;margin:0 0 6px}#studio .sp-cuadro h5{font:600 16px/1.2 system-ui;margin:20px 0 8px;letter-spacing:0;text-transform:none}#studio .sp-cuadro p{margin:0;max-width:62ch;font:16px/1.45 system-ui;color:#4c463b}
  #studio .sp-puestos{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin:14px 0 0}#studio .sp-cuadro .sp-puestos button{min-height:48px;margin:0;padding:8px 10px;border:1px solid #17140f;border-radius:0;background:transparent;color:#17140f;font:600 15px/1.2 system-ui;letter-spacing:0;text-transform:none;height:auto;white-space:normal}
  #studio .sp-cuadro .sp-puestos button[aria-pressed=true]{background:#17140f;color:#fff}#studio .sp-cuadro .sp-puestos button:focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
  #studio .sp-fotos{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:14px 12px}#studio .sp-fotos li{min-width:0;font:600 15px/1.25 system-ui;overflow-wrap:break-word}#studio .sp-fotos img,#studio .sp-fotos i{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;margin:0 0 6px;background:#ece5d8}`);
  const s=el('section','rs-bill sp-cuadro');s.setAttribute('aria-labelledby','qv-t');panel.append(s);let ahora='kitchen';
  const D=()=>window.RestaurantStudioOrdenDatos;
  function pinta(){
    const h=el('h4','',t('Quién ve qué'));h.id='qv-t';const g=el('div','sp-puestos');g.setAttribute('role','group');g.setAttribute('aria-label',t('Puesto'));
    for(const [k,p] of Object.entries(PAPELES)){const b=el('button','',t(p.nombre));b.type='button';b.dataset.puesto=k;b.setAttribute('aria-pressed',String(k===ahora));b.onclick=()=>{ahora=k;pinta();s.querySelector(`[data-puesto=${k}]`).focus()};g.append(b)}
    const u=el('ul','sp-fotos'),S=(D()?.SECCIONES||[]).filter(x=>!x.en&&!x.con&&x.zona!=='efectos'&&deja(ahora,x.panel));
    for(const x of S){const li=el('li');if(x.ico)li.append(el('i'));else{const f=el('img');f.src=`/assets/platform/studio-orden/${x.foto||x.id}.webp`;f.alt='';f.loading='lazy';f.width=240;f.height=180;li.append(f)}li.append(t(x.tab||x.nombre));u.append(li)}
    if(deja(ahora,'momentos')){const li=el('li'),f=el('img');f.src='/assets/platform/studio-orden/momentos.webp';f.alt='';f.loading='lazy';f.width=240;f.height=180;li.append(f,t('Efectos'));u.append(li)}
    s.replaceChildren(h,el('p','',t('Elige un puesto y mira lo que verá al entrar con su cuenta.')),g,el('h5','',t('Lo que ve')),u,el('h5','',t('Lo que no puede')),el('p','',t(NIEGA[ahora])));
  }
  pinta();
  new MutationObserver(pinta).observe(document.documentElement,{attributes:true,attributeFilter:['data-studio-orden','data-locale','lang']});
}
