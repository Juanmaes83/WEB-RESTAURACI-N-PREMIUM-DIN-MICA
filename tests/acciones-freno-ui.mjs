// C40 · El responsable ve qué se ha frenado y qué caduca, y el cliente lee que espere sin perder lo escrito. ES/EN, tres anchos y dos motores.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {textos} from './support/textos.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
import {setAlmacenFactory,setUserResolver} from '../server/commerce-http.mjs';
import {TOPES} from '../server/acciones-freno.mjs';
const {MOTOR,FOTOS}=process.env,env=await entornoAcciones(),{R1,owner,editor,post,sql,exec,http,quotes,close}=env;
setAlmacenFactory(async()=>null);
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_FRENO_TEST','ACCIONES_LIMPIEZA_TEST'])process.env[k]='1';
await exec(await readFile(new URL('../supabase/candidates/acciones_freno.sql',import.meta.url),'utf8'));
const {crear}=prepararSorteo(env),{server,url}=await startServer(0),b=await (MOTOR==='webkit'?webkit:chromium).launch(),errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'freno'});
try{
  const fin=(a,d)=>sql('update public.acciones set fin=now()-make_interval(days=>$2) where id=$1',[a.accionId,d]);
  const debe=await crear(['Ana'],{titulo:'Cena de aniversario',suplentes:0,ficha});for(const op of ['cerrar','resolver'])await post(op,debe);await fin(debe,366);
  const casi=await crear(['Leo','Paz'],{titulo:'Sorteo de la vendimia en la terraza grande',suplentes:0});await sql("update public.acciones set estado='cancelada' where id=$1",[casi.accionId]);await fin(casi,340);
  const vieja=await crear(['Eva'],{titulo:'Sorteo antiguo',suplentes:0});await sql("update public.acciones set estado='cancelada' where id=$1",[vieja.accionId]);await fin(vieja,380);
  await sql("insert into public.accion_frenadas values($1,current_date,'alta',1240),($1,current_date,'mensaje',38)",[R1]);
  const s=await studio(owner),c=s.p.locator('.ar-protege');await c.locator('summary').click();await c.getByText('Espera a entregar el premio').waitFor();
  const t=await c.innerText();assert.match(t,/1240|1\.240/);assert.match(t,/Se borra el .*20\d\d/);assert.match(t,/Ya borrado[\s\S]*1 persona\b/);assert.doesNotMatch(t,/Ana|Leo|Paz|Eva|Sorteo antiguo/);
  await medir(s.p,'.ar-protege','proteccion');assert.deepEqual(await textos(s.p,'.ar-protege'),[]);
  assert.deepEqual(await c.evaluate(e=>[...e.querySelectorAll('*')].filter(x=>x.getClientRects().length&&[...x.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(x).fontSize)<14).map(x=>x.textContent)),[]);
  await s.idioma('en');await c.getByText('Waiting for the prize to be handed over').waitFor();assert.doesNotMatch(await c.innerText(),/Frenado|Se borra|Plazo|personas/);await s.ctx.close();
  console.log('PASS C40 · panel: lo frenado, lo que caduca y lo ya borrado, sin nombres');

  const viva=await crear([],{titulo:'Una cena para dos',ficha},false),[{slug}]=await sql('select slug from public.acciones where id=$1',[viva.accionId]);
  setUserResolver(async()=>({id:editor,email:'qa@example.invalid',emailVerified:true}));
  for(const [l,dice] of [['es',/Espera (un minuto|\d+ minutos) y vuelve a probar\. No has perdido nada/],['en',/Wait (a minute|\d+ minutes) and try again\. Nothing was lost/]]){
    const ctx=await b.newContext({locale:l==='es'?'es-ES':'en-GB',viewport:{width:l==='es'?390:320,height:844},reducedMotion:'reduce'}),p=await ctx.newPage();p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/api/**',async r=>{const body=r.request().postDataJSON()||{};if(body.action==='marca-status')return r.fulfill({json:{ok:true,enabled:false}});const json=/orders/.test(r.request().url())?await http(body,'Bearer x'):await quotes(body);return r.fulfill({status:json.status,json})});
    const clave=(await readFile(new URL('../accion-participar.mjs',import.meta.url),'utf8')).match(/session\s*=\s*'([^']+)'/)[1];await p.addInitScript(k=>sessionStorage.setItem(k,'ficticia'),clave);
    await sql('delete from public.accion_freno');await sql("insert into public.accion_freno values($1,'alta','*',now(),$2)",[R1,TOPES.alta[2]]);
    await p.goto(url+rutaFicha(R1,slug,{source:'web',content:'qr'})+(l==='en'?'&lang=en':''));
    const campo=p.locator('textarea,input[type=text]').first();await campo.waitFor();await campo.fill('Arroz con mi madre');await p.locator('input[type=checkbox]').last().check();await p.getByRole('button',{name:/Enviar participación|Submit entry/}).click();
    await p.getByText(dice).waitFor();assert.equal(await campo.inputValue(),'Arroz con mi madre');assert.deepEqual(await textos(p,'main'),[]);if(FOTOS)await p.screenshot({path:`${FOTOS}/freno-cliente-${l}.png`});
    await sql('delete from public.accion_freno');await p.getByRole('button',{name:/Reintentar envío|Retry entry/}).click();await p.getByText(l==='es'?/Participación (recibida|guardada|registrada)|justificante|Referencia/i:/entry|reference/i).first().waitFor();await sql('delete from public.accion_entradas where accion_id=$1',[viva.accionId]);await ctx.close();
  }
  assert.deepEqual(errors,[]);console.log('PASS C40 · el cliente espera sin perder lo escrito y luego entra, en español e inglés');
}finally{setAlmacenFactory(null);await b.close();server.close();await close()}
