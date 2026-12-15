/* Ficha 33 · Fotos desde el móvil — modelo puro.  node tests/photo-editor-33.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const E=createRequire(import.meta.url)('../restaurant-photo-editor.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
ok('acepta JPEG de 3 MB y 3000×2000',()=>assert.deepEqual(E.validate({type:'image/jpeg',size:3e6,width:3000,height:2000}),[]));
ok('rechaza formatos no admitidos',()=>assert.match(E.validate({type:'image/heic',size:1e6}).join(),/Formato/));
ok('rechaza más de 15 MB',()=>assert.match(E.validate({type:'image/png',size:16*1048576}).join(),/15 MB/));
ok('rechaza lado corto < 600 px',()=>assert.match(E.validate({type:'image/webp',size:1e5,width:1200,height:500}).join(),/600/));
ok('recorte centrado 1:1 en apaisada',()=>assert.deepEqual(E.cropRect(3000,2000),{x:500,y:0,side:2000}));
ok('zoom 2 y desplazado a la derecha del todo',()=>assert.deepEqual(E.cropRect(3000,2000,2,1,0),{x:2000,y:500,side:1000}));
ok('el recorte nunca se sale de la imagen',()=>{for(const [z,x,y] of [[1,-5,5],[4,1,-1],[0,0,0]]){const r=E.cropRect(800,1200,z,x,y);assert.ok(r.x>=0&&r.y>=0&&r.x+r.side<=800&&r.y+r.side<=1200)}});
ok('filtro de luz acotado 50–150 %',()=>assert.equal(E.filter({brightness:300,contrast:10,saturate:120}),'brightness(150%) contrast(50%) saturate(120%)'));
ok('retira un fondo blanco uniforme y conserva el plato',()=>{
  const w=10,h=10,d=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,inside=x>=3&&x<7&&y>=3&&y<7;d.set(inside?[180,40,30,255]:[250,250,248,255],i)}
  const removed=E.keyBackground(d,w,h,40);
  assert.equal(removed,84);assert.equal(d[3],0);assert.equal(d[(5*w+5)*4+3],255);
});
console.log(`PASS ficha 33 · modelo del editor · ${n}/${n}`);
