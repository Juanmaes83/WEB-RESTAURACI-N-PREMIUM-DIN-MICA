/* Studio · Mis restaurantes (modo nube). Lista con plan y fechas para distinguir restaurantes con el
   mismo nombre, y selector fijo en la cabecera del Studio para cambiar de restaurante desde cualquier panel.
   Solo lee: restaurant_projects (RLS: los del usuario) y billing_restaurants (RLS: solo el dueño). */
const PLAN={basico:'Básico',pro:'Pro',premium:'Premium'};
const valid=s=>s&&!Number.isNaN(new Date(s).getTime());
const day=s=>new Date(s).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
function ago(s){
  const m=Math.round((Date.now()-new Date(s))/6e4);
  if(m<2)return 'ahora mismo';if(m<60)return `hace ${m} min`;
  const h=Math.round(m/60);if(h<24)return `hace ${h} h`;
  const d=Math.round(h/24);return d===1?'ayer':`hace ${d} días`;
}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}

export function planLabel(b){
  if(!b||b.access==='disabled')return ['Sin plan','none'];
  const name=PLAN[b.plan]||b.plan;
  if(b.status==='trialing')return [`${name} · prueba`,'trial'];
  if(b.status==='past_due'||b.status==='unpaid')return [`${name} · pago pendiente`,'warn'];
  return [name,'ok'];
}

export async function loadRestaurants(request,table,equipo){
  const [projects,billing]=await Promise.all([
    request(table('restaurant_projects','select=id,name,created_at,updated_at&order=updated_at.desc')),
    request(table('billing_restaurants','select=restaurant_id,plan,status,access')).catch(()=>[])  /* sin facturación: sin etiqueta */
  ]);
  /* C45 · quien no tiene ningún local propio puede trabajar en uno */
  if(equipo&&!projects.length)projects.push(...await (await import('./studio-papel.mjs')).locales(request));
  const byId=new Map(billing.map(b=>[b.restaurant_id,b]));
  const seen=new Map();for(const p of projects)seen.set(p.name,(seen.get(p.name)||0)+1);
  return projects.map(p=>({...p,billing:byId.get(p.id)||null,duplicateName:seen.get(p.name)>1}));
}

/* una fila: nombre, etiqueta de plan y fechas (creación solo si el nombre se repite) */
export function restaurantRow(r,{href,current}){
  const a=el('a','rs-proj');a.href=href;
  if(current){a.setAttribute('aria-current','true')}
  const top=el('span','rs-proj__top');
  top.append(el('strong','rs-proj__name',r.name));
  const [label,tone]=planLabel(r.billing);top.append(el('span',`rs-proj__plan rs-proj__plan--${tone}`,label));
  const bits=[];
  if(r.duplicateName&&valid(r.created_at))bits.push(`Creado el ${day(r.created_at)}`);   /* distingue nombres repetidos */
  if(valid(r.updated_at))bits.push(`Editado ${ago(r.updated_at)}`);
  if(current)bits.push('abierto ahora');
  const meta=el('span','rs-proj__meta',bits.join(' · ')||'\u00a0');
  a.append(top,meta);
  return a;
}

/* selector en la cabecera del Studio: <details> nativo (teclado y lector de pantalla sin JS extra) */
export function mountSwitcher(titleline,{request,table,nav,currentId,onAll,equipo,beforeLeave=async()=>true}){
  if(!titleline||titleline.querySelector('.rs-switch'))return;
  const box=el('details','rs-switch');
  const summary=el('summary','rs-switch__btn','Cambiar de restaurante');
  const list=el('div','rs-switch__list');list.setAttribute('role','list');
  box.append(summary,list);titleline.append(box);
  let loaded=false;
  box.addEventListener('toggle',async()=>{
    if(!box.open||loaded)return;loaded=true;
    list.replaceChildren(el('p','rs-switch__msg','Cargando…'));
    try{
      const rows=await loadRestaurants(request,table,equipo);
      list.replaceChildren(...rows.map(r=>restaurantRow(r,{href:nav({restaurant:r.id}),current:r.id===currentId})));
      const all=el('button','rs-switch__all','Crear o gestionar restaurantes');all.type='button';all.onclick=onAll;list.append(all);
    }catch{loaded=false;list.replaceChildren(el('p','rs-switch__msg','No se pudo cargar la lista.'))}
  });
  /* guardar antes de salir, como «Mis restaurantes» */
  list.addEventListener('click',async e=>{
    const a=e.target.closest('a.rs-proj');if(!a)return;
    e.preventDefault();if(a.getAttribute('aria-current')==='true'){box.open=false;return}
    if(await beforeLeave())location.assign(a.href);
  });
  /* Escape cierra solo la lista, no el Studio (mismo patrón que class51-studio-nav-groups) */
  addEventListener('keydown',e=>{if(e.key==='Escape'&&box.open){e.preventDefault();e.stopImmediatePropagation();box.open=false;summary.focus()}},true);   /* window, captura: antes que el Escape del Studio (class4-store) */
  document.addEventListener('click',e=>{if(box.open&&!box.contains(e.target))box.open=false});
}
