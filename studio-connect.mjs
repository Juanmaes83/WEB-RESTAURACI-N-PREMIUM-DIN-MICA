/* Studio · Cobros del restaurante (Stripe Connect, modo de prueba). Solo con ?cloud=1 y sesión del dueño.
   Lee si su cuenta ya puede cobrar (RLS: solo el dueño ve su fila, sin el id de la cuenta) y abre el
   formulario de alta de Stripe. Al volver (?cobros=vuelta) pide al servidor que lo compruebe en Stripe. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}

export function mount(panel,{request,token,projectId,retryMs=4000}){
  if(!panel||panel.querySelector('[data-connect]'))return;
  const box=h('section',{class:'rs-bill rs-connect','data-connect':'1','aria-labelledby':'rs-connect-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  const params=new URLSearchParams(location.search),back=params.get('cobros');
  let busy=false;

  const read=async()=>(await request('/rest/v1/connect_accounts?select=charges_enabled,updated_at&restaurant_id=eq.'+encodeURIComponent(projectId)))[0]||null;
  async function call(action){
    const r=await fetch('/api/connect',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,action})});
    const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.reason||r.status);e.status=r.status;throw e}return d;
  }
  const say=e=>{live.textContent=e.status===503?'Los cobros no están disponibles en este entorno.':e.status===401?'Tu sesión ha caducado. Vuelve a iniciar sesión.':'No se pudo conectar con Stripe. Inténtalo de nuevo.'};
  const head=badge=>h('header',{class:'rs-bill__head'},h('h4',{id:'rs-connect-title'},'Cobros de pedidos'),
    h('span',{class:'rs-bill__badge rs-bill__badge--'+badge[1]},badge[0]));

  async function onboard(ev){
    if(busy)return;busy=true;ev.currentTarget.disabled=true;ev.currentTarget.textContent='Abriendo Stripe…';
    try{const d=await call('onboard');if(d.url)location.assign(d.url);else{busy=false;render(await read())}}
    catch(e){busy=false;render(null,true);say(e)}
  }
  function render(row,keep){
    const ready=row?.charges_enabled===true;
    const out=ready?[head(['Activos','ok']),
        h('p',{class:'rs-bill__lead'},'Tu restaurante ya cobra los pedidos en su propia cuenta de Stripe. El dinero llega directamente a ti; Stripe descuenta su comisión.'),
        h('a',{class:'rs-bill__ghost rs-connect__link',href:'https://dashboard.stripe.com/',target:'_blank',rel:'noopener'},'Abrir mi panel de Stripe')]
      :[head(row?['Alta pendiente','warn']:['Sin conectar','none']),
        h('p',{class:'rs-bill__lead'},row?'Stripe aún necesita algunos datos para activar los cobros. Continúa donde lo dejaste.'
          :'Conecta una cuenta de Stripe para cobrar los pedidos online. El dinero va directamente a tu cuenta; Stripe gestiona el fraude y las disputas.'),
        h('button',{type:'button',class:'rs-bill__cta',onclick:onboard},row?'Continuar el alta en Stripe':'Conectar con Stripe'),
        h('ul',{class:'rs-bill__trust','aria-label':'Garantías'},h('li',{},'Alta segura en Stripe'),h('li',{},'Cobros directos a tu cuenta'),h('li',{},'Sin permanencia'))];
    box.replaceChildren(...out,live,h('p',{class:'rs-bill__note'},'Modo de prueba de Stripe: no se mueve dinero real.'));
    if(!keep)live.textContent='';
  }
  (async()=>{
    if(back){params.delete('cobros');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)}
    if(back==='renovar'){try{const d=await call('onboard');if(d.url)return location.assign(d.url)}catch(e){say(e)}}
    if(back==='vuelta'){live.textContent='Comprobando tu alta en Stripe…';try{await call('status')}catch(e){say(e)}}
    let row=await read().catch(()=>null);
    render(row,!!back);
    /* Stripe activa los cobros unos segundos DESPUÉS de terminar el alta (21/12: 11 s), y no hay aviso que lo traiga.
       Si la cuenta sigue pendiente, se vuelve a preguntar a Stripe: al volver del alta, hasta 3 veces con pausa;
       al abrir el bloque en cualquier otro momento, una vez. */
    const tries=back==='vuelta'?3:1;
    for(let i=0;i<tries&&row&&row.charges_enabled!==true&&!live.textContent.startsWith('No');i++){
      if(back==='vuelta'){live.textContent='Comprobando tu alta en Stripe…';await new Promise(r=>setTimeout(r,retryMs))}
      try{await call('status')}catch(e){say(e);break}
      row=await read().catch(()=>row);
      render(row,back==='vuelta');
    }
    if(back==='vuelta'&&!live.textContent.startsWith('No'))live.textContent='';
  })();
}
