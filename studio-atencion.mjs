/* Studio · Atención 24/7 (fase 3): «Conectar WhatsApp e Instagram».
   Abre la aplicación de Atención 24/7 con este restaurante: allí se usa (o se crea) su propio espacio,
   enlazado a la carta publicada de esta web, y se conecta el canal. Nada de claves pasa por aquí. */
export const ATENCION_URL='https://restaurant-atencion-247.vercel.app';
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export function connectUrl({projectId,origin,name,base=ATENCION_URL}){
  const u=new URL('/dashboard/conectar',base);
  u.searchParams.set('restaurant',String(projectId));
  u.searchParams.set('web',String(origin));
  u.searchParams.set('name',String(name||'').trim().slice(0,80)||'Mi restaurante');
  return u.href;
}
export function mount(panel,{projectId,origin=location.origin,name=window.RestaurantStudioConfig?.get?.('brand')?.name}={}){
  if(!panel||panel.querySelector('[data-atencion]')||!/^[0-9a-f-]{36}$/i.test(String(projectId||'')))return;
  const href=connectUrl({projectId,origin,name});
  panel.append(h('section',{class:'rs-bill rs-atencion','data-atencion':'1','aria-labelledby':'rs-atencion-title'},
    h('header',{class:'rs-bill__head'},h('h4',{id:'rs-atencion-title'},'Atención 24/7 · WhatsApp e Instagram')),
    h('p',{class:'rs-bill__lead'},'Responde a tus clientes a cualquier hora con los datos reales de tu carta publicada: platos, precios, alérgenos, horario y enlaces para pedir o reservar.'),
    h('a',{class:'rs-bill__cta',href,target:'_blank',rel:'noopener'},'Conectar WhatsApp e Instagram'),
    h('p',{class:'rs-bill__note'},'Se abre en otra pestaña. La primera vez te pedirá entrar en Atención 24/7. Cada restaurante tiene su propio espacio, su bandeja y su botón para apagar el bot.')));
}
