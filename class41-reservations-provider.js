/* CLASS 41 — RESERVAS · PROVEEDORES

   El motor habla siempre con la misma interfaz y no sabe quién hay detrás:
     availability({date,time,party})          → {busy:[ids de mesa del plano]}
     hold({table,date,time,party,current})    → {holdId,expiresAt}   | error {code:'TABLE_HELD'}
     release(holdId)
     book({holdId,table,date,time,party,guest,key}) → {ref,status:'confirmed'} | error {code:'HOLD_EXPIRED'|'TABLE_HELD'}
     request({table,date,time,party,guest,key})     → {ref,status:'pending'}
     cancel(ref)
   Los ids que viajan al proveedor son los suyos (`table.provider.tableId`, `sectionId`); el
   plano sólo conoce los suyos. La conversión se hace aquí.

   · demo: todo en el navegador (localStorage, separado por restaurante). Ocupación
     determinista del modelo + las reservas y retenciones de la propia demo. SE ANUNCIA EN
     PANTALLA COMO SIMULADA.
   · server: un proxy del restaurante con el contrato de abajo, que traduce a OpenResto
     (`POST /api/holds`, la reserva adopta el `holdId`, `POST /api/bookings/ref/{ref}/cancel`).
     Las credenciales del proveedor viven en ese servidor: el navegador sólo conoce `endpoint`.
       GET    {endpoint}/availability?restaurantId&date&time&seats → {busy:[tableId]}
       POST   {endpoint}/holds      {restaurantId,tableId,sectionId,date,time,seats,currentHoldId}
                                    → 200 {holdId,expiresAt} · 409 {code:'BookingTableHeld'}
       DELETE {endpoint}/holds/{holdId}
       POST   {endpoint}/bookings   {restaurantId,holdId,tableId,…,customer,idempotencyKey}
                                    → 201 {bookingRef,status} · 409 {code:'HoldExpired'|'BookingTableHeld'}
       POST   {endpoint}/requests   {…} → 201 {bookingRef,status:'pending'}
       POST   {endpoint}/bookings/ref/{ref}/cancel
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantReservationsModel;
  const err=(code,message)=>Object.assign(new Error(message||code),{code});
  const uid=p=>`${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
  /* una «persona» por pestaña: sus retenciones no le ocupan la mesa a ella misma */
  const client=(()=>{try{let c=sessionStorage.getItem('rubik.reservations.client');if(!c){c=uid('c');sessionStorage.setItem('rubik.reservations.client',c)}return c}catch{return uid('c')}})();

  function demo(s,ns){
    const KEY=`rubik.reservations.demo.${ns}`;
    const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return {holds:v.holds||{},bookings:Array.isArray(v.bookings)?v.bookings:[]}}catch{return {holds:{},bookings:[]}}};
    const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}};
    const now=()=>Date.now();
    const sweep=v=>{for(const [k,h] of Object.entries(v.holds))if(h.expiresAt<=now())delete v.holds[k];return v};
    const slot=(a,b)=>M().overlaps(a,b,s.service.duration);
    const taken=(v,q,id,except)=>v.bookings.some(b=>b.status==='confirmed'&&b.table===id&&slot(b,q))||
      Object.values(v.holds).some(h=>h.table===id&&h.id!==except&&h.client!==client&&slot(h,q));
    const wait=()=>new Promise(r=>setTimeout(r,120));
    return {
      kind:'demo',simulated:true,
      async availability(q){
        await wait();const v=sweep(load());save(v);
        return {busy:s.tables.filter(t=>M().demoBusy(s,q.date,q.time,t.id)||taken(v,q,t.id)).map(t=>t.id)};
      },
      async hold(q){
        await wait();const v=sweep(load());
        if(M().demoBusy(s,q.date,q.time,q.table)||taken(v,q,q.table,q.current))throw err('TABLE_HELD');
        if(q.current)delete v.holds[q.current];
        const h={id:uid('h'),table:q.table,date:q.date,time:q.time,party:q.party,client,expiresAt:now()+M().holdMs(s)};
        v.holds[h.id]=h;save(v);return {holdId:h.id,expiresAt:h.expiresAt};
      },
      async release(id){const v=load();delete v.holds[id];save(v)},
      async book(q){
        await wait();const v=sweep(load());
        const same=v.bookings.find(b=>b.key===q.key);if(same)return {ref:same.ref,status:same.status};   // reintento: la misma
        const h=v.holds[q.holdId];
        if(!h||h.client!==client)throw err('HOLD_EXPIRED');
        if(v.bookings.some(b=>b.status==='confirmed'&&b.table===h.table&&slot(b,h)))throw err('TABLE_HELD');
        const b={ref:`DEMO-${Math.random().toString(36).slice(2,7).toUpperCase()}`,key:q.key,table:h.table,date:h.date,time:h.time,party:h.party,status:'confirmed',guest:{name:q.guest?.name||''}};
        delete v.holds[q.holdId];v.bookings.push(b);save(v);return {ref:b.ref,status:b.status};
      },
      async request(q){
        await wait();const v=load();
        const same=v.bookings.find(b=>b.key===q.key);if(same)return {ref:same.ref,status:same.status};
        const b={ref:`DEMO-${Math.random().toString(36).slice(2,7).toUpperCase()}`,key:q.key,table:q.table,date:q.date,time:q.time,party:q.party,status:'pending',guest:{name:q.guest?.name||''}};
        v.bookings.push(b);save(v);return {ref:b.ref,status:b.status};
      },
      async cancel(ref){await wait();const v=load();const b=v.bookings.find(x=>x.ref===ref);if(b)b.status='cancelled';save(v);return {ok:!!b}},
      reset(){try{localStorage.removeItem(KEY)}catch{}}
    };
  }

  function server(s){
    const E=s.provider.endpoint,R=s.provider.restaurantId;
    const T=id=>s.tables.find(t=>t.id===id);
    const pid=id=>T(id)?.provider.tableId||id;
    const back=new Map(s.tables.map(t=>[String(t.provider.tableId||t.id),t.id]));
    async function call(method,path,body){
      let res;
      try{res=await fetch(E+path,{method,headers:body?{'content-type':'application/json'}:{},body:body?JSON.stringify(body):undefined,credentials:'same-origin'})}
      catch(e){throw err('NETWORK','No se pudo contactar con el servidor de reservas')}
      let data={};try{data=await res.json()}catch{}
      if(res.status===409){const c=String(data.code||'');throw err(/expired|notfound/i.test(c)?'HOLD_EXPIRED':'TABLE_HELD',data.message)}
      if(res.status===404&&/hold/i.test(path))throw err('HOLD_EXPIRED',data.message);
      if(!res.ok)throw err('SERVER',data.message||`HTTP ${res.status}`);
      return data;
    }
    const base=q=>({restaurantId:R,tableId:pid(q.table),sectionId:T(q.table)?.provider.sectionId||'',date:q.date,time:q.time,seats:q.party});
    return {
      kind:'server',simulated:false,
      async availability(q){
        const d=await call('GET',`/availability?restaurantId=${encodeURIComponent(R)}&date=${q.date}&time=${encodeURIComponent(q.time)}&seats=${q.party}`);
        return {busy:(d.busy||[]).map(x=>back.get(String(x))).filter(Boolean)};
      },
      async hold(q){const d=await call('POST','/holds',{...base(q),currentHoldId:q.current||null});return {holdId:d.holdId,expiresAt:Date.parse(d.expiresAt)||Date.now()+s.provider.holdMinutes*60000}},
      async release(id){try{await call('DELETE',`/holds/${encodeURIComponent(id)}`)}catch{}},
      async book(q){const d=await call('POST','/bookings',{...base(q),holdId:q.holdId,customer:q.guest,idempotencyKey:q.key});return {ref:d.bookingRef,status:d.status||'confirmed'}},
      async request(q){const d=await call('POST','/requests',{...base(q),customer:q.guest,idempotencyKey:q.key});return {ref:d.bookingRef,status:d.status||'pending'}},
      async cancel(ref){await call('POST',`/bookings/ref/${encodeURIComponent(ref)}/cancel`,{});return {ok:true}}
    };
  }

  window.RestaurantReservationsProvider=Object.freeze({
    create:(s,ns)=>s.provider.type==='server'?server(s):demo(s,ns),
    client:()=>client
  });
})();
