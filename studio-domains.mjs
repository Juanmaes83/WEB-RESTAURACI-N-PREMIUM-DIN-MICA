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
 <p role="status" aria-live="polite"></p>
 <fieldset hidden data-holder style="min-width:0;margin:12px 0;padding:12px;border:1px solid #cad7d1;border-radius:10px">
 <legend>Titular de prueba</legend>
 <label>Tipo de titular<select style="width:100%;min-height:44px;font:inherit;color:#163d34;background:white">
 <option value="">Elige un perfil</option><option value="company">Sociedad</option><option value="individual">Autónomo</option></select></label>
 <div data-details></div>
 <label><input type="checkbox" style="display:inline;width:18px;min-height:18px;vertical-align:middle"> Confirmo el titular ficticio</label>
 </fieldset><button hidden data-buy>Simular contratación</button>
 <div data-orders></div><button data-refresh>Actualizar solicitudes</button>`;
 panel.append(box);
 const find=s=>box.querySelector(s),input=find('input'),live=find('[role=status]'),buy=find('[data-buy]'),orders=find('[data-orders]');
 let offer,busy=false,stripe=false;
 const holder=find('[data-holder]'),profile=find('select'),confirmed=find('[type=checkbox]'),details=find('[data-details]');
 const ready=()=>{buy.disabled=busy||!profile.value||!confirmed.checked};
 profile.onchange=()=>{
   confirmed.checked=false;
   details.textContent=({company:'Marea Demo SL · NIF DEMO-SL · company@example.invalid',individual:'Alex Demo · NIF DEMO-AUT · individual@example.invalid'})[profile.value]||'';
   ready();
 };
 confirmed.onchange=ready;
 const reset=()=>{holder.hidden=true;profile.value='';profile.onchange();offer=null;buy.hidden=true;live.textContent=''};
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
   const lock=value=>box.querySelectorAll('input,button,select').forEach(el=>el.disabled=value);
   lock(true);
   try{await fn()}catch(e){
     reset();orders.replaceChildren();
     live.textContent=errors[e.message]||'No se pudo confirmar el estado. Actualiza las solicitudes antes de continuar.';
   }finally{busy=false;lock(false);ready()}
 }
 async function refresh(){
   const {items,stripeEnabled}=await call('list');stripe=stripeEnabled;
   buy.textContent=stripe?'Ir a Stripe de prueba':'Simular contratación';
   orders.replaceChildren();
   for(const item of items){
     const card=document.createElement('article'),title=document.createElement('strong'),state=document.createElement('div');
     title.textContent=item.host;
     state.textContent=({active:'Simulación completada. Sin publicación real.',pending:'Reserva temporal sin completar.',paid:'Registro pendiente de confirmación.',registered:'DNS pendiente de propagación.',configured:'Alojamiento pendiente de verificación.',certificate:'Certificado SSL pendiente de validación.'})[item.state]||'Configuración pendiente.';
     card.append(title,state);
     if(item.creditCents>0){
       const credit=document.createElement('p');
       credit.textContent='Notas de crédito aplicadas · '+(item.creditCents/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
       card.append(credit);
     }
     if(item.unpaid>0){
       const warning=document.createElement('p');
       warning.textContent='Facturas de alojamiento pendientes en el ensayo: '+item.unpaid+' · '+(item.debtCents/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'})+'. El dominio conserva su vencimiento.';
       card.append(warning);
     }
     if(item.state==='cancelled'){
       state.textContent='Servicio de prueba vencido. El nombre sigue reservado.';
     }else if(item.state==='active'){
       const date=value=>new Date(value).toLocaleDateString('es-ES',{timeZone:'UTC'});
       const note=document.createElement('p'),control=document.createElement('button');
       const due=Date.parse(item.until),ssl=Date.parse(item.sslUntil),now=Date.now();
       note.textContent=(item.renew?'Renovación anual simulada · 25 € el ':'Fin del servicio de prueba · ')+date(item.until);
       if(due-now<=30*86400000)note.textContent+=due<=now?' · Vencido':' · Vence pronto';
       if(ssl-now<=14*86400000)note.textContent+=ssl<=now?' · SSL caducado':' · SSL próximo a caducar';
       control.textContent=item.renew?'Desactivar renovación':'Activar renovación de prueba';
       const conditions=document.createElement('div'),confirm=document.createElement('button'),back=document.createElement('button');
       conditions.hidden=true;
       conditions.textContent='Condiciones del ensayo. La baja desactiva la renovación anual del dominio. Mantienes el servicio hasta el '+date(item.until)+'. Puedes reactivarla antes del vencimiento. No cancela el alojamiento mensual ni genera un reembolso.';
       confirm.textContent='Confirmar baja al vencimiento';
       back.textContent='Mantener renovación';
       conditions.append(confirm,back);
       back.onclick=()=>{conditions.hidden=true;control.hidden=false;control.focus()};
       const change=()=>run(async()=>{
         await call('renewal',{id:item.id,enable:!item.renew});
         await refresh();
         live.textContent=item.renew?'Baja al vencimiento. Conservas el servicio hasta esa fecha.':'Renovación de prueba activada. Sin cargo real.';
       });
       control.onclick=()=>{
         if(!item.renew)return change();
         control.hidden=true;conditions.hidden=false;back.focus();
       };
       confirm.onclick=change;
       card.append(note,conditions);
       if(due>now)card.append(control);
     }else{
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
     holder.hidden=false;buy.hidden=false;
   });
 };
 buy.onclick=()=>run(async()=>{if(offer)await advance((await call('reserve',{...offer,profile:profile.value,confirmHolder:confirmed.checked})).id)});
 find('[data-refresh]').onclick=()=>run(async()=>{reset();await refresh()});
 return run(refresh);
}
