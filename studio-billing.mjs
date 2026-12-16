/* Studio · Plan del restaurante (Stripe Billing, modo de prueba). Solo con ?cloud=1 y sesión.
   Lo monta restaurant-cloud-preview.js dentro del panel «Proyecto». Lee el estado del plan de
   SU restaurante en Supabase (RLS: solo el dueño) y llama al servidor con su token.
   Al volver de Checkout pide al servidor que confirme el alta leyendo Stripe (/api/billing/sync);
   el webhook mantiene el estado al día después (renovaciones, cambios, cancelaciones). */
const PLANS={
  basico:{name:'Básico',price:49,tag:'Web y carta digital, QR por carta y plato'},
  pro:{name:'Pro',price:99,tag:'Básico + pedidos, reservas, campañas y reseñas'},
  premium:{name:'Premium',price:199,tag:'Pro + varios locales, automatizaciones y panel del propietario'}
};
const STATUS={
  trialing:['Prueba gratuita','trial'],active:['Activo','ok'],past_due:['Pago pendiente','warn'],
  unpaid:['Impagado','bad'],canceled:['Cancelado','bad'],incomplete:['Pendiente','warn'],
  incomplete_expired:['Caducado','bad'],paused:['Pausado','warn']
};
const TRIAL_DAYS=14;
const eur=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const date=s=>new Date(s*1000).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}

export function mount(panel,{request,token,projectId}){
  if(!panel||panel.querySelector('[data-billing]'))return;
  const box=h('section',{class:'rs-bill','data-billing':'1','aria-labelledby':'rs-bill-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  const params=new URLSearchParams(location.search);
  const back=params.get('facturacion');
  let chosen='pro',busy=false,lastRow=null;

  /* --- llamadas --- */
  async function call(path,body){
    const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify(body)});
    const data=await r.json().catch(()=>({}));
    if(!r.ok&&r.status!==202){const e=new Error(data.error||('HTTP '+r.status));e.status=r.status;throw e}
    return data;
  }
  const errorText=e=>e.status===503?'La facturación no está disponible en este entorno.':e.status===401?'Tu sesión ha caducado. Vuelve a iniciar sesión.':'No se pudo conectar con Stripe. Inténtalo de nuevo en un momento.';
  const keyFor=plan=>{const k=`billing-request:${projectId}:${plan}`;let v=sessionStorage.getItem(k);if(!v){v=crypto.randomUUID();sessionStorage.setItem(k,v)}return [k,v]};
  const read=async()=>(await request('/rest/v1/billing_restaurants?select=plan,status,access,trial_end,cancel_at_period_end,customer_id&restaurant_id=eq.'+encodeURIComponent(projectId)))[0]||null;

  /* --- vistas --- */
  const head=(badge)=>h('header',{class:'rs-bill__head'},
    h('h4',{id:'rs-bill-title'},'Plan del restaurante'),
    badge?h('span',{class:'rs-bill__badge rs-bill__badge--'+badge[1]},badge[0]):null);
  const testNote=()=>h('p',{class:'rs-bill__note'},'Modo de prueba de Stripe: no se cobra dinero real. Tarjeta de prueba 4242 4242 4242 4242.');

  function viewChoose(){
    const grid=h('div',{class:'rs-bill__plans',role:'radiogroup','aria-label':'Elige un plan'});
    for(const [id,p] of Object.entries(PLANS)){
      const b=h('button',{type:'button',role:'radio','aria-checked':String(id===chosen),class:'rs-bill__plan',onclick:()=>{chosen=id;render(lastRow)}},
        h('strong',{},p.name),h('span',{class:'rs-bill__price'},eur(p.price),h('small',{},' /mes + IVA')),h('span',{class:'rs-bill__tag'},p.tag));
      grid.append(b);
    }
    const p=PLANS[chosen];
    const cta=h('button',{type:'button',class:'rs-bill__cta',onclick:startCheckout},`Empezar ${TRIAL_DAYS} días gratis · ${p.name}`);
    return [head(['Sin plan','none']),
      h('p',{class:'rs-bill__lead'},`Hoy pagas 0 €. Durante ${TRIAL_DAYS} días tienes todo el plan ${p.name} sin cargo; después, ${eur(p.price)} + IVA al mes. Puedes cancelar antes sin coste.`),
      grid,cta,
      h('ul',{class:'rs-bill__trust','aria-label':'Garantías'},
        h('li',{},'Pago seguro con Stripe'),h('li',{},'Sin permanencia: cancela con un clic'),h('li',{},'Factura con IVA a nombre de tu empresa')),
      live,testNote()];
  }

  function viewActivating(slow){
    return [head(['Activando','trial']),
      h('div',{class:'rs-bill__activating'},h('span',{class:'rs-bill__spinner','aria-hidden':'true'}),
        h('div',{},h('strong',{},'Stripe ha recibido tu alta'),
          h('p',{},slow?'La confirmación está tardando más de lo normal. Tu prueba gratuita ya está reservada en Stripe; no vuelvas a contratar.':'Estamos activando tu plan. Tarda unos segundos.'))),
      slow?h('button',{type:'button',class:'rs-bill__ghost',onclick:()=>confirmReturn(true)},'Comprobar ahora'):null,live];
  }

  function viewPlan(b){
    const p=PLANS[b.plan]||{name:b.plan||'—',price:0,tag:''};
    const [label,tone]=STATUS[b.status]||[b.status,'warn'];
    const out=[head([label,tone]),
      h('div',{class:'rs-bill__current'},h('span',{class:'rs-bill__kicker'},'Tu plan'),h('strong',{class:'rs-bill__name'},'Plan '+p.name),
        p.price?h('span',{class:'rs-bill__price'},eur(p.price),h('small',{},' /mes + IVA')):null)];
    if(b.status==='trialing'&&b.trial_end){
      const left=Math.max(0,Math.ceil((b.trial_end*1000-Date.now())/864e5));
      const rest=Math.min(100,Math.max(0,Math.round(left/TRIAL_DAYS*100)));
      out.push(h('div',{class:'rs-bill__trial'},
        h('p',{class:'rs-bill__trial-days'},h('strong',{},left===1?'Queda 1 día':`Quedan ${left} días`),' de prueba gratuita'),
        h('div',{class:'rs-bill__bar',role:'progressbar','aria-valuemin':'0','aria-valuemax':String(TRIAL_DAYS),'aria-valuenow':String(left),'aria-label':'Días de prueba que quedan'},h('span',{style:`width:${rest}%`})),
        h('p',{},b.cancel_at_period_end?`La suscripción terminará el ${date(b.trial_end)} y no se te cobrará nada.`
          :`El ${date(b.trial_end)} empezará el cobro de ${eur(p.price)} + IVA al mes. Hasta entonces, 0 €.`)));
    }else if(b.status==='past_due'||b.status==='unpaid'){
      out.push(h('p',{class:'rs-bill__alert'},'No hemos podido cobrar la última cuota. Actualiza la tarjeta para no perder el acceso.'));
    }else if(b.cancel_at_period_end){
      out.push(h('p',{class:'rs-bill__alert'},'Has cancelado la suscripción: seguirá activa hasta el final del periodo pagado.'));
    }else if(b.status==='canceled'){
      out.push(h('p',{class:'rs-bill__alert'},'Esta suscripción está cancelada.'));
    }
    if(b.customer_id)out.push(h('button',{type:'button',class:'rs-bill__ghost',onclick:openPortal},
      b.status==='past_due'||b.status==='unpaid'?'Actualizar tarjeta':'Gestionar suscripción, facturas y tarjeta'));
    out.push(live,testNote());
    if(b.status==='canceled'||b.access==='disabled'){out.splice(1,0,h('p',{class:'rs-bill__lead'},'Puedes contratar un plan nuevo cuando quieras.'));return [...out.slice(0,-2),...viewChoose().slice(1)]}
    return out;
  }

  function render(b,mode){
    lastRow=b;
    box.replaceChildren(...(mode==='activating'||mode==='slow'?viewActivating(mode==='slow'):b?viewPlan(b):viewChoose()).filter(Boolean));
    box.setAttribute('aria-busy',String(mode==='activating'));
  }

  /* --- acciones --- */
  async function startCheckout(ev){
    if(busy)return;busy=true;ev.currentTarget.disabled=true;ev.currentTarget.textContent='Abriendo Stripe…';
    const [k,requestKey]=keyFor(chosen);
    try{const d=await call('/api/billing/checkout',{restaurantId:projectId,plan:chosen,requestKey});sessionStorage.removeItem(k);location.assign(d.url)}
    catch(e){busy=false;render(lastRow);live.textContent=errorText(e)}
  }
  async function openPortal(ev){
    if(busy)return;busy=true;ev.currentTarget.disabled=true;ev.currentTarget.textContent='Abriendo el portal de Stripe…';
    try{location.assign((await call('/api/billing/portal',{restaurantId:projectId})).url)}
    catch(e){busy=false;render(lastRow);live.textContent=errorText(e)}
  }
  /* vuelta de Checkout: confirmar en el servidor (lee Stripe) y luego leer Supabase */
  async function confirmReturn(manual){
    render(lastRow,'activating');
    for(let i=0;i<8;i++){
      try{await call('/api/billing/sync',{restaurantId:projectId})}catch{/* el webhook puede llegar igualmente */}
      const b=await read().catch(()=>null);
      if(b&&b.access!=='pending'){clearReturn();render(b);live.textContent=b.status==='trialing'?'¡Listo! Tu prueba gratuita está activa.':'Plan actualizado.';return}
      await new Promise(r=>setTimeout(r,i<3?1500:4000));
    }
    render(lastRow,'slow');if(manual)live.textContent='Seguimos esperando a Stripe.';
  }
  function clearReturn(){params.delete('facturacion');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)}

  read().then(b=>{
    if(back==='vuelta'&&!(b&&b.access==='enabled'))return confirmReturn(false);
    if(back)clearReturn();
    render(b);
    if(back==='cancelada')live.textContent='Has salido de Stripe sin contratar. No se ha cobrado nada.';
  }).catch(()=>{render(null);live.textContent='No se pudo consultar el plan.'});
}
