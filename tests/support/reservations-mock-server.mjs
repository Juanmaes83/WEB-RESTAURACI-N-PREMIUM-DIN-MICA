/* CLASS 41 — SERVIDOR DE RESERVAS SIMULADO (sólo para pruebas)

   Imita el proxy del restaurante que el proveedor `server` espera (ver
   class41-reservations-provider.js) y, detrás, el comportamiento de OpenResto leído de su
   código: retenciones de mesa EN MEMORIA con caducidad (HoldService: 5 min, máx. 5 por
   cliente), 409 `BookingTableHeld` si otra persona retiene o tiene la mesa, la reserva
   ADOPTA la retención, cancelación por referencia. Añade lo que un piloto real necesita
   comprobar: idempotencia (la misma clave = la misma reserva), restaurantes separados y un
   reinicio (se pierden las retenciones en memoria; las reservas confirmadas siguen).

   NO es OpenResto ni habla con él: es un doble de pruebas. Lo que demuestra es que la
   página respeta el contrato; la prueba real entre dos dispositivos contra un OpenResto de
   pruebas autorizado sigue PENDIENTE (docs/CLASS-41-RESERVATIONS.md).
*/
import http from 'node:http';
import fs from 'node:fs';

export async function startReservationsMock({port=0,holdMs=5*60000,durationMin=105,store=null,busy={}}={}){
  const holds=new Map();            // holdId → {restaurantId,tableId,date,time,client,expiresAt}
  let bookings=[];                  // persistidas en `store` si se da
  if(store&&fs.existsSync(store))try{bookings=JSON.parse(fs.readFileSync(store,'utf8'))}catch{}
  const persist=()=>{if(store)fs.writeFileSync(store,JSON.stringify(bookings))};
  const log=[];
  let seq=0;
  const at=(d,t)=>Date.parse(`${d}T${t}:00`);
  const overlaps=(a,b)=>Math.abs(at(a.date,a.time)-at(b.date,b.time))<durationMin*60000;
  const sweep=()=>{const n=Date.now();for(const [k,h] of holds)if(h.expiresAt<=n)holds.delete(k)};
  const takenBy=(q,except=null)=>{
    sweep();
    if((busy[q.restaurantId]||[]).includes(String(q.tableId)))return 'fixed';
    if(bookings.some(b=>b.status==='confirmed'&&b.restaurantId===q.restaurantId&&String(b.tableId)===String(q.tableId)&&overlaps(b,q)))return 'booking';
    for(const [id,h] of holds)if(id!==except&&h.restaurantId===q.restaurantId&&String(h.tableId)===String(q.tableId)&&overlaps(h,q))return 'hold';
    return '';
  };
  const send=(res,code,data)=>{res.writeHead(code,{'content-type':'application/json','access-control-allow-origin':'*',
    'access-control-allow-methods':'GET,POST,DELETE,OPTIONS','access-control-allow-headers':'content-type'});res.end(JSON.stringify(data??{}))};
  const body=req=>new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>{try{r(JSON.parse(b||'{}'))}catch{r({})}})});

  const server=http.createServer(async(req,res)=>{
    const u=new URL(req.url,'http://x'),p=u.pathname.replace(/^\/api/,'');
    if(req.method==='OPTIONS')return send(res,204);
    log.push(`${req.method} ${p}`);
    if(req.method==='GET'&&p==='/availability'){
      const q={restaurantId:u.searchParams.get('restaurantId'),date:u.searchParams.get('date'),time:u.searchParams.get('time')};
      const ids=new Set([...(busy[q.restaurantId]||[])]);
      bookings.filter(b=>b.status==='confirmed'&&b.restaurantId===q.restaurantId&&overlaps(b,q)).forEach(b=>ids.add(String(b.tableId)));
      sweep();for(const h of holds.values())if(h.restaurantId===q.restaurantId&&overlaps(h,q))ids.add(String(h.tableId));
      return send(res,200,{busy:[...ids]});
    }
    if(req.method==='POST'&&p==='/holds'){
      const q=await body(req);
      if(q.currentHoldId)holds.delete(q.currentHoldId);
      if(takenBy(q))return send(res,409,{code:'BookingTableHeld',message:'Table is held by another guest'});
      const id=`H${++seq}-${Math.random().toString(36).slice(2,6)}`,expiresAt=Date.now()+holdMs;
      holds.set(id,{restaurantId:q.restaurantId,tableId:String(q.tableId),date:q.date,time:q.time,seats:q.seats,expiresAt});
      return send(res,200,{holdId:id,expiresAt:new Date(expiresAt).toISOString()});
    }
    if(req.method==='DELETE'&&p.startsWith('/holds/')){holds.delete(decodeURIComponent(p.slice(7)));return send(res,204)}
    if(req.method==='POST'&&(p==='/bookings'||p==='/requests')){
      const q=await body(req);
      const same=bookings.find(b=>b.idempotencyKey&&b.idempotencyKey===q.idempotencyKey&&b.restaurantId===q.restaurantId);
      if(same)return send(res,200,{bookingRef:same.bookingRef,status:same.status,replayed:true});
      let status='pending';
      if(p==='/bookings'){
        sweep();const h=holds.get(q.holdId);
        if(!h||h.restaurantId!==q.restaurantId)return send(res,409,{code:'HoldExpired',message:'Hold not found or expired'});
        if(takenBy(h,q.holdId))return send(res,409,{code:'BookingTableHeld'});
        holds.delete(q.holdId);Object.assign(q,{tableId:h.tableId,date:h.date,time:h.time});status='confirmed';
      }
      const b={bookingRef:`OR-${String(bookings.length+1).padStart(4,'0')}`,status,restaurantId:q.restaurantId,tableId:String(q.tableId),date:q.date,time:q.time,
        seats:q.seats,idempotencyKey:q.idempotencyKey||'',customer:{name:q.customer?.name||''}};
      bookings.push(b);persist();
      return send(res,201,{bookingRef:b.bookingRef,status});
    }
    const m=/^\/bookings\/ref\/([^/]+)\/cancel$/.exec(p);
    if(req.method==='POST'&&m){const b=bookings.find(x=>x.bookingRef===decodeURIComponent(m[1]));if(!b)return send(res,404,{code:'NotFound'});b.status='cancelled';persist();return send(res,200,{ok:true})}
    send(res,404,{code:'NotFound'});
  });
  await new Promise(r=>server.listen(port,'127.0.0.1',r));
  const url=`http://127.0.0.1:${server.address().port}/api`;
  return {
    url,log,
    bookings:()=>bookings.map(b=>({...b})),
    holds:()=>{sweep();return [...holds.entries()].map(([id,h])=>({id,...h}))},
    /* reinicio: las retenciones en memoria se pierden; las reservas confirmadas siguen */
    restart(){holds.clear();if(store&&fs.existsSync(store))bookings=JSON.parse(fs.readFileSync(store,'utf8'))},
    close:()=>new Promise(r=>server.close(r))
  };
}
