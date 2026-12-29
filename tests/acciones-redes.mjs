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
// AR10 · El resultado solo se publica cerrado, con premios y con las referencias vigentes.
const p=(ref,...antes)=>({entrada:ref&&{referencia:ref,alias:'privado'},historial:[...antes,ref].map(referencia=>({referencia}))});
const fin={...a,tipo:'sorteo',estado:'cerrada'},con=premios=>async()=>({ok:true,resultado:fin,revision:2,premios});
const res={accionId:'a',accionVersion:2,finalidad:'resultado'};
const premiada=await verificarPieza(con([p('AAAA1111'),p(null,'CCCC3333')]),res);
const texto=pieza(premiada,'resultado','Centro').texto;
assert.ok(texto.includes('AAAA1111')&&!/CCCC3333|privado/.test(texto));
assert.ok(await verificarPieza(con([p('AAAA1111')]),{...res,texto}));
for(const premios of [undefined,[p(null,'CCCC3333')]])assert.equal(await verificarPieza(con(premios),res),null);
assert.equal(await verificarPieza(con([p('BBBB2222','AAAA1111')]),{...res,texto}),null);
a.estado='cancelada';
assert.equal(await verificarPieza(read,q),null);
console.log('PASS AR05 · fin exclusivo, privacidad, idioma, revisión, resultado y cancelación');
