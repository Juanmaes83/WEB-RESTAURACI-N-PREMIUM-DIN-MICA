/* FS18 · estudio de imágenes (modelo y adaptador en memoria). node tests/fs18-image-studio.mjs — recursos ficticios */
import assert from 'node:assert/strict';
import {memoryMedia,normalizeAdjust,cssFilter,fingerprint,reduceMeta} from '../commerce/image-studio.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const BYTES=Uint8Array.from({length:256},(_,i)=>i);
const mk=()=>{const m=memoryMedia({now:()=>Date.parse('2026-12-16T21:00:00+01:00')});
  m.addOriginal({id:'plato-a',bytes:BYTES,author:'Cocina',license:'propia',meta:{gps:'38.3,-0.4',make:'Móvil',title:'Arroz'}});
  m.addOriginal({id:'plato-b',bytes:BYTES.slice(0,64),author:'Cocina',license:'propia'});return m};
const LIM={maxBytes:1000,maxCostMinor:50};

await ok('controles de fondo y luz acotados; la vista previa no cambia los bytes',()=>{
  assert.deepEqual(normalizeAdjust({background:'neón',exposure:9,warmth:-9}),{background:'original',exposure:1,warmth:-1});
  assert.match(cssFilter({exposure:.5,warmth:.5}),/brightness\(1\.18\) sepia\(0\.15\)/);
});

await ok('la propuesta es un borrador derivado con referencia, autor, licencia, fecha y versión',()=>{
  const m=mk();const p=m.propose('plato-a',{background:'claro',exposure:.2},{author:'Editor'});
  const d=m.get(p.id);
  assert.equal(d.status,'draft');assert.equal(d.derivedFrom,'plato-a');assert.equal(d.license,'propia');assert.equal(d.version,2);
  assert.equal(d.createdAt,'2026-12-16T20:00:00.000Z');assert.equal(d.author,'Editor');
});

await ok('cancelar y recuperar el original conserva sus bytes',()=>{
  const m=mk();const fp=fingerprint(BYTES);const p=m.propose('plato-a',{exposure:1},{author:'Editor'});
  assert.equal(m.discard(p.id),true);assert.equal(m.get(p.id),undefined);
  assert.equal(fingerprint(m.get('plato-a').bytes),fp);assert.equal(m.get('plato-a').version,1);
});

await ok('proveedor: error o cuota agotada dejan el proyecto igual; los metadatos se reducen',async()=>{
  const m=mk();const before=m.ids().join();const quota=new Map([['centro',{used:0,max:1}]]);
  let sent=null;
  assert.equal((await m.enhance('plato-a',{locationId:'centro',provider:async()=>{throw new Error('caído')},quota,limits:LIM})).reason,'provider');
  assert.equal(m.ids().join(),before);assert.equal(quota.get('centro').used,0);
  const r=await m.enhance('plato-a',{locationId:'centro',provider:async p=>{sent=p;return {bytes:p.bytes}},quota,limits:LIM,costMinor:10});
  assert.equal(r.ok,true);assert.deepEqual(sent.meta,{title:'Arroz'});
  assert.equal((await m.enhance('plato-b',{locationId:'centro',provider:async p=>p,quota,limits:LIM})).reason,'quota');
  assert.equal(fingerprint(m.get('plato-a').bytes),fingerprint(BYTES));
  assert.deepEqual(m.usage().map(u=>u.ok),[false,true]);
});

await ok('límites de tamaño y coste; personas sin base adecuada no se envían',async()=>{
  const m=mk();const quota=new Map([['centro',{used:0,max:9}]]);const prov=async p=>p;
  assert.equal((await m.enhance('plato-a',{locationId:'centro',provider:prov,quota,limits:{maxBytes:100,maxCostMinor:50}})).reason,'size');
  assert.equal((await m.enhance('plato-a',{locationId:'centro',provider:prov,quota,limits:LIM,costMinor:51})).reason,'cost');
  m.addOriginal({id:'sala',bytes:BYTES.slice(0,10),author:'Sala',license:'propia',people:true});
  assert.equal((await m.enhance('sala',{locationId:'centro',provider:prov,quota,limits:LIM})).reason,'people');
  assert.deepEqual(reduceMeta({gps:1,serial:2,alt:'Arroz'}),{alt:'Arroz'});
});

await ok('publicar exige revisión de cocina de aspecto, ingredientes y ración',()=>{
  const m=mk();const p=m.propose('plato-a',{},{author:'Editor'});
  assert.equal(m.publish(p.id).reason,'review-required');
  assert.equal(m.review(p.id,{role:'editor',aspect:true,ingredients:true,portion:true}).reason,'role');
  m.review(p.id,{role:'kitchen',aspect:true,ingredients:true,portion:false});assert.equal(m.publish(p.id).reason,'review-required');
  m.review(p.id,{role:'kitchen',aspect:true,ingredients:true,portion:true});
  const r=m.publish(p.id);assert.equal(r.ok,true);assert.match(r.note,/no acredita composición/);
});

console.log(`PASS FS18 · estudio de imágenes (modelo en memoria) · ${n}/${n}`);
