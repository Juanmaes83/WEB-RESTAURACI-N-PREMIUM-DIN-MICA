/* Studio · Plan del restaurante (Stripe Billing, modo de prueba). Solo con ?cloud=1 y sesión.
   Lo monta restaurant-cloud-preview.js dentro del panel «Proyecto». Lee el estado del plan de
   SU restaurante en Supabase (RLS: solo el dueño) y llama al servidor con su token.
   Volver de Checkout NO da el pago por hecho: se espera a que el webhook de Stripe lo confirme. */
const PLANS=[['basico','Básico · 49 €/mes'],['pro','Pro · 99 €/mes'],['premium','Premium · 199 €/mes']];
const STATUS={trialing:'En prueba gratuita',active:'Activo',past_due:'Pago pendiente',unpaid:'Impagado',canceled:'Cancelado',
  incomplete:'Pendiente de completar',incomplete_expired:'Caducado',paused:'Pausado'};
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};

export function mount(panel,{request,token,projectId}){
  if(!panel||panel.querySelector('[data-billing]'))return;
  const box=el('div','studio-billing');box.dataset.billing='1';
  const h=el('h4','','Plan del restaurante');
  const state=el('p','studio-billing-state','Consultando…');state.setAttribute('role','status');
  const note=el('p','studio-billing-note','Modo de prueba de Stripe: no se cobra dinero real. Tarjeta de prueba 4242 4242 4242 4242.');
  const row=el('div','studio-actions');
  const sel=el('select');sel.setAttribute('aria-label','Plan');PLANS.forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});sel.value='pro';
  const buy=el('button','','Contratar (14 días gratis)');buy.type='button';
  const manage=el('button','','Gestionar suscripción');manage.type='button';manage.hidden=true;
  row.append(sel,buy,manage);box.append(h,state,row,note);panel.append(box);

  const params=new URLSearchParams(location.search);
  const back=params.get('facturacion');
  async function load(){
    const [b]=await request('/rest/v1/billing_restaurants?select=plan,status,access,trial_end,cancel_at_period_end,customer_id&restaurant_id=eq.'+encodeURIComponent(projectId));
    if(!b){state.textContent=back==='vuelta'?'Esperando la confirmación de Stripe…':'Sin plan contratado.';buy.hidden=false;sel.hidden=false;manage.hidden=true;return null}
    const until=b.trial_end?` hasta el ${new Date(b.trial_end*1000).toLocaleDateString('es-ES')}`:'';
    state.textContent=`Plan ${b.plan||'—'} · ${STATUS[b.status]||b.status}${b.status==='trialing'?until:''}${b.cancel_at_period_end?' · se cancelará al final del periodo':''}`;
    const on=b.access==='enabled'||b.access==='grace';
    buy.hidden=on;sel.hidden=on;manage.hidden=!b.customer_id;
    return b;
  }
  /* una clave por intento: si el usuario pulsa dos veces o se corta la red, se reutiliza */
  const keyFor=plan=>{const k=`billing-request:${projectId}:${plan}`;let v=sessionStorage.getItem(k);if(!v){v=crypto.randomUUID();sessionStorage.setItem(k,v)}return [k,v]};
  async function call(path,body){
    const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify(body)});
    const data=await r.json().catch(()=>({}));
    if(!r.ok||!data.url){const e=new Error(data.error||('HTTP '+r.status));e.status=r.status;throw e}
    return data.url;
  }
  const say=e=>{state.textContent=e.status===503?'La facturación no está disponible en este entorno.':e.status===401?'Vuelve a iniciar sesión.':'No se pudo abrir Stripe. Inténtalo de nuevo.'};
  buy.onclick=async()=>{
    buy.disabled=true;
    const [k,requestKey]=keyFor(sel.value);
    try{const url=await call('/api/billing/checkout',{restaurantId:projectId,plan:sel.value,requestKey});sessionStorage.removeItem(k);location.assign(url)}
    catch(e){say(e);buy.disabled=false}
  };
  manage.onclick=async()=>{manage.disabled=true;try{location.assign(await call('/api/billing/portal',{restaurantId:projectId}))}catch(e){say(e);manage.disabled=false}};

  /* tras volver de Checkout: consultar unas veces mientras llega el webhook */
  load().then(b=>{
    if(back!=='vuelta'||b?.access==='enabled')return;
    let n=0;const t=setInterval(async()=>{n++;const r=await load().catch(()=>null);
      if(r?.access==='enabled'||n>=10){clearInterval(t);if(!r)state.textContent='Stripe aún no ha confirmado el pago. Recarga en un minuto.'}},3000);
  }).catch(()=>{state.textContent='No se pudo consultar el plan.'});
}
