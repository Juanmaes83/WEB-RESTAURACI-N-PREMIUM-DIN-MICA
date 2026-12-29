/* M17 · panel «Reservas» de Studio (studio-reservations.mjs) con una base simulada en la página
   que imita la candidata: mesa ocupada → 409, estados solo por caminos válidos.
     node tests/m17-reservas-ui.mjs */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {summarize,conflict,until,NEXT,unavailableText,enabled} from '../studio-reservations.mjs';
import {reservationsBookEnabled} from '../server/commerce-http.mjs';
import {readFileSync} from 'node:fs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
await ok('resumen: canceladas y no-shows no cuentan cubiertos',async()=>{
  assert.deepEqual(summarize([{party:2,status:'confirmed'},{party:4,status:'cancelled'},{party:3,status:'no-show'},{party:5,status:'pending'}]),
    {total:4,covers:7,pending:1,noShows:1});
});
await ok('aviso de mesa ocupada: 90 minutos, solo activas, misma mesa; sin mesa no choca',async()=>{
  const rows=[{table_label:'Mesa 4',at_time:'20:30:00',status:'confirmed'},{table_label:'Mesa 5',at_time:'20:30:00',status:'cancelled'}];
  assert.ok(conflict(rows,{table:'Mesa 4',time:'20:30'}));
  assert.ok(conflict(rows,{table:'Mesa 4',time:'21:00'}));
  assert.ok(conflict(rows,{table:'Mesa 4',time:'19:30'}));
  assert.equal(conflict(rows,{table:'Mesa 4',time:'22:00'}),null);
  assert.equal(conflict(rows,{table:'Mesa 4',time:'19:00'}),null);
  assert.equal(conflict(rows,{table:'Mesa 5',time:'20:30'}),null);
  assert.equal(conflict(rows,{table:'',time:'20:30'}),null);
  assert.equal(until('20:30:00'),'22:00');assert.equal(until('23:30'),'01:00');
});
await ok('caminos de estado iguales a los de la candidata',async()=>{
  assert.deepEqual(NEXT,{pending:['confirmed','cancelled'],confirmed:['seated','cancelled','no-show'],seated:['completed'],completed:[],cancelled:[],'no-show':[]});
});

await ok('sin permiso (401/403) se dice como tal; otro fallo, «aún no está activado»',async()=>{
  assert.match(unavailableText(new Error('No se pudo completar la operación (401).')),/No tienes permiso/);
  assert.match(unavailableText(new Error('No se pudo completar la operación (403).')),/No tienes permiso/);
  assert.match(unavailableText(new Error('No se pudo completar la operación (404).')),/aún no está activado/);
  assert.match(unavailableText(null),/aún no está activado/);
});
const {server,url:BASE}=await startServer(0);
const b=await chromium.launch();
async function open(viewport,{missing=false}={}){
  const p=await b.newPage({viewport});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(BASE+'/m17-vacia.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><body></body></html>'}));
  await p.goto(BASE+'/m17-vacia.html');
  await p.evaluate(async({missing})=>{
    document.body.innerHTML='<div id="panel"></div>';
    const rows=[];let id=0;const FLOW={pending:['confirmed','cancelled'],confirmed:['seated','cancelled','no-show'],seated:['completed']};
    window.__calls=[];
    const request=async(path,{method='GET',body}={})=>{
      window.__calls.push(method+' '+path);
      if(missing)throw new Error('404');
      if(method==='POST'){
        if(body.table_label&&rows.some(r=>r.table_label===body.table_label&&r.at_time.slice(0,5)===body.at_time&&['pending','confirmed','seated'].includes(r.status)))throw new Error('409');
        rows.push({id:++id,ref:'R-'+String(id).padStart(8,'0'),...body,at_time:body.at_time+':00'});return}
      if(method==='PATCH'){const r=rows.find(x=>x.id===Number(path.split('id=eq.')[1]));
        if(!(FLOW[r.status]||[]).includes(body.status))throw new Error('400');r.status=body.status;return}
      return rows.filter(r=>path.includes('day=eq.'+r.day)).sort((a,b)=>a.at_time.localeCompare(b.at_time));
    };
    const m=await import('/studio-reservations.mjs');
    await m.mount(document.querySelector('#panel'),{request,projectId:'p1',date:'2026-12-30'});
  },{missing});
  return {p,errs};
}
const add=async(p,{guest,time='20:30',table='Mesa 4',party='2',channel='phone'})=>{
  const f=p.locator('[data-res-form]');
  await f.locator('[name=channel]').selectOption(channel);await f.locator('[name=time]').fill(time);
  await f.locator('[name=party]').fill(party);await f.locator('[name=table]').fill(table);await f.locator('[name=guest]').fill(guest);
  await f.getByRole('button',{name:'Apuntar reserva'}).click();await p.waitForTimeout(150);
};
for(const [tag,viewport] of [['móvil',{width:390,height:844}],['escritorio',{width:1280,height:900}]]){
  await ok(`${tag} · apuntar, mesa ocupada avisada sin llamar a la base, estados válidos y resumen`,async()=>{
    const {p,errs}=await open(viewport);
    await add(p,{guest:'Ana'});await add(p,{guest:'Luis',time:'21:00',table:'Mesa 2',party:'4',channel:'web'});
    assert.equal(await p.locator('[data-res-list] li[data-res]').count(),2);
    const posts=()=>p.evaluate(()=>window.__calls.filter(c=>c.startsWith('POST')).length);
    const before=await posts();
    await add(p,{guest:'Eva',time:'21:15'});                            /* Mesa 4 ocupada de 20:30 a 22:00 */
    assert.match(await p.locator('[data-res-live]').innerText(),/Mesa 4 está ocupada de 20:30 a 22:00 \(Ana\)\. La mesa se ocupa 90 minutos\./);
    assert.equal(await posts(),before);
    const ana=p.locator('[data-res]').filter({hasText:'Ana'});
    assert.deepEqual(await ana.getByRole('button').allInnerTexts(),['Sentados','Cancelada','No vino']);
    await ana.getByRole('button',{name:'Sentados'}).click();await p.waitForTimeout(120);
    assert.deepEqual(await p.locator('[data-res]').filter({hasText:'Ana'}).getByRole('button').allInnerTexts(),['Completada']);
    await p.locator('[data-res]').filter({hasText:'Luis'}).getByRole('button',{name:'No vino'}).click();await p.waitForTimeout(120);
    assert.equal(await p.locator('[data-res]').filter({hasText:'Luis'}).getByRole('button').count(),0);
    assert.match(await p.locator('[data-res-summary]').innerText(),/2 reservas · 2 cubiertos · 0 pendientes · 1 no vino/);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errs,[]);
    await p.close();
  });
}
await ok('sin la tabla en el entorno: aviso claro y nada más',async()=>{
  const {p,errs}=await open({width:390,height:844},{missing:true});
  assert.match(await p.locator('[data-reservations]').innerText(),/aún no está activado/);
  assert.equal(await p.locator('[data-res-form]').count(),0);assert.deepEqual(errs,[]);await p.close();
});
await ok('dormido: el servidor solo lo enciende con RESERVATIONS_BOOK_TEST=1 fuera de Producción; Studio, ante cualquier duda, no lo monta',async()=>{
  assert.equal(reservationsBookEnabled({}),false);assert.equal(reservationsBookEnabled({RESERVATIONS_BOOK_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(reservationsBookEnabled({RESERVATIONS_BOOK_TEST:'true',VERCEL_ENV:'preview'}),false);
  assert.equal(reservationsBookEnabled({RESERVATIONS_BOOK_TEST:'1',VERCEL_ENV:'preview'}),true);
  const seen=[];const f=(status,body)=>async(url,init)=>{seen.push([url,JSON.parse(init.body),init.headers.Authorization]);
    if(status==='throw')throw new Error('red');return {ok:status<400,json:async()=>body}};
  const T={token:async()=>'tk',projectId:'p1'};
  assert.equal(await enabled({...T,fetchImpl:f(200,{ok:true,enabled:true})}),true);
  assert.deepEqual(seen[0],['/api/kitchen',{action:'reservations-status',restaurantId:'p1'},'Bearer tk']);
  for(const [s,b] of [[200,{ok:true,enabled:false}],[200,{ok:true}],[200,{ok:true,enabled:'true'}],[401,{ok:false}],[503,{ok:true,enabled:true}],['throw',null]])
    assert.equal(await enabled({...T,fetchImpl:f(s,b)}),false,JSON.stringify([s,b]));
  assert.match(readFileSync(new URL('../restaurant-cloud-preview.js',import.meta.url),'utf8'),/if \(await m\.enabled\(\{token, projectId:draft\.id\}\)\) m\.mount\(panel/);
  assert.match(readFileSync(new URL('../server/commerce-http.mjs',import.meta.url),'utf8'),/action==='reservations-status'\)return send\(res,\{status:200,ok:true,enabled:reservationsBookEnabled\(process\.env,p\.body\.restaurantId\)\}\)/);
});
await b.close();server.close();
console.log(`m17-reservas-ui: ${n}/${n} PASS`);
