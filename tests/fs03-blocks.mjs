/* FS03 · Portada modular — modelo puro. Datos ficticios.  node tests/fs03-blocks.mjs */
import assert from 'node:assert/strict';
import {normalizeBlocks,activeBlocks,moveBlock,moveBlockTo,patchBlock,addBlock,removeBlock,starterBlocks,safeLink,safeMedia,todayIn,featuredIds,FEATURED_MAX,BLOCK_TYPES} from '../commerce/blocks.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};

ok('nueve tipos de bloque (y el menú combinado de FS05 al final)',()=>assert.deepEqual(Object.keys(BLOCK_TYPES),['hero','categories','featured','offer','composer','ingredients','delivery','story','contact','combo']));
ok('sin configuración: null (la tienda es la de FS01)',()=>{assert.equal(normalizeBlocks(undefined),null);assert.equal(activeBlocks(null),null)});
ok('normaliza: tipos desconocidos fuera, ids únicos, sin precios',()=>{
  const b=normalizeBlocks([{type:'hero',id:'a'},{type:'raro'},{type:'offer',id:'a',dishIds:['p1','p1',3],price:99},{type:'story'}]);
  assert.deepEqual(b.map(x=>x.id),['a','a-x','story-3']);
  assert.deepEqual(b[1].dishIds,['p1']);assert.equal('price' in b[1],false);
  assert.equal(b[2].link,'#story');
});
ok('enlaces y medios validados',()=>{
  assert.equal(safeLink('#visit'),'#visit');assert.equal(safeLink('tel:+34 600 000 000'),'tel:+34600000000');
  assert.equal(safeLink('mailto:hola@example.com'),'mailto:hola@example.com');
  assert.equal(safeLink('https://example.com/x'),'https://example.com/x');
  for(const bad of ['javascript:alert(1)','http://example.com','data:text/html,x','#1x',''])assert.equal(safeLink(bad),'');
  assert.equal(safeMedia('assets/x/foto.webp'),'assets/x/foto.webp');assert.equal(safeMedia('javascript:x'),'');assert.equal(safeMedia('assets/../x.svg'),'');
});
ok('fechas en el huso del local, no del navegador',()=>{
  const t=new Date('2026-12-16T23:30:00Z');
  assert.equal(todayIn('Europe/Madrid',t),'2026-12-17');
  assert.equal(todayIn('America/Mexico_City',t),'2026-12-16');
  assert.equal(todayIn('Zona/Inventada',t),'2026-12-17');
});
ok('oferta: vigente, futura y caducada',()=>{
  const blocks=[{id:'o',type:'offer',title:'Menú de invierno',from:'2026-12-01',until:'2026-12-16'},{id:'c',type:'categories'}];
  const at=iso=>activeBlocks(blocks,{now:new Date(iso),tz:'Europe/Madrid'}).map(b=>b.id);
  assert.deepEqual(at('2026-12-10T12:00:00Z'),['o','c']);
  assert.deepEqual(at('2026-11-30T12:00:00Z'),['c']);
  assert.deepEqual(at('2026-12-16T22:59:00Z'),['o','c']);
  assert.deepEqual(at('2026-12-16T23:01:00Z'),['c']);
  assert.deepEqual(activeBlocks([{type:'offer'}]).length,0,'oferta vacía no deja ancla');
});
ok('oculto no se pinta; compositor solo si el módulo existe',()=>{
  const b=[{id:'s',type:'story',visible:false,media:{src:'assets/x.webp'}},{id:'k',type:'composer'}];
  assert.deepEqual(activeBlocks(b).map(x=>x.id),[]);
  assert.deepEqual(activeBlocks(b,{composer:true}).map(x=>x.id),['k']);
});
ok('reordenar: subir/bajar y arrastrar a una posición',()=>{
  const s=starterBlocks();
  assert.deepEqual(moveBlock(s,'carta',-1).slice(0,3).map(b=>b.id),['portada','carta','recomendados']);
  assert.deepEqual(moveBlock(s,'portada',-1).map(b=>b.id),s.map(b=>b.id));
  assert.deepEqual(moveBlockTo(s,'contacto',0)[0].id,'contacto');
});
ok('añadir, editar y quitar',()=>{
  let s=addBlock(starterBlocks(),'ingredients');
  assert.equal(s.at(-1).id,'ingredients-1');
  s=patchBlock(s,'ingredients-1',{dishIds:['p1','p2'],type:'hero'});
  assert.equal(s.at(-1).type,'ingredients');assert.deepEqual(s.at(-1).dishIds,['p1','p2']);
  assert.equal(removeBlock(s,'ingredients-1').length,starterBlocks().length);
});
ok(`recomendados del catálogo, máximo ${FEATURED_MAX}`,()=>{
  const items=Array.from({length:10},(_,i)=>({id:'d'+i,featured:true}));
  assert.equal(featuredIds({items}).length,FEATURED_MAX);
  assert.deepEqual(featuredIds({items:[{id:'a'},{id:'b',featured:true}]}),['b']);
});
ok('el punto de partida reproduce FS01 y deja lo nuevo apagado',()=>{
  const act=activeBlocks(starterBlocks()).map(b=>b.type);
  assert.deepEqual(act,['hero','featured','categories']);
});

console.log(`PASS FS03 · portada modular · ${n}/${n}`);
