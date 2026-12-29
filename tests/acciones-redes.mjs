import assert from 'node:assert/strict';
import {pieza,verificarPieza} from '../commerce/acciones-redes.mjs';
const a={id:'a',tipo:'promo',revision:2,titulo:'Cena',inicio:'2027-03-28T00:00+01:00',fin:'2027-03-29T00:00+02:00',
  estado:'programada',zona:'Europe/Madrid',contacto:'privado',bases:'interno',condiciones:{code:'MESA10',kind:'percent',percent:10,maxUses:1,excludeIds:['bebida']}};
const q=pieza(a,'aviso','Centro');
assert.deepEqual(Object.keys(q).sort(),['accionId','accionVersion','dia','finalidad','nombre','texto','titular']);
assert.equal(q.dia,'2027-03-28');
assert.ok(q.texto.includes('MESA10')&&!/privado|interno/.test(q.texto));
assert.match(pieza(a,'aviso','Central',true).texto,/Reminder/);
const read=async()=>({ok:true,resultado:a,revision:2});
assert.equal(await verificarPieza(read,q),a);
for(const delta of [{accionVersion:1},{accionId:'b'},{finalidad:'resultado'}])
  assert.equal(await verificarPieza(read,{...q,...delta}),null);
assert.equal(await verificarPieza(op=>op==='ver'?read():{ok:false},q),null);
a.estado='cancelada';
assert.equal(await verificarPieza(read,q),null);
console.log('PASS AR05 · fin exclusivo, privacidad, idioma, revisión, resultado y cancelación');
