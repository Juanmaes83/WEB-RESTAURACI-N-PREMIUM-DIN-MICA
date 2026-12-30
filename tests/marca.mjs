/* C17 · la marca del local: los colores medidos y lo que contesta el servidor. Datos INVENTADOS. node tests/marca.mjs */
import assert from 'node:assert/strict';import {access,readFile} from 'node:fs/promises';import {createRequire} from 'node:module';
import {FONTS,TONES,normalize,palette,contrast,touched,seen,font,face} from '../marca-datos.mjs';import {manualHtml,cmyk,EN} from '../manual-marca.mjs';import {marcaStatus} from '../server/marca.mjs';
const M=createRequire(import.meta.url)('../project-model.js');let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
await ok('20.000 marcas al azar, en oscuro y en claro: ningún texto queda por debajo de lo que se lee',()=>{
  let s=7;const R=()=>{s=(s*1103515245+12345)%2147483648;return '#'+(s%16777216).toString(16).padStart(6,'0')},c=contrast;
  for(let i=0;i<20000;i++){const m=normalize({accent:R(),ink:R(),paper:R()});for(const T of TONES){const p=palette(m,T),k=JSON.stringify([m,T]);
    for(const b of [p.bg,p.field]){assert.ok(c(p.fg,b)>=7,k);for(const x of ['mute','ok','bad','warn','brandText'])assert.ok(c(p[x],b)>=4.5,x+k);assert.ok(c(p.edge,b)>=3&&c(p.focus,b)>=3,k)}
    assert.ok(c(p.brandEdge,p.bg)>=3&&c(p.onBrand,p.brand)>=4.5,k);assert.equal(p.brand,m.accent,'el color de los botones es el del dueño')}}});
await ok('una marca que ya se lee no se toca; si se confunde con el fondo, se dice',()=>{
  assert.deepEqual(touched(normalize({accent:'#d8ff4f',ink:'#080807',paper:'#ece6da'})),{border:false,text:false,background:false});
  const x=touched(normalize({accent:'#f2c230',ink:'#1f2a18',paper:'#f7f1df'},{tone:'claro'}));assert.equal(x.border,true);assert.equal(x.text,true);assert.equal(touched(normalize({ink:'#888888'})).background,true)});
await ok('lo raro no entra: colores, letra y fondo con cualquier cosa dentro caen a lo de siempre',()=>{
  for(const b of [null,'x',{accent:'red;}',ink:'url(x)',paper:7,fontDisplay:'"};*{display:none}'}]){const m=normalize(b,{tone:'<b>'});assert.deepEqual([m.accent,m.ink,m.paper,m.font,m.tone],['#d8ff4f','#080807','#ece6da','Italiana','oscuro'])}assert.equal(normalize({name:'x'.repeat(200)}).name.length,60)});
await ok('un logotipo oscuro no se ve sobre oscuro, y sí sobre claro; uno vacío no se juzga',()=>{const px=c=>Uint8ClampedArray.from({length:400},(_,i)=>[...c,255][i%4]);assert.equal(seen(px([18,50,74]),'#0b1d2a'),false);assert.equal(seen(px([18,50,74]),'#eef4f2'),true);assert.equal(seen(new Uint8ClampedArray(400),'#000000'),null)});
await ok('cada letra está en casa con su licencia',async()=>{assert.equal(new Set(FONTS.map(f=>f.family)).size,FONTS.length);for(const f of FONTS.filter(f=>f.file)){await access(new URL('../'+f.file,import.meta.url));const l=await readFile(new URL('../'+f.file.replace(/-\d+\.woff2$/,'-OFL.txt'),import.meta.url),'utf8');assert.match(l,/SIL OPEN FONT LICENSE/i);assert.ok(face(f).includes(f.file))}assert.equal(font('nada').family,'Italiana')});
await ok('la letra y el fondo aguantan guardar y volver a abrir',()=>{const r=M.toRuntime(M.normalize(JSON.parse(JSON.stringify(M.normalize({brand:{name:'A',fontDisplay:'Caveat'},modules:{brandKit:{tone:'claro'}}}))))).config;assert.equal(r.brand.fontDisplay,'Caveat');assert.equal(r.modules.brandKit.tone,'claro')});
const R='11111111-2222-4333-8444-555555555555',snap=o=>M.normalize({brand:{name:'Casa ficticia',accent:'#0f6e8c',secreto:'no'},...o}),pub=s=>async()=>({publication:{projectId:R,snapshot:s}});
await ok('servidor · dormido no lee nada; en Producción no basta con el interruptor de ensayo: hace falta la lista, y solo para ese local',async()=>{
  const rpc=async()=>{throw new Error('no debía leer')};for(const env of [{},{MARCA_TEST:'1',VERCEL_ENV:'production'},{VERCEL_ENV:'production',MODULES_BY_RESTAURANT:'99999999-2222-4333-8444-555555555555:marca'}])assert.deepEqual(await marcaStatus({rpc,restaurantId:R,env}),{status:200,ok:true,enabled:false});
  assert.equal((await marcaStatus({rpc:pub(snap()),restaurantId:R,env:{VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R+':marca'}})).brand.name,'Casa ficticia')});
const env={MARCA_TEST:'1'};
await ok('servidor · solo salen nombre, colores, letra, fondo y logotipo; sin publicar o con la base caída, nada',async()=>{
  const d=await marcaStatus({rpc:pub(snap()),restaurantId:R,env});assert.deepEqual(Object.keys(d.brand).sort(),['accent','font','ink','logo','name','paper','tone']);assert.equal(d.brand.logo,null);
  assert.equal((await marcaStatus({rpc:async()=>({}),restaurantId:R,env})).brand,null);assert.equal((await marcaStatus({rpc:async()=>{throw new Error('caída')},restaurantId:R,env})).brand,null)});
await ok('servidor · del almacén privado solo firma su logotipo; una dirección rara no sale',async()=>{
  const O='22222222-3333-4444-8555-666666666666',ref=R+'/'+O,asked=[],sign=async r=>{asked.push(...r);return {[r[0]]:'https://almacen.example/logo?token=x'}},go=async l=>(await marcaStatus({rpc:pub(snap({media:{logo:l}})),restaurantId:R,env,sign})).brand.logo;
  assert.equal(await go({type:'image',cloudPath:ref}),'https://almacen.example/logo?token=x');assert.deepEqual(asked,[ref]);
  asked.length=0;assert.equal(await go({type:'image',cloudPath:'99999999-2222-4333-8444-555555555555/'+O}),null);assert.equal(asked.length,0,'el logotipo de otro local no se firma');
  for(const u of ['javascript:alert(1)','http://x.example/a.png','https://x.example/a"b.png'])assert.equal(await go({type:'image',url:u}),null)});
await ok('manual · lo que escribe el dueño no se ejecuta, y todo está en los dos idiomas',()=>{
  const m=normalize({name:'<img src=x onerror=alert(1)>'}),h=manualHtml(m,{logo:'x" onerror="alert(1)'});assert.equal(/<img src=x|" onerror="/.test(h),false);assert.deepEqual(cmyk('#000000'),[0,0,0,100]);assert.deepEqual(cmyk('#ff0000'),[0,100,100,0]);
  const es=manualHtml(normalize({name:'Casa'})),en=manualHtml(normalize({name:'Casa'}),{lang:'en'});for(const k of Object.keys(EN).filter(k=>k.length>12&&!k.includes('{')&&!k.includes('placa')))assert.ok(es.includes(k)&&!en.includes(k)&&en.includes(EN[k]),k)});
console.log(`marca: ${n} pruebas`);
