/* Studio · Atención 24/7 (fase 3): «Conectar WhatsApp e Instagram».
   Abre la aplicación de Atención 24/7 con este restaurante: allí se usa (o se crea) su propio espacio,
   enlazado a la carta publicada de esta web, y se conecta el canal. Nada de claves pasa por aquí. */

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
/* Interruptor apagado por defecto: el panel solo aparece si el servidor dice que Atención 24/7 está
   encendida para este local (nunca en Producción). Sin respuesta clara, no se pinta nada. */
export async function enabled({projectId,token,fetchImpl=fetch}){
  try{
    const response=await fetchImpl('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',
      Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,action:'atencion-status'})});
    if(!response.ok)return false;
    return (await response.json())?.enabled===true;
  }catch{return false}
}
export async function mount(panel,{projectId,token,name=window.RestaurantStudioConfig?.get?.('brand')?.name,fetchImpl=fetch}={}){
  if(!panel||panel.querySelector('[data-atencion]')||!/^[0-9a-f-]{36}$/i.test(String(projectId||''))||typeof token!=='function')return;
  if(panel.dataset.atencionChecking)return;
  panel.dataset.atencionChecking='1';
  const on=await enabled({projectId,token,fetchImpl});
  delete panel.dataset.atencionChecking;
  if(!on||panel.querySelector('[data-atencion]'))return;
  const status=h('p',{role:'status'});
  const button=h('button',{class:'rs-bill__cta',type:'button'},'Conectar WhatsApp e Instagram');
  button.onclick=async()=>{
    const tab=window.open('about:blank','_blank');
    if(!tab){status.textContent='Permite abrir una pestaña para conectar.';return}
    tab.opener=null;
    button.disabled=true;
    status.textContent='Comprobando permisos…';
    try{
      const response=await fetch('/api/kitchen',{
        method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},
        body:JSON.stringify({restaurantId:projectId,action:'atencion-link',name})
      });
      if(!response.ok)throw Error();
      const {link,destination}=await response.json();
      if(!destination?.startsWith("https://")||new URL(destination).origin!==destination||!link?.sig||link.restaurant!==projectId)throw Error();
      const url=new URL('/dashboard/conectar',destination);
      url.search=new URLSearchParams(link);
      tab.location.replace(url.href);
      status.textContent='Continúa en Atención 24/7.';
    }catch{
      tab.close();
      status.textContent='No se pudo conectar. Comprueba la sesión de dueño y la configuración.';
    }finally{button.disabled=false}
  };
  panel.append(h('section',{class:'rs-bill rs-atencion','data-atencion':'1','aria-labelledby':'rs-atencion-title'},
    h('header',{class:'rs-bill__head'},h('h4',{id:'rs-atencion-title'},'Atención 24/7 · WhatsApp e Instagram')),
    h('p',{class:'rs-bill__lead'},'Responde a tus clientes a cualquier hora con los datos reales de tu carta publicada: platos, precios, alérgenos, horario y enlaces para pedir o reservar.'),
    button,status,
    h('p',{class:'rs-bill__note'},'Se abre en otra pestaña. La primera vez te pedirá entrar en Atención 24/7. Cada restaurante tiene su propio espacio, su bandeja y su botón para apagar el bot.')));
}
