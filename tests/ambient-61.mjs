/* Ficha 61 · Ambiente sonoro — modelo puro.  node tests/ambient-61.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const A=createRequire(import.meta.url)('../restaurant-ambient.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const full={enabled:true,src:'assets/audio/qa.mp3',license:{confirmed:true,holder:'Estudio QA'}};
ok('apagado por defecto',()=>assert.equal(A.active(A.normalize({})).on,false));
ok('activo con música propia, permiso y titular',()=>assert.deepEqual(A.active(A.normalize(full)),{on:true,reasons:[]}));
ok('sin permiso confirmado no se activa',()=>assert.match(A.active(A.normalize({...full,license:{holder:'X'}})).reasons.join(),/permiso/));
ok('sin titular no se activa',()=>assert.match(A.active(A.normalize({...full,license:{confirmed:true}})).reasons.join(),/titular/));
ok('solo archivos propios (assets, https, media:)',()=>{
  assert.equal(A.safeSrc('javascript:alert(1)'),'');assert.equal(A.safeSrc('http://x/a.mp3'),'');
  assert.equal(A.safeSrc('media:audio-1'),'media:audio-1');assert.match(A.active(A.normalize({...full,src:'http://x.mp3'})).reasons.join(),/archivo/);
});
ok('preferencias: volumen acotado y silencio por defecto desactivado',()=>{
  assert.deepEqual(A.prefs({}),{muted:false,volume:.5});assert.deepEqual(A.prefs({muted:true,volume:4}),{muted:true,volume:1});
});
console.log(`PASS ficha 61 · modelo de ambiente · ${n}/${n}`);
