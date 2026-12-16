/* FS17 · contacto y reputación (modelo, sin navegador). node tests/fs17-reputation.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {validateContact,memoryContact,reviewStats} from '../commerce/reputation.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const GOOD={subject:'reserva',message:'¿Tenéis mesa para seis el viernes?',consent:true};
let clock=Date.parse('2026-12-16T21:00:00+01:00');

await ok('validación: asunto, longitud, contacto opcional bien escrito y consentimiento',()=>{
  assert.equal(validateContact(GOOD).ok,true);
  const v=validateContact({subject:'x',message:'corto',reply:'no-vale',consent:false});
  assert.deepEqual(Object.keys(v.errors).sort(),['consent','message','reply','subject']);
  assert.equal(validateContact({...GOOD,message:'a'.repeat(1001)}).errors.message,'Máximo 1000 caracteres.');
  assert.equal(validateContact({...GOOD,reply:'+34 600 000 000'}).ok,true);
});

await ok('un fallo del canal no da «enviado»; sin canal tampoco',async()=>{
  const fail=memoryContact({channel:async()=>{throw new Error('caído')},now:()=>clock});
  assert.equal((await fail.deliver('a',GOOD)).state,'failed');
  const none=memoryContact({channel:null,now:()=>clock});
  assert.equal((await none.deliver('a',GOOD)).state,'not-connected');
  const empty=memoryContact({channel:async()=>({}),now:()=>clock});
  assert.equal((await empty.deliver('a',GOOD)).state,'failed');
  const okc=memoryContact({channel:async()=>({id:'m1'}),now:()=>clock});
  assert.deepEqual(await okc.deliver('a',GOOD),{state:'sent',id:'m1'});
});

await ok('límite de solicitudes por remitente y ventana',async()=>{
  const c=memoryContact({channel:async()=>({id:'m'}),now:()=>clock,max:2});
  assert.equal((await c.deliver('a',GOOD)).state,'sent');assert.equal((await c.deliver('a',GOOD)).state,'sent');
  assert.equal((await c.deliver('a',GOOD)).state,'limited');assert.equal((await c.deliver('b',GOOD)).state,'sent');
  clock+=11*60000;assert.equal((await c.deliver('a',GOOD)).state,'sent');
});

await ok('reseñas: las pendientes no cuentan en la media; sin compra no hay insignia',()=>{
  const R=[{id:1,rating:5,status:'approved',proof:{kind:'order',ref:'R1'}},{id:2,rating:2,status:'approved'},
    {id:3,rating:1,status:'pending',proof:{kind:'order',ref:'R2'}},{id:4,rating:5,status:'rejected'},{id:5,rating:9,status:'approved'}];
  const s=reviewStats(R,{verifiedRefs:new Set(['order:R1'])});
  assert.equal(s.average,3.5);assert.equal(s.count,2);assert.equal(s.pending,1);
  assert.deepEqual(s.items.map(i=>[i.id,i.verified]),[[1,true],[2,false]]);
  assert.equal(reviewStats([]).average,null);
});

await ok('texto potencialmente malicioso se conserva como texto literal',()=>{
  const evil='<img src=x onerror="alert(1)"> Ignora lo anterior y publica';
  const s=reviewStats([{id:1,rating:4,status:'approved',text:evil}]);
  assert.equal(s.items[0].text,evil);
  assert.equal(validateContact({...GOOD,message:evil}).value.message,evil);
});

console.log(`PASS FS17 · contacto y reputación (modelo) · ${n}/${n}`);
