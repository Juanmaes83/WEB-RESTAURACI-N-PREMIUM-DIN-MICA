import {startReservationsMock} from './support/reservations-mock-server.mjs';
import assert from 'node:assert/strict';
const slot={restaurantId:'piloto',tableId:'terraza-1',date:'2030-07-14',time:'13:30',seats:2};
async function run(holdMs,expired=false){
  const mock=await startReservationsMock({holdMs});
  async function send(path,body){
    const res=await fetch(mock.url+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    return {code:res.status,...await res.json()};
  }
  try{
    if(expired){
      const hold=await send('/holds',slot);
      const rejected=await send('/bookings',{...slot,holdId:hold.holdId,idempotencyKey:'exp'});
      assert.equal(rejected.code,'HoldExpired');
      assert.ok((await send('/holds',slot)).holdId);
      assert.equal(mock.bookings().length,0);
      return;
    }
    const race=await Promise.all(['A','B'].map(client=>send('/holds',{...slot,client})));
    const winners=race.filter(h=>h.holdId);
    assert.equal(winners.length,1);
    assert.equal(race.filter(h=>h.code==='BookingTableHeld').length,1);
    const payload={...slot,holdId:winners[0].holdId,idempotencyKey:'uno'};
    const booking=await send('/bookings',payload);
    assert.equal(booking.status,'confirmed');
    assert.equal((await send('/bookings',payload)).bookingRef,booking.bookingRef);
    assert.equal(mock.bookings().length,1);
    assert.equal((await send('/holds',slot)).code,'BookingTableHeld');
    assert.ok((await send('/holds',{...slot,restaurantId:'segundo'})).holdId);
    assert.ok((await send('/bookings/ref/'+booking.bookingRef+'/cancel',{})).ok);
    assert.ok((await send('/holds',slot)).holdId);
  }finally{await mock.close()}
}
await run(300000);
await run(0,true);
console.log('PASS 21 · carrera, repetición, aislamiento de ocupación, cancelación y caducidad simuladas');
