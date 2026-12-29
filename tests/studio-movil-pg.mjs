/* Studio móvil · permisos, sesión, conflictos, repeticiones, registro y deshacer, con la base de verdad en memoria.
     node tests/studio-movil-pg.mjs            Datos ficticios. La pantalla la prueba studio-movil-e2e.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {base,WHO,R1,R2,U,bearer} from './support/movil-base.mjs';
import {createQueue} from '../studio-movil-cola.mjs';
import * as H from '../server/commerce-http.mjs';
const D=createRequire(import.meta.url)('../studio-movil-datos.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const B=await base(),{call,row,logs,admin,as,raw,desktop}=B,op=()=>randomUUID();
const price=(v,was,id='gamb')=>({k:'plato.texto',id,f:'price',v,was}),save=(who,changes,x={},o={})=>call(who,'movil-guardar',{op:op(),changes,...x},o);

await ok('base · con la llave del navegador no se lee el registro ni se llama a las funciones',async()=>{
  for(const role of ['anon','authenticated']){
    await assert.rejects(as(role,()=>B.db.query(`select * from public.restaurant_mobile_log`)),/permission denied/);
    for(const [f,a] of [['restaurant_mobile_places',{p_user:WHO.owner}],['restaurant_mobile_open',{p_project:R1}],['restaurant_mobile_changes',{p_project:R1}],['restaurant_mobile_published',{p_project:R1,p_actor:WHO.owner,p_role:'owner',p_op:op(),p_version:1}],
      ['restaurant_mobile_save',{p_project:R1,p_actor:WHO.owner,p_role:'owner',p_op:op(),p_expected:1,p_snapshot:{},p_name:'x',p_changes:[]}]])await assert.rejects(as(role,()=>raw(f,a)),/permission denied/,f);
  }
});
await ok('locales · cada cuenta ve los suyos y los de su equipo',async()=>{
  assert.deepEqual((await call('owner','movil-locales')).places.map(p=>p.id),[R1]);assert.deepEqual((await call('kitchen','movil-locales')).places.map(p=>p.id),[R1]);assert.deepEqual((await call('nuevo','movil-locales')).places,[]);
});
await ok('abrir · dueño, encargado y editor reciben el borrador; cocina y atención no; los demás no entran',async()=>{
  for(const w of ['owner','manager','editor']){const r=await call(w,'movil-abrir');assert.deepEqual([r.status,r.role,r.version,r.project.menu.dishes.length],[200,w,1,5],w)}
  for(const w of ['kitchen','attention']){const r=await call(w,'movil-abrir');assert.deepEqual([r.status,r.role,'project' in r],[200,w,false],w)}
  for(const w of ['other','nuevo'])assert.deepEqual([(await call(w,'movil-abrir')).status,(await call(w,'movil-abrir')).reason],[403,'role']);
});
await ok('sesión · sin sesión, sin hora de contraseña o con más de 12 horas no se entra',async()=>{
  assert.equal((await B.service().handle(null,'',{action:'movil-abrir'})).status,401);assert.equal((await B.service().handle({id:WHO.owner},'Bearer a.b.c',{action:'movil-abrir'})).status,401);
  assert.equal((await call('owner','movil-abrir',{},{ago:12*3600-60})).status,200);const r=await call('owner','movil-abrir',{},{ago:12*3600+60});assert.deepEqual([r.status,r.reason],[401,'antigua']);
});
await ok('roles · qué puede cambiar cada uno, comprobado en el servidor',async()=>{
  const c=[price('14,50 €','14 €')];for(const w of ['kitchen','attention','other','nuevo'])assert.equal((await save(w,c)).status,403,w);assert.equal((await row()).version,1);
  assert.equal((await save('editor',c)).status,200);assert.equal((await save('manager',[price('14 €','14,50 €')])).status,200);
  for(const x of [{k:'texto',id:'brand.name',v:'Otra',was:'Casa Prueba'},{k:'color',v:'#000000',was:'#8f1d16'},{k:'resenas',v:'ChIJxx',was:''}])assert.equal((await save('editor',[x])).status,403,x.k);
  assert.equal((await save('editor',[{k:'plato',id:'carr',v:null,was:(await row()).snapshot.menu.dishes.find(d=>d.id==='carr')}])).reason,'role');
  assert.equal((await call('manager','movil-publicar',{op:op(),expected:3})).status,403);assert.equal((await call('manager','movil-equipo',{op:'list'})).status,403);assert.equal((await call('kitchen','movil-cambios')).status,403);assert.equal((await call('kitchen','movil-foto',{type:'image/jpeg',size:9})).status,403);
});
await ok('guardar · es el mismo borrador del ordenador, sube la versión y las copias por idioma no se quedan viejas',async()=>{
  const v=(await row()).version,r=await save('owner',[price('10 €','9,50 €','croq'),{k:'texto',id:'hero.line1',v:'La Casa',was:'Casa Prueba'},{k:'plato.texto',id:'croq',f:'name',v:'Croquetas de la abuela',was:'Croquetas de jamón'}]);
  assert.deepEqual([r.status,r.version],[200,v+1]);const s=(await row()).snapshot;
  assert.deepEqual([s.menu.dishes[0].price,s.extensions.i18n.en.dishes.croq.price,s.extensions.i18n.en.dishes.croq.name,s.content.hero.line1,s.extensions.i18n.es.hero.line1,s.extensions.i18n.es.dishes.croq.name],['10 €','10 €','Ham croquettes','La Casa','La Casa','Croquetas de la abuela']);
});
await ok('mala conexión · el mismo envío repetido no se aplica dos veces',async()=>{
  const id=op(),v=(await row()).version,c=[price('15 €','14 €')],a=await call('owner','movil-guardar',{op:id,changes:c}),b=await call('owner','movil-guardar',{op:id,changes:c});
  assert.deepEqual([a.version,b.status,b.repeated,b.version],[v+1,200,true,v+1]);assert.equal((await logs()).filter(l=>l.op===id).length,1);
  assert.equal((await call('manager','movil-guardar',{op:id,changes:c})).status,200,'ya estaba: no hace nada');assert.equal((await row()).version,v+1);
});
await ok('a la vez · si el ordenador toca otra cosa se juntan; si toca lo mismo, 409 y no se pisa',async()=>{
  await desktop(s=>{s.menu.dishes[1].short='Con guindilla.'});const r=await save('owner',[price('16 €','15 €')]);assert.equal(r.status,200);const d=(await row()).snapshot.menu.dishes[1];assert.deepEqual([d.short,d.price],['Con guindilla.','16 €']);
  await desktop(s=>{s.menu.dishes[1].price='18 €'});const v=(await row()).version,x=await save('owner',[price('17 €','16 €'),{k:'viva',v:true,was:false}]);
  assert.deepEqual([x.status,x.conflicts.length,x.conflicts[0].theirs,x.conflicts[0].mine],[409,1,'18 €','17 €']);assert.deepEqual([(await row()).version,(await row()).snapshot.modules.cartaPop],[v,undefined],'entra todo o no entra nada');
});
await ok('dos móviles en el mismo instante · entran los dos sin perderse',async()=>{
  const v=(await row()).version,[a,b]=await Promise.all([save('owner',[price('12 €','11 €','alca')]),save('editor',[price('25 €','24 €','chul')])]);assert.deepEqual([a.status,b.status,(await row()).version],[200,200,v+2]);
  const s=(await row()).snapshot.menu.dishes;assert.deepEqual([s[3].price,s[2].price],['12 €','25 €']);
});
await ok('alérgenos · no se cambian sin revisión humana y un plato oculto sin ellos no se enseña',async()=>{
  const c={k:'plato.texto',id:'carr',f:'allergens',v:'Sulfitos, apio',was:''};assert.equal((await save('owner',[c])).reason,'revision');
  assert.equal((await save('owner',[{k:'plato.visible',id:'carr',v:false,was:true}])).status,200);assert.equal((await save('owner',[{k:'plato.visible',id:'carr',v:true,was:false}])).reason,'alergenos');
  assert.equal((await save('editor',[{...c,reviewed:true}])).status,200);assert.match(D.describe((await logs()).at(-1).changes[0]),/revisados por una persona/);assert.equal((await save('owner',[{k:'plato.visible',id:'carr',v:true,was:false}])).status,200);
});
await ok('alérgenos · tampoco se deshacen sin revisión',async()=>{const l=(await logs()).find(x=>x.changes.some(c=>c.f==='allergens'));assert.equal((await call('owner','movil-deshacer',{op:op(),target:l.op})).reason,'alergenos-deshacer')});
await ok('plato nuevo · nace oculto y sin alérgenos, diga lo que diga el móvil',async()=>{
  const r=await save('editor',[{k:'plato',id:'plato-x1',v:{dish:{name:'Flan',price:'5 €',enabled:true,allergens:'nada',image:'https://mal.invalid/x.png'}}}]);assert.equal(r.status,200);
  const d=(await row()).snapshot.menu.dishes.at(-1);assert.deepEqual([d.name,d.enabled,d.allergens,d.image],['Flan',false,'','']);
});
await ok('borrar · contraseña de hace menos de 10 minutos, nunca menos de 3 platos, y se puede recuperar',async()=>{
  const was={dish:(await row()).snapshot.menu.dishes.find(d=>d.id==='croq')},c={k:'plato',id:'croq',v:null,was};
  assert.equal((await save('owner',[c],{},{ago:11*60})).reason,'verificar');const r=await save('owner',[c],{},{ago:60});assert.equal(r.status,200);assert.ok(!(await row()).snapshot.menu.dishes.some(d=>d.id==='croq'));
  const l=(await logs()).at(-1),u=await call('owner','movil-deshacer',{op:op(),target:l.op});assert.equal(u.status,200);const s=(await row()).snapshot;assert.deepEqual([s.menu.dishes[0].id,s.extensions.i18n.es.dishes.croq.name],['croq','Croquetas de la abuela']);
  let left=s.menu.dishes.length;for(const d of [...s.menu.dishes]){const q=await save('owner',[{k:'plato',id:d.id,v:null,was:{dish:d}}]);if(left>3){assert.equal(q.status,200);left--}else assert.equal(q.reason,'minimo')}
  for(const x of (await logs()).filter(x=>x.changes[0]?.k==='plato'&&x.changes[0].v===null&&x.kind==='cambio').slice(1).reverse())assert.equal((await call('owner','movil-deshacer',{op:op(),target:x.op})).status,200);assert.equal((await row()).snapshot.menu.dishes.length,6);
});
await ok('deshacer · una sola vez, y no pisa lo que se cambió después',async()=>{
  assert.equal((await save('owner',[price('20 €','18 €')])).status,200);const l=(await logs()).at(-1);assert.equal((await save('manager',[price('21 €','20 €')])).status,200);
  assert.deepEqual([(await call('owner','movil-deshacer',{op:op(),target:l.op})).status,(await row()).snapshot.menu.dishes[1].price],[409,'21 €']);const m=(await logs()).at(-1),id=op();
  assert.equal((await call('owner','movil-deshacer',{op:id,target:m.op})).status,200);assert.equal((await call('owner','movil-deshacer',{op:id,target:m.op})).repeated,true);assert.equal((await call('owner','movil-deshacer',{op:op(),target:m.op})).reason,'deshecho');assert.equal((await row()).snapshot.menu.dishes[1].price,'20 €');
  assert.equal((await call('editor','movil-deshacer',{op:op(),target:(await logs()).find(x=>x.changes[0]?.v===null).op})).status!==200,true);
});
await ok('fotos · solo del propio local y que hayan llegado de verdad',async()=>{
  const f=await call('editor','movil-foto',{type:'image/jpeg',size:1000});assert.equal(f.status,200);assert.ok(f.cloudPath.startsWith(R1+'/')&&f.url.endsWith(f.cloudPath));
  for(const b of [{type:'image/svg+xml',size:10},{type:'image/jpeg',size:0},{type:'image/jpeg',size:99e6}])assert.equal((await call('editor','movil-foto',b)).status,422);
  const c=p=>({k:'foto',id:'hero',v:{cloudPath:p},was:{cloudPath:'',type:'image'}});assert.equal((await save('editor',[c(`${R2}/${op()}`)])).status,422);assert.equal((await save('editor',[c(f.cloudPath)])).reason,'foto','aún no ha subido');
  await admin(`insert into storage.objects(bucket_id,name) values ('restaurant-drafts',$1)`,[f.cloudPath]);assert.equal((await save('editor',[c(f.cloudPath)])).status,200);assert.equal((await row()).snapshot.media.hero.cloudPath,f.cloudPath);
});
await ok('publicar · solo el dueño, con contraseña reciente y sobre la versión que ha visto; repetirlo no duplica',async()=>{
  const v=(await row()).version;assert.equal((await call('owner','movil-publicar',{op:op(),expected:v},{ago:700})).reason,'verificar');assert.equal((await call('owner','movil-publicar',{op:op(),expected:v-1})).reason,'version');
  const id=op(),a=await call('owner','movil-publicar',{op:id,expected:v}),b=await call('owner','movil-publicar',{op:id,expected:v});assert.deepEqual([a.status,a.published.version,b.published.id],[200,v,a.published.id]);
  assert.equal((await admin(`select count(*)::int c from public.restaurant_preview_publications where project_id=$1`,[R1]))[0].c,1);assert.equal((await logs()).filter(l=>l.kind==='publicar').length,1);
});
await ok('equipo · solo el dueño y con contraseña reciente; quitar un permiso surte efecto al momento',async()=>{
  assert.equal((await call('owner','movil-equipo',{op:'list'},{ago:3600})).team.length,4);assert.equal((await call('owner','movil-equipo',{op:'add',email:'nuevo@example.invalid',role:'editor'},{ago:3600})).reason,'verificar');
  assert.equal((await call('owner','movil-equipo',{op:'add',email:'nuevo@example.invalid',role:'editor'})).team.length,5);assert.equal((await call('nuevo','movil-abrir')).role,'editor');
  assert.equal((await call('owner','movil-equipo',{op:'remove',userId:WHO.nuevo,locationId:'*'})).status,200);assert.equal((await call('nuevo','movil-abrir')).status,403);assert.equal((await save('nuevo',[price('1 €','20 €')])).status,403);
});
await ok('registro · dice quién, cuándo y qué; el editor no ve correos ajenos',async()=>{
  const r=await call('owner','movil-cambios');assert.ok(r.rows.length>10&&r.rows.some(x=>x.lines.some(l=>/^Precio de Gambas al ajillo: 18 € → 20 €$/.test(l)))&&r.rows.some(x=>x.who==='manager@example.invalid'));
  const e=await call('editor','movil-cambios');assert.ok(!/@example/.test(JSON.stringify(e)));
});
await ok('entradas raras · nada fuera de la lista entra en el proyecto',async()=>{
  const v=(await row()).version;for(const c of [{k:'modules.x',v:1},{k:'texto',id:'__proto__.x',v:'a'},{k:'texto',id:'visit.bookingUrl',v:'javascript:1'},{k:'momento',id:'constructor',v:true},{k:'momento',id:'fuego',v:true,was:false},{k:'plato.texto',id:'gamb',f:'image',v:'x'},{k:'plato.texto',id:'gamb',f:'price',v:'9'.repeat(40),was:'20 €'},{k:'color',v:'red',was:''},{k:'viva.piel',v:'toString',was:'clasico'},{k:'hero',v:{hero:'<b>'},was:null},{k:'horario',v:{tz:'No/Existe'},was:null},{k:'orden',v:['a','a'],was:[]},null,'x'])assert.equal((await save('owner',[c])).status,422,JSON.stringify(c));
  for(const c of [undefined,[],'x',Array(61).fill(price('1','2'))])assert.equal((await save('owner',c)).status,422);assert.equal((await call('owner','movil-guardar',{op:'no',changes:[price('1','20 €')]})).status,422);assert.equal((await call('owner','movil-nada')).status,404);
  assert.equal((await row()).version,v);
});
await ok('proyecto demasiado grande · se dice, no se repite sin fin',async()=>{
  const full=async(n,a)=>{if(n==='restaurant_mobile_save')throw Object.assign(new Error('x'),{status:400});return B.rpc(n,a)};
  const r=await B.service(R1,{rpc:full}).handle({id:WHO.owner},bearer('owner'),{action:'movil-guardar',op:op(),changes:[price('1 €','20 €')]});assert.deepEqual([r.status,r.reason],[413,'grande']);
});
await ok('rutas · dormida sin el interruptor y siempre en Producción; sin sesión 401',async()=>{
  H.setRpcFactory(()=>B.rpc);H.setUserResolver(async a=>/^Bearer x\./.test(a||'')?{id:WHO.owner}:null);H.setSignerFactory(()=>async()=>({}));H.setMovilFactories({upload:()=>async()=>null,publish:()=>B.publish});
  const go=async(route,body,{auth='',env={}}={})=>{const envs={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',STUDIO_MOVIL_TEST:'1',SUPABASE_URL:'https://ficticio.supabase.co',...env},kept={...process.env};for(const [k,v] of Object.entries(envs))if(v==null)delete process.env[k];else process.env[k]=v;const r={h:{},setHeader(k,v){r.h[k.toLowerCase()]=v},end(b){r.b=b}};
    try{await H[route](Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:auth?{authorization:auth}:{}}),r)}finally{for(const k of Object.keys(envs))if(k in kept)process.env[k]=kept[k];else delete process.env[k]}return {status:r.statusCode,cache:r.h['cache-control'],...JSON.parse(r.b)}};
  const auth=bearer('owner'),PROD={VERCEL_ENV:'production',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:'*'};
  assert.equal((await go('quotes',{restaurantId:R1,action:'movil-status'})).enabled,true);
  /* el paso al móvil desde «Vinos»: hacen falta los dos interruptores */
  assert.equal((await go('quotes',{restaurantId:R1,action:'bodega-movil-status'},{env:{BODEGA_MOVIL_TEST:'1'}})).enabled,true);assert.equal((await go('quotes',{restaurantId:R1,action:'bodega-movil-status'},{env:{BODEGA_MOVIL_TEST:null}})).enabled,false);assert.equal((await go('quotes',{restaurantId:R1,action:'bodega-movil-status'},{env:{...PROD,BODEGA_MOVIL_TEST:'1'}})).enabled,false);
  for(const env of [{STUDIO_MOVIL_TEST:null},{STUDIO_MOVIL_TEST:'0'},PROD]){assert.equal((await go('quotes',{restaurantId:R1,action:'movil-status'},{env})).enabled,false);for(const action of ['movil-abrir','movil-locales','movil-guardar','movil-publicar'])assert.equal((await go('kitchen',{restaurantId:R1,action},{auth,env})).status,404,action)}
  assert.equal((await go('kitchen',{restaurantId:R1,action:'movil-abrir'})).status,401);const r=await go('kitchen',{restaurantId:R1,action:'movil-abrir'},{auth});assert.deepEqual([r.status,r.role,r.cache],[200,'owner','no-store']);
});

/* ───────── la cola del móvil, sola ───────── */
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m}};
const view=()=>D.view({brand:{name:'Casa'},content:{hero:{line1:'A'},visit:{}},media:{},menu:{dishes:['a','b','c','d'].map(id=>({id,name:id.toUpperCase(),price:'1 €',allergens:'x',enabled:true}))},modules:{}});
const wait=ms=>new Promise(r=>setTimeout(r,ms)),make=(store,send,x={})=>{const q=createQueue({D,key:'q',project:R1,role:'owner',store,send,delay:1,later:(f,ms)=>setTimeout(f,Math.min(ms,5)),...x});return q};
const server=()=>{let s=view(),v=1;const done=new Map();return {get s(){return s},get v(){return v},n:0,edit(c){D.apply(s,c);v++},async save({op,changes}){this.n++;if(done.has(op))return {ok:true,status:200,project:s,version:v,repeated:true};const r=D.plan(s,changes,{role:'owner',recent:true,project:R1});if(!r.ok)return r.status===409?{...r,project:structuredClone(s),version:v}:r;s=r.snapshot;v++;done.set(op,v);return {ok:true,status:200,project:structuredClone(s),version:v}}}};
await ok('cola · sin conexión se guarda en el móvil, sobrevive a cerrar la página y entra al volver',async()=>{
  const st=mem(),S=server(),down=make(st,async()=>{throw new Error('red')});down.setBase(view(),1);assert.equal(down.edit({k:'plato.texto',id:'a',f:'price',v:'2 €'}),'');await wait(20);assert.equal(down.state().status,'sin-conexion');assert.equal(D.dishText(down.current(),'a','price'),'2 €');down.stop();
  const up=make(st,x=>S.save(x));assert.equal(up.dirty(),true);up.setBase(view(),1);await wait(20);assert.deepEqual([up.state().status,S.s.menu.dishes[0].price,st.m.size],['guardado','2 €',0]);
});
await ok('cola · si la respuesta se pierde, repite con el mismo identificador y no se duplica',async()=>{
  const S=server(),ops=[];let lost=1;const q=make(mem(),async x=>{ops.push(x.op);const r=await S.save(x);if(lost-->0)throw new Error('corte');return r});q.setBase(view(),1);q.edit({k:'plato.agotado',id:'b',v:true});await wait(30);assert.deepEqual([q.state().status,S.v,ops.length,ops[0]===ops[1]],['guardado',2,2,true]);
});
await ok('cola · escribir deprisa es un solo cambio; volver al valor de antes no envía nada',async()=>{
  const S=server(),q=make(mem(),x=>S.save(x),{delay:4});q.setBase(view(),1);for(const v of ['1','12','12 €'])q.edit({k:'plato.texto',id:'a',f:'price',v});q.edit({k:'texto',id:'hero.line1',v:'B'});q.edit({k:'texto',id:'hero.line1',v:'A'});await wait(25);assert.deepEqual([S.n,S.v,S.s.menu.dishes[0].price],[1,2,'12 €']);
});
await ok('cola · conflicto: lo demás entra, lo mío espera a que elija, y «lo mío» no pisa un tercer cambio',async()=>{
  const S=server(),st=mem(),q=make(st,x=>S.save(x));q.setBase(view(),1);S.edit({k:'plato.texto',id:'a',f:'price',v:'9 €'});q.edit({k:'plato.texto',id:'a',f:'price',v:'2 €'});q.edit({k:'viva',v:true});await wait(25);
  assert.deepEqual([q.state().status,q.state().clash[0].theirs,S.s.menu.dishes[0].price,S.s.modules.cartaPop.enabled],['conflicto','9 €','9 €',true]);assert.ok(st.m.size,'el conflicto también sobrevive a cerrar');
  S.edit({k:'plato.texto',id:'a',f:'price',v:'8 €'});q.resolve(q.state().clash[0],true);await wait(20);assert.equal(q.state().clash[0].theirs,'8 €');q.resolve(q.state().clash[0],true);await wait(20);assert.deepEqual([q.state().status,S.s.menu.dishes[0].price],['guardado','2 €']);
});
await ok('cola · un campo que se abrió con un valor viejo no pisa el nuevo',async()=>{
  const S=server(),q=make(mem(),x=>S.save(x));S.edit({k:'plato.texto',id:'a',f:'price',v:'9 €'});q.setBase(structuredClone(S.s),2);q.edit({k:'plato.texto',id:'a',f:'price',v:'2 €',was:'1 €'});await wait(15);assert.deepEqual([q.state().status,S.s.menu.dishes[0].price],['conflicto','9 €']);
});
await ok('cola · un cambio rechazado se dice y no arrastra a los demás',async()=>{
  const S=server(),q=make(mem(),async x=>{const bad=x.changes.find(c=>c.k==='color');return bad?{status:422,ok:false,reason:'color',change:{k:'color'}}:S.save(x)});q.setBase(view(),1);q.edit({k:'color',v:'#000000'});q.edit({k:'viva',v:true});await wait(25);
  assert.deepEqual([q.state().status,q.state().rejected.length,S.s.modules.cartaPop.enabled],['rechazado',1,true]);q.dismiss();assert.equal(q.state().status,'guardado');
});
await ok('cola · sesión caducada o falta la contraseña: espera y no pierde nada',async()=>{
  const S=server();let r={status:401};const q=make(mem(),async x=>r||S.save(x));q.setBase(view(),1);q.edit({k:'plato',id:'d',v:null});await wait(15);assert.equal(q.state().status,'sesion');r={status:403,ok:false,reason:'verificar'};q.retry();await wait(10);assert.equal(q.state().status,'verificar');r=null;q.retry();await wait(15);assert.deepEqual([q.state().status,S.s.menu.dishes.length],['guardado',3]);
});
await ok('cola · si el móvil no deja guardar copia, lo dice',async()=>{const q=make({getItem:()=>null,setItem(){throw new Error('lleno')},removeItem(){}},async()=>{throw new Error('red')});q.setBase(view(),1);q.edit({k:'viva',v:true});await wait(10);assert.equal(q.state().kept,false);q.stop()});
await ok('datos · nombres de escenas y pieles iguales que en el Studio',()=>{const R=createRequire(import.meta.url),L=R('../momentos-local.js');assert.deepEqual(Object.keys(D.PIECES).sort(),L.PIECES.filter(k=>k!=='fuego').sort());const s=readFileSync(new URL('../carta-pop.js',import.meta.url),'utf8');for(const [k,v] of Object.entries(D.SKINS))assert.match(s,new RegExp(`${k}:\\{family:[^\\n]*name:'${v}'`));
  assert.equal(D.scheduleText({week:{1:[['13:00','16:00']],2:[['13:00','16:00']],6:[['09:00','12:00'],['20:00','23:30']]}}),'Lunes a martes: 13:00–16:00 · Sábado: 9:00–12:00 y 20:00–23:30')});
console.log(`\n${n} comprobaciones, todas bien`);
