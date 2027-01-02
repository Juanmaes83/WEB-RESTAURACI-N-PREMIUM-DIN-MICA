/* Studio móvil (27/12/2026, dormido): el Studio del equipo del local, con el pulgar.
   La página no decide permisos: enseña lo que el servidor dice que esta cuenta puede hacer, y el servidor lo vuelve a
   comprobar en cada cambio. Los datos son el mismo borrador que edita el ordenador. Ver docs/STUDIO-MOVIL-ENTREGA.md */
import {createQueue} from './studio-movil-cola.mjs';
import {createPhotos} from './studio-movil-fotos.mjs';
const D=window.MovilDatos,$=id=>document.getElementById(id),UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const KEY='restaurant-preview-session',SEEN='studio-movil-visto',IDLE=30*60*1000,wanted=new URLSearchParams(location.search).get('local')||'';
/* el local del enlace: en Producción el Studio móvil solo se abre con él (encendido por local) */
const LINK=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(wanted)?wanted:'00000000-0000-4000-8000-000000000000';
const main=$('vista'),nav=$('pie'),chip=$('estado'),root=document.documentElement;
function h(tag,p={},...kids){const n=document.createElement(tag);for(const [k,v] of Object.entries(p)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k in n&&!k.startsWith('aria')&&typeof v!=='string'||k==='value'||k==='textContent')n[k]=v;else n.setAttribute(k,v===true?'':v)}n.append(...kids.flat(9).filter(k=>k!=null&&k!==false&&k!==''));return n}
const btn=(text,on,cls='',p={})=>h('button',{type:'button',class:'sm-btn '+cls,onclick:on,...p},text);
let toastTimer;const toast=t=>{const v=$('voz');v.textContent=t;v.hidden=!t;clearTimeout(toastTimer);if(t)toastTimer=setTimeout(()=>{v.hidden=true},Math.max(4000,t.length*70))};
const WHY={cargando:'Todavía se está cargando.',nombre:'Escribe un nombre.',texto:'Ese texto es demasiado largo.',color:'Elige un color.',revision:'Marca que una persona ha revisado los alérgenos.',alergenos:'Antes de enseñarlo, escribe sus alérgenos y confirma que una persona los ha revisado.',
  minimo:`Tu web necesita al menos ${D.MIN_DISHES} platos. Puedes ocultar este en lugar de borrarlo.`,role:'Tu cuenta no puede cambiar esto.',plato:'Ese plato ya no existe.',foto:'La foto no ha llegado bien. Vuelve a elegirla.',horario:'Revisa las horas.',grande:'Tu proyecto es demasiado grande para guardarlo desde el móvil.',resenas:'Ese código de Google no es válido.','alergenos-deshacer':'Los alérgenos no se deshacen solos: cámbialos dentro del plato, con su revisión.',restaurant:'Este local ya no existe.',movil:'El Studio móvil no está activado en este entorno.'};
Object.assign(WHY,{vino:'Esa botella ya no existe.','nombre-vino':'Escribe el nombre del vino.',codigo:'Ese código de barras no es correcto.',lote:'Ese lote no se puede guardar.',repetido:'Esa botella ya está en tu bodega.','bodega-llena':`La bodega admite ${D.MAX_WINES} botellas.`,'bodega-pocas':'Hacen falta al menos dos botellas para enseñarla.',bodega:'La bodega desde el móvil no está disponible en este entorno.'});
Object.assign(WHY,{'revision-ingles':'Marca que alguien que sabe inglés ha revisado los alérgenos.',letra:'Esa letra no está disponible.',marca:'La marca desde el móvil no está disponible en este entorno.',idiomas:'Los textos en inglés no están disponibles en este entorno.'});
const why=r=>WHY[r]||'No se ha podido hacer. Vuelve a intentarlo.';

/* ───────── sesión ───────── */
let endpoint=null,session=null,renewing=null,mail='',me=null,queue=null,photos=null,urls={},expires=0,openedAt=0;
const keep=s=>{session=s;if(s?.user?.email)mail=s.user.email;try{s?sessionStorage.setItem(KEY,JSON.stringify(s)):sessionStorage.removeItem(KEY)}catch{}};
const fail=(m,x={})=>Object.assign(new Error(m),x);
async function auth(grant,body){
  const r=await fetch(`${endpoint.url}/auth/v1/token?grant_type=${grant}`,{method:'POST',headers:{apikey:endpoint.key,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw fail('auth',{denied:r.status>=400&&r.status<500&&r.status!==429,many:r.status===429});const s=await r.json();if(!s.user?.id||s.user.is_anonymous)throw fail('auth',{denied:true});return s;
}
async function token(){
  if(!session)throw fail('session',{session:true});
  if(session.expires_at<=Date.now()/1000+60){renewing??=auth('refresh_token',{refresh_token:session.refresh_token}).then(keep).finally(()=>{renewing=null});try{await renewing}catch(e){if(e.denied){keep(null);throw fail('session',{session:true})}throw e}}
  return session.access_token;
}
const post=async(url,body,t)=>{const r=await fetch(url,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(body)});return {status:r.status,...await r.json().catch(()=>({ok:false}))}};
const api=async(action,body={},id=me?.id)=>post('/api/kitchen',{...body,action,restaurantId:id||LINK},await token());
/* contraseña: para seguir tras una pausa o para lo delicado. No se guarda en ningún sitio */
let asking=null;
function password({title,text,cancel=true}){
  return asking??=new Promise(done=>{
    const d=$('clave'),bad=h('p',{class:'sm-bad',role:'alert',hidden:true}),f=h('input',{type:'password',name:'password',autocomplete:'current-password',required:true}),go=h('button',{type:'submit',class:'sm-btn go'},'Continuar');
    const end=v=>{asking=null;d.oncancel=null;if(d.open)d.close();d.replaceChildren();done(v)};
    d.replaceChildren(h('h2',{id:'clave-t'},title),h('p',{},text),h('form',{method:'dialog',onsubmit:async e=>{e.preventDefault();if(!f.value)return;go.disabled=true;go.textContent='Comprobando…';bad.hidden=true;
      try{keep(await auth('password',{email:mail,password:f.value}));seen();end(true)}catch(x){bad.textContent=x.many?'Demasiados intentos. Espera un minuto.':x.denied?'La contraseña no coincide.':'No hay conexión. Vuelve a intentarlo.';bad.hidden=false;go.disabled=false;go.textContent='Continuar';f.select()}}},
      h('input',{type:'email',name:'email',autocomplete:'username',value:mail,readOnly:true,hidden:true}),h('label',{class:'sm-f'},'Contraseña',f,h('small',{},mail)),bad,go,
      cancel?btn('Ahora no',()=>end(false)):btn('Entrar con otra cuenta',()=>{keep(null);location.reload()})));
    d.oncancel=e=>{e.preventDefault();if(cancel)end(false)};d.showModal();f.focus();
  });
}
const again=()=>password({title:'Vuelve a entrar',text:'Tu sesión se ha cerrado por seguridad. Lo que has cambiado sigue en este móvil.',cancel:false});
const sure=what=>password({title:'Confirma que eres tú',text:`Escribe tu contraseña para ${what}. Vale durante 10 minutos.`});
/* llamada que puede pedir la contraseña; devuelve null si la persona no quiere */
async function guarded(call,what){
  for(let i=0;i<3;i++){let r;try{r=await call()}catch(e){if(!e.session)return {status:0,ok:false,reason:'red'};r={status:401}}
    if(r.status===401){await again();continue}if(r.reason==='verificar'){if(!await sure(what))return null;continue}return r}
  return {status:401,ok:false};
}
const seen=()=>{try{sessionStorage.setItem(SEEN,String(Date.now()))}catch{}};
const idle=()=>{let t=0;try{t=Number(sessionStorage.getItem(SEEN))||0}catch{}return t>0&&Date.now()-t>IDLE};
function guard(){if(!session||!me||asking)return;if(idle()||(expires&&Date.now()/1000>expires)){keep(null);again().then(()=>{refresh();queue?.retry();photos?.run()})}}
async function leave(scope){
  const left=(queue?.state().waiting||0)+(photos?.jobs().length||0)+(queue?.state().clash.length||0);
  if(left&&!confirm(`Hay ${left} ${left===1?'cambio que aún no ha llegado':'cambios que aún no han llegado'}. Se quedan en este móvil y saldrán cuando vuelvas a entrar aquí con tu cuenta. ¿Cerrar la sesión?`))return;
  let ok=true;try{const r=await fetch(`${endpoint.url}/auth/v1/logout?scope=${scope}`,{method:'POST',headers:{apikey:endpoint.key,Authorization:'Bearer '+await token()}});ok=r.ok||r.status===401||r.status===403}catch{ok=false}
  if(scope==='global'&&!ok)return toast('No se ha podido cerrar en los demás dispositivos. Comprueba la conexión y repítelo.');
  silent=true;queue?.stop();photos?.stop();keep(null);try{sessionStorage.removeItem(SEEN)}catch{}location.hash='';location.reload();
}

/* ───────── estado de guardado, siempre a la vista ───────── */
let silent=false,painted='';
function status(){
  if(!queue)return;const s=queue.state(),n=s.waiting+photos.jobs().length,many=n===1?'1 cambio':`${n} cambios`;
  let k=s.status,t='Todo guardado';
  if(k==='guardado'&&photos.jobs().length)k=photos.state()==='esperando'?'sin-conexion':'guardando';
  if(k==='guardando')t='Guardando…';if(k==='sin-conexion')t=`Sin conexión: ${many} en este móvil`;if(k==='reintentando')t=`Reintentando: ${many} en este móvil`;
  if(k==='conflicto')t='Elige con qué te quedas';if(k==='rechazado')t='Algo no se ha guardado';if(k==='sesion')t='Vuelve a entrar';if(k==='verificar')t='Falta tu contraseña';
  if(k==='guardado'&&photos.state()==='rechazada')t='Una foto no se ha podido subir';
  chip.hidden=false;chip.dataset.s=k;if(chip.textContent!==t)chip.textContent=t;root.dataset.guardado=k;
}
chip.onclick=async()=>{const s=chip.dataset.s;if(s==='sesion'){await again();queue.retry()}else if(s==='verificar'){if(await sure('borrar el plato'))queue.retry()}else if(s==='conflicto'||s==='rechazado')go('avisos');else{toast(s==='guardado'?'Todo ha llegado a tu proyecto.':'Se reintenta solo. No cierres sesión hasta que ponga «Todo guardado».');queue.retry();photos.run()}};
let prompted='';
function onQueue(s){
  if(silent)return;status();
  if(s.status!==prompted){prompted=s.status;if(s.status==='sesion')again().then(()=>queue.retry());if(s.status==='verificar')sure('borrar el plato').then(y=>{if(y)queue.retry()});if(s.status==='conflicto'||s.status==='rechazado')go('avisos')}
  if(!s.kept)toast('Este móvil no deja guardar una copia. No cierres la página hasta que ponga «Todo guardado».');
  repaint();
}
/* se vuelve a pintar solo si han cambiado los datos y nadie está escribiendo: un dedo nunca pierde su botón */
let pressed=0,repaintLater;for(const t of ['pointerdown','pointerup'])addEventListener(t,()=>{pressed=Date.now()},{capture:true,passive:true});
function repaint(force){
  if(!queue)return;const now=JSON.stringify([queue.current(),queue.state().clash,queue.state().rejected,photos.jobs().length,me.published]);
  if(!force&&(now===painted||(main.contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)&&!/checkbox|file/.test(document.activeElement.type))))return;
  /* si acaba de haber un dedo, se espera: pintar justo entonces cambia el botón de sitio y el toque se pierde (28/12) */
  if(!force&&Date.now()-pressed<350){clearTimeout(repaintLater);repaintLater=setTimeout(repaint,360);return}
  painted=now;if(ROUTES[route()]?.live)draw(false);
}
const edit=c=>{const r=queue.edit(c);if(r)toast(why(r));return !r};
const P=()=>queue.current(),read=(k,id,f)=>D.read(P(),{k,id,f});
const can=x=>D.can(me.role,x);

/* ───────── piezas de formulario ───────── */
function text(label,change,{area=false,max=200,hint='',type='text',mode,placeholder=''}={}){
  let had=read(change.k,change.id,change.f)||'';const f=h(area?'textarea':'input',{...(area?{}:{type}),maxLength:max,value:had,inputmode:mode,placeholder,autocomplete:'off',enterkeyhint:area?null:'done'}),bad=h('p',{class:'sm-bad',role:'alert',hidden:true});let t;
  const save=()=>{clearTimeout(t);if(D.line(f.value)===had){bad.hidden=true;return}const r=queue.edit({...change,v:f.value,was:had});if(!r)had=D.line(f.value);bad.textContent=r?why(r):'';bad.hidden=!r;f.setAttribute('aria-invalid',String(!!r))};
  f.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(save,500)});f.addEventListener('change',save);f.addEventListener('blur',save);leaving.push(save);
  return [h('label',{class:'sm-f'},label,f,hint?h('small',{},hint):null),bad];
}
function sw(title,sub,on,change,extra={}){const i=h('input',{type:'checkbox',role:'switch',checked:on,...extra,onchange:()=>{if(!change(i.checked))i.checked=!i.checked}});return h('label',{class:'sm-sw'},h('span',{},h('b',{},title),sub?h('small',{},sub):null),i)}
const row=(title,sub,to,end='',pic)=>h('button',{type:'button',class:'sm-row'+(pic!==undefined?' pic':''),onclick:()=>typeof to==='function'?to():go(to)},pic!==undefined?(pic?h('img',{class:'sm-thumb',loading:'lazy',src:pic,alt:''}):h('span',{class:'sm-thumb'})):null,h('span',{},h('b',{},title),sub),h('span',{},end));
const rows=(...r)=>h('ul',{class:'sm-list'},r.flat().filter(Boolean).map(x=>h('li',{},x)));
const small=t=>h('small',{},t),back=(to,t)=>h('button',{type:'button',class:'sm-back',onclick:()=>go(to)},'‹ '+t);
const src=(path,plain)=>path?photos.url(path)||urls[path]||'':typeof plain==='string'?plain:plain?.src||'';
const dishPic=d=>photos.pending('plato.foto',d.id)||src(d.cloudPath,d.image);
const dishes=()=>P().menu.dishes,off=()=>P().modules?.order?.unavailable||[],plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function picker(k,id,{logo=false}={}){
  const make=(label,capture)=>{const i=h('input',{type:'file',accept:'image/*','aria-label':label,...(capture?{capture:'environment'}:{}),onchange:async()=>{const f=i.files[0];i.value='';if(!f)return;if(!/^image\//.test(f.type)&&f.type)return toast('Elige una foto. Los vídeos se suben desde el ordenador.');
    toast('Preparando la foto…');try{await photos.add(k,id,f,{logo});toast(photos.kept()?'La foto está en este móvil y se está subiendo.':'La foto se está subiendo. No cierres la página todavía.');repaint(true)}catch{toast('No se puede leer esa foto. Prueba con otra.')}}});return h('label',{class:'sm-btn sm-file'},label,i)};
  return h('div',{class:'sm-two'},logo?null:make('Hacer foto',true),make(logo?'Elegir logotipo':'Elegir foto',false));
}

/* ───────── pantallas ───────── */
function publishCard(){
  const v=queue.state().version,p=me.published,fresh=p&&p.version===v,wait=queue.state().waiting+photos.jobs().length;
  if(fresh&&!wait)return h('section',{class:'sm-card'},h('h3',{},'Tu web está al día'),h('p',{class:'sm-note'},`Publicada el ${when(p.at)}.`),h('a',{class:'sm-btn',href:`./?restaurantSite=${me.id}`,target:'_blank',rel:'noopener'},'Ver mi web'));
  return h('section',{class:'sm-card','data-w':'1'},h('h3',{},p?'Hay cambios sin publicar':'Tu web todavía no está publicada'),
    h('p',{},can('publish')?'Tus clientes ven los cambios cuando publiques.':'Tus clientes ven los cambios cuando el dueño publique.'),
    can('publish')?btn('Publicar los cambios',publish,'go',{id:'publicar'}):null);
}
const pubOps=new Map();
async function publish(){
  const s=queue.state();if(s.clash.length)return go('avisos');if(s.waiting||photos.jobs().length)return toast('Espera a que ponga «Todo guardado» y vuelve a publicar.');
  const b=$('publicar');if(b){b.disabled=true;b.textContent='Publicando…'}
  const v=s.version;if(!pubOps.has(v))pubOps.set(v,crypto.randomUUID());
  const r=await guarded(()=>api('movil-publicar',{op:pubOps.get(v),expected:v}),'publicar en tu web');
  if(r?.ok){me.published=r.published;toast('Publicado. Tu web ya enseña los cambios.')}
  else if(r?.reason==='version'){await refresh();toast('Otra persona ha guardado algo mientras tanto. Revísalo y publica otra vez.')}
  else if(r)toast(r.status===0?'No hay conexión: no se ha publicado. Vuelve a intentarlo.':r.reason==='foto'?'Falta una foto del proyecto. Vuelve a subirla y publica.':why(r.reason));
  repaint(true);if(route()!=='hoy'&&route()!=='ajustes')return;draw(false);
}
const when=iso=>new Date(iso).toLocaleString('es-ES',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
let soldQuery='',cartaQuery='';
function soldOut(){
  const box=h('ul',{class:'sm-list'}),q=h('input',{class:'sm-search',type:'search',placeholder:'Buscar un plato','aria-label':'Buscar un plato',value:soldQuery});
  const paint=()=>{const o=off(),k=plain(soldQuery),all=dishes().filter(d=>d.enabled!==false),hit=k?all.filter(d=>plain(D.dishText(P(),d.id,'name')).includes(k)):[...all.filter(d=>o.includes(d.id)),...all.filter(d=>!o.includes(d.id))].slice(0,6);
    box.replaceChildren(...(hit.length?hit.map(d=>h('li',{},sw(D.dishText(P(),d.id,'name'),o.includes(d.id)?'Agotado':'Disponible',o.includes(d.id),v=>{const r=edit({k:'plato.agotado',id:d.id,v});paint();return r},{'data-off':d.id}))):[h('li',{class:'sm-log'},'Ningún plato se llama así.')]))};
  q.oninput=()=>{soldQuery=q.value;paint()};paint();return [q,box];
}
/* C46: si está encendido y la web está publicada, se agota al momento; si no, al publicar, como siempre */
let ahora=null;const alMomento=()=>{if(ahora?.id===me.id)return ahora.box;const box=h('div');ahora={id:me.id,box};import('./studio-agotado.mjs').then(m=>box.replaceChildren(m.agotado({fijo:true,call:async b=>{const {action,...x}=b;return api(action,x)}}))).catch(()=>{ahora=null;box.replaceChildren(...soldOut())});return box};
const HOY=()=>[h('h2',{},'Hoy'),publishCard(),h('h3',{},'¿Se ha acabado algo?'),...(me.agotar&&me.published?[alMomento()]:[h('p',{class:'sm-note'},'Marca el plato como agotado. En la carta de tu web se ve al publicar.'),soldOut()]),
  rows(row('La pizarra de hoy',small('El menú del día. Esto se ve al momento, sin publicar.'),'pizarra','›'),can('orders')?row('Pedidos y cocina',small('Se ven y se mueven al momento.'),'pedidos','›'):null)];
const CARTA=()=>{
  const list=h('ul',{class:'sm-list'}),q=h('input',{class:'sm-search',type:'search',placeholder:'Buscar en la carta','aria-label':'Buscar en la carta',value:cartaQuery});
  const paint=()=>{const k=plain(cartaQuery),o=off(),hit=dishes().filter(d=>plain(D.dishText(P(),d.id,'name')).includes(k));
    list.replaceChildren(...(hit.length?hit.map(d=>{const al=D.dishText(P(),d.id,'allergens'),st=d.enabled===false?'Oculto':o.includes(d.id)?'Agotado':'En la carta';return h('li',{},row(D.dishText(P(),d.id,'name')||'Sin nombre',[small(st),al?null:h('small',{class:'alert'},'Faltan los alérgenos')],'plato/'+d.id,D.dishText(P(),d.id,'price')||'—',dishPic(d)))}):[h('li',{class:'sm-log'},cartaQuery?'Ningún plato se llama así.':'Todavía no hay platos.')]))};
  q.oninput=()=>{cartaQuery=q.value;paint()};paint();
  const g=h('div');if(!can('orders'))hayGuia().then(si=>{if(si)g.append(rows(filaGuia()))});
  return [h('h2',{},'Carta y precios'),g,cellar?rows(row('Tu bodega',small(`${D.wines(P()).length||'Sin'} ${D.wines(P()).length===1?'botella':'botellas'} · escanea y guarda`),'bodega','›')):null,btn('Añadir un plato',()=>go('nuevo'),'go'),q,list];
};
const NUEVO=()=>{
  const n=h('input',{type:'text',name:'nombre',maxLength:80,autocomplete:'off',required:true}),p=h('input',{type:'text',name:'precio',maxLength:24,autocomplete:'off',inputmode:'text',placeholder:'12 €'});
  return [back('carta','Carta'),h('h2',{},'Plato nuevo'),h('p',{class:'sm-lead'},'Nace oculto. Lo enseñas cuando tenga foto, precio y alérgenos revisados.'),h('form',{onsubmit:e=>{e.preventDefault();const id='plato-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);if(edit({k:'plato',id,v:{dish:{name:n.value,price:p.value}}}))go('plato/'+id,true)}},h('label',{class:'sm-f'},'Nombre',n),h('label',{class:'sm-f'},'Precio',p),h('button',{type:'submit',class:'sm-btn go'},'Crear el plato'))];
};
const drafts=new Map();
const PLATO=id=>{
  const d=dishes().find(x=>x.id===id);if(!d)return [back('carta','Carta'),h('h2',{},'Ese plato ya no está'),h('p',{},'Puede que otra persona lo haya borrado.')];
  const pic=dishPic(d),al=D.dishText(P(),id,'allergens'),pos=dishes().indexOf(d);
  const dr=drafts.get(id)||{t:al,ok:false},at=h('textarea',{maxLength:200,value:dr.t,autocomplete:'off',placeholder:'Por ejemplo: gluten, huevo, lácteos. Si no lleva ninguno, escríbelo.'}),ck=h('input',{type:'checkbox',id:'revisado',checked:dr.ok}),sv=btn('Guardar los alérgenos',()=>{if(edit({k:'plato.texto',id,f:'allergens',v:at.value,reviewed:ck.checked,was:al})){drafts.delete(id);toast('Alérgenos cambiados.');draw(false)}},'',{disabled:true,id:'guardar-alergenos'});
  const chk=()=>{sv.disabled=!(ck.checked&&D.line(at.value)!==al)};at.oninput=ck.onchange=()=>{drafts.set(id,{t:at.value,ok:ck.checked});chk()};chk();
  leaving.confirm=()=>{const ok=D.line(at.value)===al||confirm('Has escrito alérgenos y no los has guardado. ¿Salir y perderlos?');if(ok)drafts.delete(id);return ok};
  const move=n=>{const ids=dishes().map(x=>x.id),t=pos+n;if(t<0||t>=ids.length)return;ids.splice(pos,1);ids.splice(t,0,id);edit({k:'orden',v:ids});draw(false);toast(`Ahora es el número ${t+1} de la carta.`)};
  return [back('carta','Carta'),h('h2',{},D.dishText(P(),id,'name')),pic?h('img',{class:'sm-photo',src:pic,alt:'Foto actual del plato'}):h('p',{class:'sm-lead'},'Sin foto todavía.'),picker('plato.foto',id),
    h('div',{class:'sm-card'},sw('Está en la carta',d.enabled===false?'Ahora está oculto':'Tus clientes lo ven al publicar',d.enabled!==false,v=>{const r=edit({k:'plato.visible',id,v});if(r)draw(false);return r}),sw('Agotado','Se ve en la carta, pero no se puede pedir',off().includes(id),v=>edit({k:'plato.agotado',id,v}))),
    text('Nombre',{k:'plato.texto',id,f:'name'},{max:80}),text('Precio',{k:'plato.texto',id,f:'price'},{max:24,placeholder:'12 €'}),text('Descripción',{k:'plato.texto',id,f:'short'},{area:true,max:240}),text('Ingredientes',{k:'plato.texto',id,f:'ingredients'},{area:true,max:300}),
    ingles?ingles.notice('plato-'+id):P().english?h('p',{class:'sm-note'},'Tu web también está en inglés. El nombre y la descripción en inglés se cambian en el ordenador.'):null,
    h('section',{class:'sm-card','data-w':al?null:'2'},h('h3',{},'Alérgenos'),al?null:h('p',{},'Sin escribir. Un plato oculto no se puede enseñar hasta que estén.'),h('label',{class:'sm-f'},'Qué contiene',at),h('label',{class:'sm-check'},ck,h('span',{},'Una persona los ha revisado con la receta delante.')),sv),
    h('div',{class:'sm-two'},btn('Subir en la carta',()=>move(-1),'',{disabled:pos===0}),btn('Bajar en la carta',()=>move(1),'',{disabled:pos===dishes().length-1})),
    can('delete')?btn('Borrar el plato',async()=>{if(!confirm(`¿Borrar «${D.dishText(P(),id,'name')}»? Podrás recuperarlo en Ajustes, Cambios.`))return;if(edit({k:'plato',id,v:null})){leaving.length=0;leaving.confirm=null;go('carta')}},'bad'):h('p',{class:'sm-note'},'Borrar platos lo hace el dueño o el encargado. Tú puedes ocultarlo.')];
};
const WEB=()=>{const m=P().modules||{};return [h('h2',{},'Tu web'),rows(row('Portada',small('Título, texto y botón'),'portada','›'),row('Animación de portada',small(m.heroPortada?.hero?'Elegida':'La portada de siempre'),'hero','›'),row('Fotos',small('Portada, sala, cocina y logotipo'),'fotos','›'),row('Horario y contacto',small(D.text(P(),'visit.service')||'Sin escribir'),'horario','›'),
  row('Carta Viva',small(m.cartaPop?.enabled?'Encendida':'Apagada'),'viva','›'),row('Momentos',small('Las escenas animadas de tu web'),'momentos','›'),can('settings')?row('Marca',small(marca?'Nombre, color, letra y fondo':'Nombre y color'),'marca','›'):null,ingles?ingles.entry():null)]};
const PORTADA=()=>[back('web','Tu web'),h('h2',{},'Portada'),['hero.kicker','hero.line1','hero.line2','hero.body','hero.cta'].map(id=>text(D.TEXTS[id][0],{k:'texto',id},{max:D.TEXTS[id][1],area:id==='hero.body'})),P().modules?.heroPortada?.hero?h('p',{class:'sm-note'},'Tienes una animación de portada elegida: mientras esté puesta, se ve ella y no estos textos.'):null,ingles?ingles.notice('hero'):P().english?h('p',{class:'sm-note'},'La versión en inglés se cambia en el ordenador.'):null];
const lib=new Map(),load=s=>{if(!lib.has(s))lib.set(s,new Promise((ok,no)=>{const n=h('script',{src:s});n.onload=ok;n.onerror=()=>{lib.delete(s);no(new Error(s))};document.head.append(n)}));return lib.get(s)};
const HERO=async()=>{await load('./hero-portada.js');const cur=read('hero'),pick=(hero,preset='')=>{if(edit({k:'hero',v:{hero,preset}}))draw(false)};
  const card=(name,sub,img,on,f)=>h('li',{},h('button',{type:'button','aria-pressed':String(on),onclick:f},img?h('img',{loading:'lazy',src:img,alt:''}):null,h('span',{},name,sub?small(sub):null)));
  return [back('web','Tu web'),h('h2',{},'Animación de portada'),h('p',{class:'sm-lead'},'Pulsa una para ponerla. Se ve en tu web al publicar.'),h('ul',{class:'sm-heroes'},card('La portada de siempre','Con tu título y tu foto','',!cur.hero,()=>pick('')),window.HeroPortada.heroes.flatMap(x=>(x.presets||[{id:'',name:''}]).map(p=>card(x.name+(p.name?' · '+p.name:''),x.para,x.thumb(p.id),cur.hero===x.key&&(!p.id||cur.preset===p.id||(!cur.preset&&p===x.presets[0])),()=>pick(x.key,p.id)))))]};
const FOTOS=()=>[back('web','Tu web'),h('h2',{},'Fotos'),h('p',{class:'sm-lead'},'Las fotos de los platos se cambian dentro de cada plato.'),Object.entries(D.SLOTS).filter(([k])=>k!=='logo'||can('settings')).map(([k,name])=>{const m=P().media?.[k]||{},u=photos.pending('foto',k)||src(m.cloudPath,m.url),video=m.type==='video'&&!photos.pending('foto',k);
  return h('section',{class:'sm-card'},h('h3',{},name),video?h('p',{},'Ahora hay un vídeo. Si pones una foto, lo sustituye.'):u?h('img',{class:'sm-photo','data-logo':k==='logo'?'1':null,loading:'lazy',src:u,alt:'Foto actual: '+name}):h('p',{class:'sm-note'},'Sin foto propia.'),picker('foto',k,{logo:k==='logo'}))}),h('p',{class:'sm-note'},'La foto se reduce antes de subir y pierde la ubicación que guarda la cámara. Si sale gente, pide permiso antes de publicarla.')];
const HORARIO=()=>{
  let cur=read('horario');const w=Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,(cur.week[d]||[]).map(r=>[...r])]));let closed=[...cur.closedDates];
  const box=h('div'),shut=h('div'),line=h('p',{class:'sm-note'}),say=()=>{const t=D.scheduleText({week:w});line.textContent=t?`Se leería así: ${t}`:'Sin horas escritas.'};
  const save=()=>{say();if(Object.values(w).flat().some(r=>!r[0]||!r[1]))return;const v=D.schedule({tz:cur.tz,week:w,closedDates:closed});if(edit({k:'horario',v,was:cur}))cur=v};
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const paint=()=>{box.replaceChildren(h('div',{class:'sm-list'},D.WEEK.map((d,n)=>h('section',{class:'sm-day'},h('h3',{},cap(D.DAYS[d])+(w[d].length?'':': cerrado')),w[d].map((r,i)=>h('div',{class:'sm-turn'},[0,1].map(j=>{const f=h('input',{type:'time',value:r[j]==='24:00'?'00:00':r[j],'aria-label':`${cap(D.DAYS[d])}, turno ${i+1}, ${j?'cierra':'abre'}`,onchange:()=>{r[j]=f.value;save()}});return f}),h('button',{type:'button',class:'sm-mini','aria-label':`Quitar el turno ${i+1} del ${D.DAYS[d]}`,onclick:()=>{w[d].splice(i,1);save();paint()}},'×'))),
    h('div',{class:'sm-row2'},w[d].length<3?h('button',{type:'button',class:'sm-mini',onclick:()=>{w[d].push(w[d].length?['20:00','23:30']:['13:00','16:00']);save();paint()}},w[d].length?'Añadir turno':'Abrir este día'):null,n===0&&w[d].length?h('button',{type:'button',class:'sm-mini',onclick:()=>{for(const x of D.WEEK.slice(1))w[x]=w[d].map(r=>[...r]);save();paint()}},'Copiar a toda la semana'):null)))));
    const f=h('input',{type:'date'});shut.replaceChildren(h('label',{class:'sm-f'},'Festivos y vacaciones',f),btn('Añadir día cerrado',()=>{if(f.value&&!closed.includes(f.value)){closed=[...closed,f.value].sort();save();paint()}}),closed.length?h('div',{class:'sm-row2'},closed.map(x=>h('button',{type:'button',class:'sm-mini','aria-label':`Quitar ${x}`,onclick:()=>{closed=closed.filter(y=>y!==x);save();paint()}},new Date(x+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})+' ×'))):null)};
  paint();say();
  return [back('web','Tu web'),h('h2',{},'Horario y contacto'),box,h('div',{class:'sm-card'},line,btn('Poner este horario en mi web',()=>{const t=D.scheduleText({week:w});if(!t)return toast('Escribe antes las horas.');if(edit({k:'texto',id:'visit.service',v:t})){draw(false);toast('Horario puesto en el texto de tu web.')}})),h('div',{class:'sm-card'},shut),
    ['visit.service','visit.address','visit.contact','visit.title'].map(id=>text(D.TEXTS[id][0],{k:'texto',id},{max:D.TEXTS[id][1],area:id==='visit.service'})),ingles?ingles.notice('visit'):null];
};
const VIVA=()=>{const on=read('viva'),skin=read('viva.piel');return [back('web','Tu web'),h('h2',{},'Carta Viva'),h('div',{class:'sm-card'},sw('Encendida','La carta animada, plato a plato',on,v=>{const r=edit({k:'viva',v});if(r)draw(false);return r})),h('h3',{},'Estilo'),rows(Object.entries(D.SKINS).map(([k,n])=>{const i=h('input',{type:'radio',name:'piel',checked:k===skin,onchange:()=>edit({k:'viva.piel',v:k}),style:'width:26px;height:26px;accent-color:var(--a)'});return h('label',{class:'sm-sw'},h('b',{},n),i)})),h('p',{class:'sm-note'},'Textos, entradas y orden de la Carta Viva se ajustan en el ordenador.')]};
const runtime=()=>{const p=P(),m=x=>x?{...x,url:src(x.cloudPath,x.url)}:x;return {...p.content,brand:p.brand,modules:p.modules,media:Object.fromEntries(Object.entries(p.media||{}).map(([k,v])=>[k,m(v)])),dishes:dishes().map(d=>({...d,image:src(d.cloudPath,d.image)}))}};
const MOMENTOS=async()=>{await load('./momentos-local.js');const pl=window.MomentosLocal.plan(runtime());return [back('web','Tu web'),h('h2',{},'Momentos'),h('p',{class:'sm-lead'},'Enciende las escenas que quieras. Usan tu carta y tu horario.'),rows(Object.entries(D.PIECES).map(([k,name])=>{const x=pl[k],on=read('momento',k),miss=x.notes?.find(n=>!n.ok)?.text||'',sub=x.ready?(on?'Encendida':'Lista para encender'):`${on?'Encendida, pero no se enseña. ':''}${miss.split(/(?<=\.)\s/)[0]}`;return sw(name,sub,on,v=>{const r=edit({k:'momento',id:k,v});if(r)draw(false);return r},{'data-momento':k})})),h('p',{class:'sm-note'},'Los textos y los platos de cada escena se eligen en el ordenador, con vista previa.')]};
const MARCA=()=>[back('web','Tu web'),h('h2',{},'Marca'),text(D.TEXTS['brand.name'][0],{k:'texto',id:'brand.name'},{max:60}),(()=>{const i=h('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(read('color'))?read('color'):'#8f1d16',onchange:()=>edit({k:'color',v:i.value})});return h('label',{class:'sm-f'},'Color de la marca',i)})(),rows(row('Logotipo',small('Se cambia en Fotos'),'fotos','›')),marca?marca():h('p',{class:'sm-note'},'La tipografía y el resto del estilo se eligen en el ordenador.')];

/* lo que ya existe en el Studio de ordenador se reutiliza tal cual, con la misma sesión. Un panel fuera de la vista no pide nada */
const panels=new Map(),STAY=['pedidos','mesas','guia','compras','higiene'];   /* las que se refrescan solas se quedan; el resto se lee de nuevo */
async function rest(path,{method='GET',body,prefer}={}){
  const r=await fetch(endpoint.url+path,{method,headers:{apikey:endpoint.key,Authorization:'Bearer '+await token(),...(body?{'Content-Type':'application/json'}:{}),...(prefer?{Prefer:prefer}:{})},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw new Error('No se pudo completar la operación ('+r.status+').');return r.status===204?undefined:r.json().catch(()=>undefined);
}
function panel(name,mount){return async()=>{
  if(!STAY.includes(name))panels.delete(name);
  if(!panels.has(name)){const p=h('div');panels.set(name,p);const seenOnly=f=>(...a)=>p.isConnected?f(...a):Promise.reject(new Error('fuera de la vista'));p.go=()=>mount(p,{token,projectId:me.id,request:seenOnly(rest),fetchImpl:seenOnly((u,o)=>{
    /* el equipo se cambia en su pantalla, que pide la contraseña */
    if(o?.body&&/"action":"team"/.test(o.body))return Promise.resolve(new Response('{"ok":false}',{status:403}));return fetch(u,o)})})}
  const p=panels.get(name);if(p.go){const g=p.go;p.go=null;setTimeout(()=>Promise.resolve(g()).catch(()=>{}).finally(()=>{if(!p.childElementCount)p.append(h('p',{class:'sm-card'},'Esto no está activado en este entorno.'))}))}return p}}
const mod=(f,x={})=>(p,o)=>import(f).then(m=>m.mount(p,{...o,...x}));
const gated=(f,after)=>async(p,o)=>{const m=await import(f);if(await m.enabled({projectId:o.projectId,token,fetchImpl:fetch}))await m.mount(p,o);if(after)await after(p,o)};
const PANEL={pedidos:panel('pedidos',mod('./studio-kitchen.mjs')),resumen:panel('resumen',mod('./studio-summary.mjs')),mensajes:panel('mensajes',mod('./studio-inbox.mjs')),clientes:panel('clientes',mod('./studio-customers.mjs')),
  resenas:panel('resenas',mod('./studio-reviews.mjs')),qr:panel('qr',gated('./studio-qr.mjs')),mesas:panel('mesas',async(p,o)=>{const m=await import('./studio-qr.mjs');if(await m.enabled({projectId:o.projectId}))await (await import('./studio-table-calls.mjs')).mount(p,o)}),
  cierre:panel('cierre',gated('./studio-cierre.mjs')),llegada:panel('llegada',gated('./studio-llegada.mjs')),terraza:panel('terraza',gated('./studio-terraza.mjs')),extras:panel('extras',gated('./studio-extras.mjs')),guia:panel('guia',gated('./studio-guia.mjs')),compras:panel('compras',gated('./studio-compras.mjs')),higiene:panel('higiene',gated('./studio-higiene.mjs')),prevision:panel('prevision',gated('./studio-prevision.mjs')),
  reservas:panel('reservas',gated('./studio-reservations.mjs',(p,o)=>gated('./studio-reservas-publicas.mjs',(q,x)=>gated('./studio-waitlist.mjs')(q,x))(p,o)))};
const simple=(title,name,note)=>async()=>[back('servicio','Servicio'),h('h2',{},title),note?h('p',{class:'sm-lead'},note):null,await PANEL[name]()];
/* los módulos de reseñas leen y escriben aquí como si fuera el Studio */
window.RestaurantStudioConfig={get:p=>p==='brand'?P()?.brand:p==='brand.name'?D.text(P()||{},'brand.name'):p.split('.').reduce((a,k)=>a?.[k],P()),set:(p,v)=>{if(p==='modules.reviews.googlePlaceId')return edit({k:'resenas',v});throw new Error('Solo en el ordenador')},snapshot:()=>queue?runtime():{}};
const OWNER='Solo con la cuenta del dueño, por ahora.';
let cierre=null;const hayCierre=()=>cierre??=import('./studio-cierre.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false);   /* F24 */
let llegada=null;const hayLlegada=()=>llegada??=import('./studio-llegada.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false);   /* F23 · dueño, encargado y atención: los mismos que leen los mensajes */
let terraza=null;const hayTerraza=()=>terraza??=import('./studio-terraza.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false);   /* F38 */
let extras=null;const hayExtras=()=>extras??=import('./studio-extras.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false);   /* F42 · todo el equipo de sala y cocina: hay que prepararlo y servirlo */
let guia=null;const hayGuia=()=>guia??=import('./studio-guia.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false),filaGuia=()=>row('Guía de servicio',small('Cómo se sirve cada plato y qué contar'),'guia','›');   /* F36 · todo el equipo; quien no tiene «Servicio» la abre desde «Carta» */
let prevision=null;const hayPrevision=()=>prevision??=import('./studio-prevision.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false);   /* F59 */
let higiene=null;const hayHigiene=()=>higiene??=import('./studio-higiene.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false);   /* F66 */
let compras=null;const hayCompras=()=>compras??=import('./studio-compras.mjs').then(m=>m.enabled({projectId:me.id})).catch(()=>false),apunta=()=>['owner','manager','kitchen'].includes(me.role);   /* F57 · quien recibe y quien cocina */
const SERVICIO=async()=>{const own=can('own'),[espera,limpio,entra,noche,sienta,pide,cuenta,fuera]=await Promise.all([hayPrevision(),apunta()&&hayHigiene(),apunta()&&hayCompras(),can('settings')&&hayCierre(),can('inbox')&&hayLlegada(),can('orders')&&hayExtras(),hayGuia(),can('inbox')&&hayTerraza()]),lock=(t,s,to)=>own?row(t,small(s),to,'›'):row(t,small(OWNER),()=>toast(`${t}: ${OWNER.toLowerCase()}`),'');
  return [h('h2',{},'Servicio'),h('p',{class:'sm-lead'},'Lo de esta pantalla es de ahora mismo: no hay que publicarlo.'),rows(can('orders')?row('Pedidos y cocina',small('Aceptar, preparar y entregar'),'pedidos','›'):null,sienta?row('Mesa al llegar',small('Quién llega y qué mesa está libre'),'llegada','›'):null,espera?row('Cuánta gente se espera',small('Los próximos siete días'),'prevision','›'):null,fuera?row('Terraza y tiempo',small('Qué reservas de fuera se van a mojar'),'terraza','›'):null,pide?row('Extras de las reservas',small('Qué tener listo antes de que lleguen'),'extras','›'):null,entra?row('Compras y mermas',small('Apunta lo que entra y lo que se tira'),'compras','›'):null,limpio?row('Temperaturas y limpieza',small('Mide las cámaras y marca lo que se limpia'),'higiene','›'):null,cuenta?filaGuia():null,noche?row('Cerrar el turno',small('Lo que sigue abierto antes de irte'),'cierre','›'):null,lock('Reservas','El libro del día y la lista de espera','reservas'),lock('Mesas','Quién llama y quién pide la cuenta','mesas'),lock('QR de mesa','Crear, cambiar destino e imprimir','qr'),
    can('inbox')?row('Mensajes y opiniones',small('Lo que te escriben desde la web'),'mensajes','›'):null,can('settings')?row('Reseñas de Google',small('Enlace y código para pedirlas'),'resenas','›'):null,can('customers')?row('Club y clientes',small('Quién vuelve y a quién invitar'),'clientes','›'):null,can('orders')?row('Resumen del día',small('Pedidos y ventas de hoy'),'resumen','›'):null)]};
const PIZARRA=async()=>{const {mountBoard}=await import('./pizarra-hoy.mjs'),M=window.MomentosDatos,m=P().modules?.momentos||{},box=h('div',{class:'sm-card'});
  const call=async(a,b={})=>{const r=await guarded(()=>api(a,b),'escribir la pizarra');if(!r||r.status===0)throw new Error('red');return r};
  mountBoard(box,{normMenu:M.normMenu,diffMenu:M.diffMenu,base:m.pizarra?.menu||null,read:()=>call('pizarra-leer'),save:b=>call('pizarra-guardar',{...b,tz:m.schedule?.tz})});
  return [back('hoy','Hoy'),h('h2',{},'La pizarra de hoy'),m.pizarra?.enabled?null:h('p',{class:'sm-lead'},'La Pizarra Viva está apagada en tu web. Enciéndela en Tu web, Momentos, y publica.'),box]};
const AJUSTES=()=>[h('h2',{},'Ajustes'),can('draft')?publishCard():null,rows(can('draft')?row('Cambios y deshacer',small('Quién ha cambiado qué desde el móvil'),'cambios','›'):null,can('team')?row('Equipo',small('Quién entra y con qué permiso'),'equipo','›'):null,row('Sesión y seguridad',small(mail),'sesion','›'),row('Solo en el ordenador',small('Lo que aún no se puede hacer aquí'),'ordenador','›'),places>1?row('Cambiar de local',small(me.name),()=>{if(!queue?.dirty()||confirm('Hay cambios de este local que aún no han llegado. Se quedan en este móvil. ¿Cambiar de local?')){silent=true;location.href=location.pathname}},'›'):null)];
const undoOps=new Map();
const CAMBIOS=async()=>{
  const r=await guarded(()=>api('movil-cambios'));if(!r?.ok)return [back('ajustes','Ajustes'),h('h2',{},'Cambios'),h('p',{},'No se han podido leer. Comprueba la conexión.'),btn('Volver a intentarlo',()=>draw(false))];
  const undo=async(x,b)=>{if(queue.state().waiting)return toast('Espera a que ponga «Todo guardado».');b.disabled=true;if(!undoOps.has(x.op))undoOps.set(x.op,crypto.randomUUID());const q=await guarded(()=>api('movil-deshacer',{op:undoOps.get(x.op),target:x.op}),'deshacer este cambio');b.disabled=false;
    if(q?.ok){Object.assign(urls,q.media||{});queue.setBase(q.project,q.version);toast('Deshecho. Se ve en tu web al publicar.');draw(false)}else if(q)toast(q.reason==='conflicto'?'Ese dato se ha vuelto a cambiar después. No se deshace para no pisar lo nuevo.':q.reason==='deshecho'?'Ya estaba deshecho.':q.status===0?'No hay conexión: no se ha deshecho.':why(q.reason))};
  return [back('ajustes','Ajustes'),h('h2',{},'Cambios'),h('p',{class:'sm-lead'},'Lo que se ha cambiado desde el móvil. Lo hecho en el ordenador no sale aquí.'),r.rows.length?h('ul',{class:'sm-list'},r.rows.map(x=>h('li',{class:'sm-log'},h('p',{class:'sm-note'},`${x.who} · ${when(x.at)}`),x.kind==='publicar'?h('p',{},h('b',{},'Publicó la web')):h('ul',{},x.lines.map(l=>h('li',{},(x.kind==='deshacer'?'Deshecho. ':'')+l))),x.kind==='publicar'?null:x.undone?h('p',{class:'sm-note'},'Deshecho después.'):(()=>{const b=h('button',{type:'button',class:'sm-mini',onclick:()=>undo(x,b)},'Deshacer');return b})()))):h('p',{},'Todavía no hay ninguno.')];
};
const TEAM={'no-account':'Esa persona aún no tiene cuenta. Pídele que entre una vez en el Studio con ese correo.','is-owner':'Ese correo es el del dueño: ya tiene acceso a todo.',email:'Revisa el correo.',role:'Elige un permiso.'};
const EQUIPO=async()=>{
  const first=await guarded(()=>api('movil-equipo',{op:'list'}));if(!first?.ok)return [back('ajustes','Ajustes'),h('h2',{},'Equipo'),h('p',{},'No se ha podido leer el equipo.'),btn('Volver a intentarlo',()=>draw(false))];
  const box=h('div'),paint=team=>box.replaceChildren(team.length?h('ul',{class:'sm-list'},team.map(m=>h('li',{class:'sm-log'},h('p',{},h('b',{},m.email),h('br'),D.ROLE[m.role]+(m.locationId==='*'?'':' · '+m.locationId)),h('button',{type:'button',class:'sm-mini',onclick:async()=>{if(!confirm(`¿Quitar el acceso de ${m.email}?`))return;const r=await guarded(()=>api('movil-equipo',{op:'remove',userId:m.userId,locationId:m.locationId}),'quitar el acceso');if(r?.ok){paint(r.team);toast('Acceso retirado. Surte efecto ya.')}else if(r)toast('No se ha podido quitar.')}},'Quitar el acceso')))):h('p',{class:'sm-lead'},'Todavía no has añadido a nadie.'));paint(first.team);
  const e=h('input',{type:'email',required:true,autocomplete:'off',inputmode:'email'}),s=h('select',{},['manager','editor','kitchen','attention'].map(k=>h('option',{value:k},D.ROLE[k])));
  return [back('ajustes','Ajustes'),h('h2',{},'Equipo'),box,h('form',{class:'sm-card',onsubmit:async v=>{v.preventDefault();const r=await guarded(()=>api('movil-equipo',{op:'add',email:e.value,role:s.value,locationId:'*'}),'dar acceso');if(r?.ok){paint(r.team);e.value='';toast('Añadido. Ya puede entrar con su cuenta.')}else if(r)toast(TEAM[r.reason]||'No se ha podido añadir.')}},h('h3',{},'Dar acceso'),h('label',{class:'sm-f'},'Correo de su cuenta',e),h('label',{class:'sm-f'},'Permiso',s),h('button',{type:'submit',class:'sm-btn go'},'Añadir')),
    h('p',{class:'sm-note'},'Encargado: todo menos publicar, equipo y cobros. Editor: carta y web, sin borrar. Cocina: solo pedidos. Atención: pedidos, mensajes y clientes.')];
};
const SESION=()=>[back('ajustes','Ajustes'),h('h2',{},'Sesión y seguridad'),h('div',{class:'sm-card'},h('p',{},h('b',{},mail),h('br'),D.ROLE[me.role]),h('p',{class:'sm-note'},`La sesión se cierra al cerrar la página, tras 30 minutos sin usarla y, como mucho, a las 12 horas${expires?` (hoy, a las ${new Date(expires*1000).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})})`:''}.`)),btn('Cerrar sesión en este móvil',()=>leave('local')),btn('Cerrar en todos los dispositivos',()=>{if(confirm('¿Cerrar la sesión de tu cuenta en todos los dispositivos, incluido el ordenador?'))leave('global')},'bad'),h('p',{class:'sm-note'},'Si pierdes el móvil, ciérrala en todos los dispositivos desde el ordenador o desde otro móvil y cambia tu contraseña.')];
const ORDENADOR=()=>[back('ajustes','Ajustes'),h('h2',{},'Solo en el ordenador'),h('p',{class:'sm-lead'},'Todavía no se puede hacer desde aquí:'),h('ul',{class:'sm-list'},['Cobros: tu plan, tu cuenta de pagos y las devoluciones',ingles?'Fotos en otros idiomas':'Textos y fotos en inglés u otros idiomas','Vídeos','Los ajustes finos de Carta Viva, Momentos y las animaciones',marca?'Orden de las secciones y buscadores (SEO)':'Tipografía, orden de las secciones y buscadores (SEO)','Dominio propio','Reservas, mesas y QR con cuentas que no sean la del dueño'].map(t=>h('li',{class:'sm-log'},t))),can('own')?h('a',{class:'sm-btn',href:`./?cloud=1&restaurant=${me.id}`},'Abrir el Studio completo'):null,h('p',{class:'sm-note'},'El Studio completo también abre en el móvil, pero está pensado para una pantalla grande.')];
const nameOf=c=>c.k.startsWith('vino')?D.line(D.wines(P()).find(w=>w?.id===c.id)?.name)||c.v?.wine?.name||'una botella':c.k==='ingles'?D.dishText(P(),c.id.split('.')[1],'name')||'':c.id&&c.k.startsWith('plato')?D.dishText(P(),c.id,'name')||c.v?.dish?.name||'un plato':'';
const show=(c,v)=>v===true?'Sí':v===false?'No':v==null||v===''?'Vacío':typeof v==='string'?v:c.k==='horario'?D.scheduleText(v)||'Sin horas':c.k==='hero'?(v.hero||'La portada de siempre'):c.k==='orden'?'Otro orden de platos':c.k==='plato'?'Borrar el plato':c.k==='vino'?(v.wine?.name||'La botella'):c.k==='ingles'?(v.en||'Sin inglés'):typeof v==='number'?`${v} cl`:'Otra foto';
const what=c=>D.describe({...c,was:'',name:nameOf(c)}).split(': ')[0];
const AVISOS=()=>{const s=queue.state();return [h('h2',{},'Revisa esto'),!s.clash.length&&!s.rejected.length?[h('p',{},'No queda nada por revisar.'),btn('Volver',()=>go('hoy'),'go')]:null,
  s.clash.map(c=>h('section',{class:'sm-card','data-w':'2'},h('h3',{},what(c)),h('p',{},c.gone?'Otra persona ha borrado este plato mientras lo cambiabas.':'Otra persona lo ha cambiado a la vez que tú. ¿Con qué te quedas?'),c.gone?btn('Entendido',()=>queue.resolve(c,false)):[btn('Lo mío: '+show(c,c.v),()=>queue.resolve(c,true),'go'),btn('Lo suyo: '+show(c,c.theirs),()=>queue.resolve(c,false))])),
  s.rejected.length?h('section',{class:'sm-card','data-w':'2'},h('h3',{},'No se ha guardado'),h('ul',{},s.rejected.map(c=>h('li',{},`${what(c)}: «${show(c,c.v)}». ${why(c.reason)}`))),btn('Entendido',()=>{queue.dismiss();draw(false)})):null]};

/* C44 · la marca y el aviso de traducción, igual: solo si el servidor los tiene encendidos */
let marca=null,ingles=null;
const openMarca=async()=>{try{marca=(await import('./studio-movil-marca.mjs')).brandViews({h,edit,draw,P,toast,logoUrl:()=>photos.pending('foto','logo')||src(P().media?.logo?.cloudPath,P().media?.logo?.url)})}catch(e){console.warn('[studio-movil] marca',e)}};
const openIdiomas=async()=>{try{ingles=await(await import('./studio-movil-idiomas.mjs')).idiomasViews({D,h,btn,small,row,rows,back,go,draw,P,attempt:c=>queue.edit(c),why,toast,load})}catch(e){console.warn('[studio-movil] idiomas',e)}};
const INGLES=x=>ingles?ingles.INGLES(x):[back('web','Tu web'),h('h2',{},'Textos en inglés'),h('p',{},WHY.idiomas)];
/* Tu bodega desde el móvil: se descarga solo si el servidor la tiene encendida */
let cellar=null;const openCellar=async()=>{try{cellar=(await import('./studio-movil-bodega.mjs')).cellarViews({D,h,btn,text,sw,row,rows,small,back,go,draw,edit,why,can,api,P,off,plain,leaving:()=>leaving,attempt:c=>queue.edit(c)})}catch(e){console.warn('[studio-movil] bodega',e)}};
const cave=k=>x=>cellar?cellar[k](x):[back('carta','Carta'),h('h2',{},'Tu bodega'),h('p',{},'La bodega desde el móvil no está disponible en este entorno.')];
const ROUTES={hoy:{tab:'hoy',need:'draft',view:HOY,live:1},pizarra:{tab:'hoy',need:'draft',view:PIZARRA},carta:{tab:'carta',need:'draft',view:CARTA,live:1},nuevo:{tab:'carta',need:'draft',view:NUEVO},plato:{tab:'carta',need:'draft',view:PLATO,live:1},bodega:{tab:'carta',need:'draft',view:cave('BODEGA'),live:1},escanear:{tab:'carta',need:'draft',view:cave('ESCANEAR')},botella:{tab:'carta',need:'draft',view:cave('BOTELLA')},traer:{tab:'carta',need:'draft',view:cave('TRAER')},vino:{tab:'carta',need:'draft',view:cave('VINO'),live:1},
  web:{tab:'web',need:'draft',view:WEB,live:1},portada:{tab:'web',need:'draft',view:PORTADA,live:1},hero:{tab:'web',need:'draft',view:HERO},fotos:{tab:'web',need:'draft',view:FOTOS,live:1},horario:{tab:'web',need:'draft',view:HORARIO},viva:{tab:'web',need:'draft',view:VIVA,live:1},momentos:{tab:'web',need:'draft',view:MOMENTOS},marca:{tab:'web',need:'settings',view:MARCA,live:1},ingles:{tab:'web',need:'draft',view:INGLES,live:1},
  servicio:{tab:'servicio',need:'orders',view:SERVICIO},pedidos:{tab:'servicio',need:'orders',view:simple('Pedidos y cocina','pedidos')},llegada:{tab:'servicio',need:'inbox',view:async()=>[back('servicio','Servicio'),await PANEL.llegada()]},terraza:{tab:'servicio',need:'inbox',view:async()=>[back('servicio','Servicio'),await PANEL.terraza()]},prevision:{tab:'servicio',need:'orders',view:async()=>[back('servicio','Servicio'),await PANEL.prevision()]},higiene:{tab:'servicio',need:'orders',view:async()=>[back('servicio','Servicio'),apunta()?await PANEL.higiene():h('p',{class:'sm-card'},'Tu papel no puede apuntar aquí.')]},compras:{tab:'servicio',need:'orders',view:async()=>[back('servicio','Servicio'),apunta()?await PANEL.compras():h('p',{class:'sm-card'},'Tu papel no puede apuntar aquí.')]},guia:{get tab(){return can('orders')?'servicio':'carta'},view:async()=>[can('orders')?back('servicio','Servicio'):back('carta','Carta'),await PANEL.guia()]},extras:{tab:'servicio',need:'orders',view:async()=>[back('servicio','Servicio'),await PANEL.extras()]},cierre:{tab:'servicio',need:'settings',view:async()=>[back('servicio','Servicio'),await PANEL.cierre()]},reservas:{tab:'servicio',need:'own',view:simple('Reservas','reservas')},mesas:{tab:'servicio',need:'own',view:simple('Mesas','mesas')},qr:{tab:'servicio',need:'own',view:simple('QR de mesa','qr')},mensajes:{tab:'servicio',need:'inbox',view:simple('Mensajes y opiniones','mensajes')},
  resenas:{tab:'servicio',need:'settings',view:simple('Reseñas de Google','resenas')},clientes:{tab:'servicio',need:'customers',view:simple('Club y clientes','clientes')},resumen:{tab:'servicio',need:'orders',view:simple('Resumen del día','resumen')},
  ajustes:{tab:'ajustes',view:AJUSTES,live:1},cambios:{tab:'ajustes',need:'draft',view:CAMBIOS},equipo:{tab:'ajustes',need:'team',view:EQUIPO},sesion:{tab:'ajustes',view:SESION},ordenador:{tab:'ajustes',view:ORDENADOR},avisos:{tab:'hoy',need:'draft',view:AVISOS,live:1}};
const TABS=[['hoy','Hoy','draft'],['carta','Carta','draft'],['web','Tu web','draft'],['servicio','Servicio','orders'],['ajustes','Ajustes']];
const home=()=>can('draft')?'hoy':'pedidos';
const route=()=>{const r=location.hash.slice(1).split('/')[0];return Object.hasOwn(ROUTES,r)&&(!ROUTES[r].need||can(ROUTES[r].need))?r:me?home():''};
let leaving=[],drawing=0,shown='';
function go(to,replace){if('#'+to===location.hash)return draw(true);replace?location.replace('#'+to):location.hash=to}
async function draw(fresh=true){
  if(!me)return;const id=route(),r=ROUTES[id],n=++drawing,y=scrollY;leaving=[];
  nav.replaceChildren(...TABS.filter(t=>!t[2]||can(t[2])).map(([k,t])=>h('button',{type:'button','aria-current':r.tab===k?'page':null,onclick:()=>go(k)},t)));nav.hidden=false;
  let v;try{v=r.view(decodeURIComponent(location.hash.split('/')[1]||''));if(v instanceof Promise){if(fresh)main.replaceChildren(h('p',{class:'sm-lead'},'Cargando…'));v=await v}}catch(e){console.warn('[studio-movil]',e);v=[h('h2',{},'No se ha podido abrir'),h('p',{},'Comprueba la conexión.'),btn('Volver a intentarlo',()=>draw(true),'go')]}
  if(n!==drawing)return;main.replaceChildren(...[v].flat(9).filter(x=>x!=null&&x!==false&&x!==''));shown=location.hash;root.dataset.pantalla=id;scrollTo(0,fresh?0:y);if(fresh&&document.activeElement===document.body)main.focus({preventScroll:true});
}
addEventListener('hashchange',()=>{if(!me)return;if(leaving.confirm&&!leaving.confirm()){history.replaceState(null,'',shown||'#'+home());return}for(const f of leaving)f();draw(true)});

/* ───────── arranque ───────── */
let places=0;
async function refresh(){
  try{const r=await api('movil-abrir');if(!r.ok||!me)return;me.role=r.role;me.published=r.published;expires=r.expires;openedAt=Date.now();if(r.project&&queue){Object.assign(urls,r.media||{});queue.setRole(r.role);if(!queue.busy()&&!queue.state().waiting)queue.setBase(r.project,r.version)}repaint()}catch{}
}
async function enter(id){
  $('aviso')?.remove();main.replaceChildren(h('p',{class:'sm-lead',role:'status'},'Abriendo tu local…'));
  const r=await guarded(()=>api('movil-abrir',{},id));
  if(!r?.ok){main.replaceChildren(h('h2',{},r?.reason==='role'?'Tu cuenta no tiene acceso a este local':'No se ha podido abrir'),h('p',{},r?.reason==='role'?'Pide al dueño que te dé acceso con tu correo.':r?.reason==='restaurant'?'Este local ya no existe.':'Comprueba la conexión.'),btn('Volver a intentarlo',()=>enter(id),'go'),btn('Entrar con otra cuenta',()=>leave('local')));return}
  const lock=`studio-movil:${session.user.id}:${id}`;
  if(navigator.locks&&r.project){const free=await new Promise(ok=>navigator.locks.request(lock,{ifAvailable:true},l=>{ok(!!l);return l?new Promise(()=>{}):null}));if(!free){main.replaceChildren(h('h2',{},'Ya está abierto en otra pestaña'),h('p',{},'Ciérrala y vuelve aquí, para que no se pisen los cambios.'),btn('Ya la he cerrado',()=>enter(id),'go'));return}}
  me={id,name:r.name,role:r.role,published:r.published,agotar:!!r.agotar};expires=r.expires;openedAt=Date.now();urls=r.media||{};$('local').textContent=r.name;$('rol').textContent=D.ROLE[r.role];document.title=r.name+' · Studio en tu móvil';
  if(r.project){
    queue=createQueue({D,key:lock,project:id,role:r.role,onChange:s=>onQueue(s),send:({op,changes})=>api('movil-guardar',{op,changes})});
    photos=createPhotos({key:lock,edit:c=>queue.edit(c),onChange:()=>{status();repaint()},sign:x=>api('movil-foto',x)});
    queue.setBase(r.project,r.version);status();photos.load();await Promise.all([r.cellar&&openCellar(),r.marca&&openMarca(),r.idiomas&&openIdiomas()]);
  }
  root.dataset.studioMovil='lista';draw(true);
}
async function choose(){
  main.replaceChildren(h('p',{class:'sm-lead',role:'status'},'Buscando tus locales…'));
  const r=await guarded(()=>api('movil-locales',{},null));if(!r?.ok){main.replaceChildren(h('h2',{},'No se han podido leer tus locales'),btn('Volver a intentarlo',choose,'go'));return}
  places=r.places.length;const one=UUID.test(wanted)?wanted:places===1?r.places[0].id:'';if(one)return enter(one);
  /* F54 · con dos locales o más, cómo está cada uno, encima de la lista. Si falla o no está, la lista de siempre sigue igual */
  let calle='';if(places>1)await import('./studio-locales.mjs').then(m=>m.junto((sitio,donde)=>{if(donde==='antes')calle=sitio;else if(root.dataset.studioMovil==='elige')main.append(sitio)},{token,ids:r.places.map(p=>p.id),abrir:id=>()=>enter(id)})).catch(()=>{});
  main.replaceChildren(calle,h('h2',{},places?'¿Qué local quieres abrir?':'Tu cuenta no tiene ningún local'),places?rows(r.places.map(p=>row(p.name,null,()=>enter(p.id),'›'))):h('p',{},'Pide al dueño que te dé acceso con tu correo, o crea el tuyo desde el ordenador.'),places?'':btn('Entrar con otra cuenta',()=>leave('local')));root.dataset.studioMovil='elige';
}
function login(){
  const e=h('input',{type:'email',name:'email',autocomplete:'username',inputmode:'email',required:true}),p=h('input',{type:'password',name:'password',autocomplete:'current-password',required:true}),b=h('button',{type:'submit',class:'sm-btn go'},'Entrar'),bad=h('p',{class:'sm-bad',role:'alert',hidden:true});
  main.replaceChildren(h('h2',{},'Entra en tu Studio'),h('p',{class:'sm-lead'},'Para el equipo del restaurante, con la misma cuenta que en el ordenador.'),h('form',{onsubmit:async x=>{x.preventDefault();b.disabled=true;b.textContent='Entrando…';bad.hidden=true;
    try{keep(await auth('password',{email:e.value.trim(),password:p.value}));p.value='';seen();await choose()}catch(z){bad.textContent=z.many?'Demasiados intentos. Espera un minuto.':z.denied?'El correo o la contraseña no coinciden.':'No se ha podido entrar. Comprueba la conexión.';bad.hidden=false}finally{b.disabled=false;b.textContent='Entrar'}}},h('label',{class:'sm-f'},'Correo',e),h('label',{class:'sm-f'},'Contraseña',p),bad,b));
  root.dataset.studioMovil='entrar';
}
addEventListener('online',()=>{queue?.retry();photos?.run()});addEventListener('offline',()=>{if(queue?.state().waiting)status()});
let touched=0;for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{if(Date.now()-touched>5000&&!idle()){touched=Date.now();seen()}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const f of leaving)f();return}guard();if(me&&!asking&&Date.now()-openedAt>60000)refresh()});setInterval(guard,30000);
addEventListener('pageshow',e=>{if(e.persisted)guard()});
addEventListener('beforeunload',e=>{if(!silent&&((queue?.state().waiting||0)+(photos?.jobs().length||0)))e.preventDefault()});
(async()=>{
  const on=await post('/api/quotes',{restaurantId:LINK,action:'movil-status'}).then(d=>d.ok===true&&d.enabled===true).catch(()=>false);
  if(!on){$('aviso').textContent='Ensayo interno: no disponible en este entorno.';root.dataset.studioMovil='dormida';return}
  try{const r=await fetch('/api/restaurant-preview-config',{cache:'no-store'});if(!r.ok)throw 0;endpoint=await r.json()}catch{$('aviso').textContent='No se ha podido conectar. Recarga la página.';return}
  try{session=JSON.parse(sessionStorage.getItem(KEY)||'null');mail=session?.user?.email||''}catch{}
  if(session&&idle())keep(null);if(!session)return login();
  try{await token()}catch{return login()}seen();choose();
})();
