// Panel opcional de Studio. Solo datos de prueba, sin persistir tokens.
export function mount(panel,{token,projectId}){
 if(!panel||panel.querySelector('[data-domains]'))return;
 const box=document.createElement('section');
 box.dataset.domains='1';
 box.className='rs-bill';
 box.innerHTML=`
 <style>
 [data-domains]{padding:18px;border:1px solid #cad7d1;border-radius:16px;background:#faf9f4;color:#163d34;font:15px/1.5 system-ui;overflow-wrap:anywhere;min-width:0}
 [data-domains] [hidden]{display:none!important}
 [data-domains] h3{margin:6px 0;font:normal 26px/1.2 Georgia;color:inherit}
 [data-domains] :is(button,input){display:block;width:100%;min-height:44px;margin:8px 0;padding:10px;border:1px solid #41655c;border-radius:9px;box-sizing:border-box;font:inherit;background:white;color:inherit}
 [data-domains] button{background:#164a3e;color:white;cursor:pointer}
 [data-domains] button:disabled{opacity:.6}
 [data-domains] article{border-top:1px solid #cad7d1;padding:12px 0}
 [data-domains] small{color:#46645b}
 </style>
 <small>STUDIO · ENSAYO</small><h3>Dominio y alojamiento</h3>
 <p>Titular ficticio. No se cobra ni se registra un dominio real.</p>
 <form><label>Busca tu dominio<input required maxlength="67" placeholder="marea.es" autocapitalize="none"></label>
 <button>Consultar disponibilidad</button></form>
 <p role="status" aria-live="polite"></p><button hidden data-buy>Simular contratación</button>
 <div data-orders></div><button data-refresh>Actualizar solicitudes</button>`;
 panel.append(box);
 const find=s=>box.querySelector(s),input=find('input'),live=find('[role=status]'),buy=find('[data-buy]'),orders=find('[data-orders]');
 let offer,busy=false,stripe=false;
 const reset=()=>{offer=null;buy.hidden=true;live.textContent=''};
 input.oninput=reset;
 async function call(operation,data={}){
   const response=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},
     body:JSON.stringify({restaurantId:projectId,action:'domain-demo',operation,...data})});
   const result=await response.json();
   if(!response.ok)throw Error(result.reason||String(response.status));
   return result;
 }
 const errors={review:'Pago sin confirmar. No repitas la compra. Solicita revisión.',invalid:'Escribe un dominio .es o .com sin www.',premium:'Los dominios premium están excluidos.',taken:'Dominio ocupado. Prueba otro nombre.',disabled:'Ensayo desactivado.',session:'Inicia sesión de nuevo.',owner:'Solo el propietario puede acceder.',closed:'Reserva caducada. Vuelve a buscar el dominio.'};
 async function run(fn){
   if(busy)return;
   busy=true;
   const lock=value=>box.querySelectorAll('input,button').forEach(el=>el.disabled=value);
   lock(true);
   try{await fn()}catch(e){
     reset();orders.replaceChildren();
     live.textContent=errors[e.message]||'No se pudo confirmar el estado. Actualiza las solicitudes antes de continuar.';
   }finally{busy=false;lock(false)}
 }
 async function refresh(){
   const {items,stripeEnabled}=await call('list');stripe=stripeEnabled;
   buy.textContent=stripe?'Ir a Stripe de prueba':'Simular contratación';
   orders.replaceChildren();
   for(const item of items){
     const card=document.createElement('article'),title=document.createElement('strong'),state=document.createElement('div');
     title.textContent=item.host;
     state.textContent=({active:'Simulación completada. Sin publicación real.',pending:'Reserva temporal sin completar.',paid:'Registro pendiente de confirmación.'})[item.state]||'Configuración pendiente.';
     card.append(title,state);
     if(item.state!=='active'){
       const resume=document.createElement('button');
       resume.textContent=item.state==='pending'?(item.stripe?'Consultar pago de prueba':'Continuar simulación'):'Comprobar estado';
       resume.onclick=()=>run(()=>advance(item.id));
       card.append(resume);
     }
     orders.append(card);
   }
 }
 async function advance(id){
   reset();
   const r=await call('advance',{id});
   if(r.state==='checkout'){location.assign(r.url);return}
   live.textContent=r.state==='simulated'?'Proceso de prueba finalizado.':'Solicitud guardada. Puedes volver sin repetir la contratación.';
   await refresh();
 }
 find('form').onsubmit=e=>{
   e.preventDefault();reset();
   run(async()=>{
     const q=await call('quote',{host:input.value});
     const euro=c=>(c/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
     live.textContent=q.host+' disponible en el ensayo. Dominio '+euro(q.annualCents)+'/año · Alojamiento '+euro(q.monthlyCents)+'/mes. Primer año '+euro(q.annualCents+12*q.monthlyCents)+'.';
     if(stripe)live.textContent+=' Hoy 40 € de prueba, IVA del 21 % incluido (Península y Baleares). Después 15 € al mes. Renovación anual aparte.';
     offer={host:q.host,requestId:crypto.randomUUID()};
     buy.hidden=false;
   });
 };
 buy.onclick=()=>run(async()=>{if(offer)await advance((await call('reserve',offer)).id)});
 find('[data-refresh]').onclick=()=>run(async()=>{reset();await refresh()});
 return run(refresh);
}
