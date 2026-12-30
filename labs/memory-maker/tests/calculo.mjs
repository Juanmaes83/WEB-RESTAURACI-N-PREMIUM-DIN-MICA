/* Memory Maker · las cuentas, sin navegador.   node labs/memory-maker/tests/calculo.mjs */
import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
import * as C from '../calculo.mjs';import {LIMITES,cabecera,mira} from '../foto.mjs';import {marcaDe} from '../marca.mjs';import {nombreArchivo,sinDatos} from '../entrega.mjs';import {contrast} from '../../../marca-datos.mjs';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)},cerca=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<=e,`${a} ≠ ${b}`);
const azar=(s=>()=>(s=s*16807%2147483647)/2147483647)(42);

await ok('recorte: nunca deja un hueco, con 4000 fotos, marcos y gestos al azar',()=>{
  for(let i=0;i<4000;i++){const f={w:240+azar()*5000|0,h:240+azar()*5000|0},W=200+azar()*900,H=200+azar()*1700;let r={zoom:azar()*9-2,cx:azar()*3-1,cy:azar()*3-1};
    r=C.mueve(f,r,W,H,azar()*4000-2000,azar()*4000-2000);r=C.acerca(f,r,W,H,azar()*7,azar()*W,azar()*H);const t=C.trozo(f,r,W,H);
    assert.ok(t.x>=-1e-6&&t.y>=-1e-6&&t.x+t.w<=f.w+1e-6&&t.y+t.h<=f.h+1e-6,'se sale');cerca(t.w/t.h,W/H,1e-6);assert.ok(r.zoom>=1&&r.zoom<=C.ZOOM_MAX)}});
await ok('recorte: la foto sigue al dedo, y lo que hay entre los dedos no se mueve',()=>{
  const f={w:3000,h:2000},r={zoom:2,cx:.5,cy:.5},a=C.trozo(f,r,1080,1350),b=C.trozo(f,C.mueve(f,r,1080,1350,100,-60),1080,1350);cerca(a.x-b.x,100/a.k,1e-6);cerca(b.y-a.y,60/a.k,1e-6);
  const z=C.trozo(f,C.acerca(f,r,1080,1350,3,300,900),1080,1350);cerca(a.x+300/a.k,z.x+300/z.k,1e-6);cerca(a.y+900/a.k,z.y+900/z.k,1e-6)});
await ok('recorte: empujar contra el borde no acumula; un recorte roto vuelve al bueno',()=>{
  const f={w:1000,h:1000};let r={zoom:2,cx:.5,cy:.5};for(let i=0;i<50;i++)r=C.mueve(f,r,500,500,500,0);const x=C.trozo(f,r,500,500).x;assert.equal(x,0);assert.ok(C.trozo(f,C.mueve(f,r,500,500,-50,0),500,500).x>0);
  for(const m of [null,undefined,{},{zoom:NaN,cx:'x',cy:null}])assert.ok(Object.values(C.trozo(f,m,500,500)).every(Number.isFinite))});
await ok('texto: cabe siempre, o acaba en «…» y lo dice; no se pierde ni una letra',()=>{
  const mide=(t,c)=>C.letras(t).length*c*.5;
  for(const s of ['Hoy','La noche es nuestra','Supercalifragilisticoespialidoso','ñ á é 👨‍👩‍👧‍👦 '.repeat(4).trim(),'a'.repeat(44),'Una frase bastante más larga de lo que nadie debería escribir en una portada']){
    const r=C.cabe(s,{max:900,filas:3,desde:170,hasta:60,mide});assert.ok(r.L.length<=3&&r.L.every(l=>mide(l,r.cuerpo)<=900.01),s);if(!r.recortado)assert.equal(r.L.join('').replace(/\s/g,''),s.replace(/\s/g,''));else assert.ok(r.L.at(-1).endsWith('…'))}
  assert.equal(C.cabe('x'.repeat(300),{max:300,filas:1,desde:60,hasta:40,mide}).recortado,true);assert.deepEqual(C.cabe('',{max:9,filas:1,desde:60,hasta:40,mide}).L,[])});
await ok('texto: se quita lo invisible y lo que da la vuelta a la línea, y no se parte un emoji',()=>{
  assert.equal(C.limpia('  a\u202eb\n\tc\u0000  '),'a b c');assert.equal(C.limpia('👨‍👩‍👧‍👦👨‍👩‍👧‍👦',1),'👨‍👩‍👧‍👦');assert.equal(C.limpia('e\u0301'),'é');assert.equal(C.limpia(null),'')});
await ok('velo: el texto llega a 4,5 sobre cualquier foto, con marcas al azar',()=>{
  const h=()=>'#'+[0,0,0].map(()=>(azar()*256|0).toString(16).padStart(2,'0')).join('');
  for(let i=0;i<300;i++){const g=marcaDe({name:'X',accent:h(),ink:h(),paper:h()}).oscura,a=C.velo({oscuro:'#000000',claro:'#ffffff'},g.bg,[g.fg],4.5);assert.ok(a<=1&&a>=.3);assert.ok(contrast(g.fg,g.bg)>=4.5,'marca sin contraste')}
  assert.ok(C.velo({oscuro:'#000000',claro:'#111111'},'#000000',['#ffffff'])<C.velo({oscuro:'#000000',claro:'#ffffff'},'#000000',['#ffffff']),'una foto oscura no debe taparse igual')});
await ok('foto: se reconoce por dentro, no por el nombre',async()=>{
  const b=(...x)=>new Uint8Array([...x,...new Array(40).fill(0)]),s=t=>[...t].map(c=>c.charCodeAt(0));
  assert.equal(cabecera(b(...s('<svg xmlns=')) ),null);assert.equal(cabecera(b(...s('%PDF-1.7'))),null);assert.equal(cabecera(b(0,0,0,24,...s('ftypheic'))).tipo,'heic');assert.equal(cabecera(b(0,0,0,24,...s('ftypisom'))),null,'un vídeo no');assert.equal(cabecera(new Uint8Array()),null);
  const png=b(0x89,0x50,0x4e,0x47,13,10,26,10,0,0,0,13,...s('IHDR'),0,0,0x4e,0x20,0,0,0x4e,0x20);assert.deepEqual(cabecera(png),{tipo:'png',w:20000,h:20000});
  const de=async(f,c)=>assert.rejects(mira(f),e=>e.message===c,c);await de(new Blob([png]),'enorme');await de(new Blob([]),'vacia');await de({size:LIMITES.bytes+1},'pesada');await de(new Blob(['hola']),'tipo');await de(null,'vacia');
  const w=cabecera(readFileSync(new URL('../../../assets/immersive-visit/marea-barra.webp',import.meta.url)));assert.deepEqual([w.tipo,w.w,w.h],['webp',1920,1072])});
await ok('foto: mil cabeceras rotas no cuelgan ni rompen nada',()=>{for(let i=0;i<1000;i++){const b=Uint8Array.from({length:azar()*400|0},()=>azar()*256|0);if(i%2&&b.length>3)b.set([0xff,0xd8,0xff]);try{cabecera(b)}catch(e){assert.ok(e instanceof RangeError)}}});
await ok('marca: sin nombre no hay recuerdo; el archivo no lleva tildes ni rarezas',()=>{
  assert.throws(()=>marcaDe({}),RangeError);assert.equal(marcaDe(null,'Casa Ejemplo').nombre,'Casa Ejemplo');assert.equal(nombreArchivo('portada','La Brasa de Tomás','historia'),'portada-la-brasa-de-tomas-historia.jpg');assert.equal(nombreArchivo('../../','日本'),'recuerdo.jpg')});
await ok('privacidad: al JPEG se le quita lo que le añade el sistema, y la imagen queda igual',()=>{
  const seg=(m,t)=>[0xff,m,t.length+2>>8,t.length+2&255,...[...t].map(c=>c.charCodeAt(0))],ini=[0xff,0xd8],base=[...seg(0xe0,'JFIF'),...seg(0xe2,'ICC_PROFILE'),...seg(0xdb,'tabla')],img=[...seg(0xda,'x'),1,2,0xff,0,0xff,0xe1,3,0xff,0xd9];
  assert.deepEqual([...sinDatos(Uint8Array.from([...ini,...seg(0xe1,'Exif lugar'),...base,...seg(0xe1,'http://ns.adobe'),...seg(0xed,'Photoshop'),...seg(0xfe,'nota'),...img]))],[...ini,...base,...img]);
  const limpio=Uint8Array.from([...ini,...base,...img]);assert.deepEqual(sinDatos(limpio),limpio);
  for(const roto of [[],[1,2,3],[0xff,0xd8],[0xff,0xd8,0xff,0xe1,0xff,0xff,1]])assert.deepEqual([...sinDatos(Uint8Array.from(roto))],roto);
  for(let i=0;i<1000;i++){const b=Uint8Array.from({length:azar()*300|0},()=>azar()*256|0);b.set([0xff,0xd8,0xff].slice(0,b.length));assert.ok(sinDatos(b).length<=b.length)}});
await ok('privacidad: el código no guarda, no envía y no pide cámara; la única petición es el logotipo del local',()=>{
  for(const d of ['../','../../portada-noche/'])for(const f of readdirSync(new URL(d,import.meta.url)).filter(f=>f.endsWith('.mjs'))){const s=readFileSync(new URL(d+f,import.meta.url),'utf8');
    for(const x of [/\b(local|session)Storage\b/,/indexedDB/,/sendBeacon|XMLHttpRequest|WebSocket/,/getUserMedia/,/innerHTML|insertAdjacentHTML/,/document\.cookie/,/capture=/])assert.ok(!x.test(s),`${f}: ${x}`);assert.equal((s.match(/\bfetch\(/g)||[]).length,f==='marca.mjs'?1:0,f)}});
console.log(`${n} pruebas del motor, bien.`);
