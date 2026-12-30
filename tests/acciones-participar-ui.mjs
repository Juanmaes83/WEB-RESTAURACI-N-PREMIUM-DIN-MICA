import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {setUserResolver} from '../server/commerce-http.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
const {FOTOS,MOTOR}=process.env;
const {R1,owner,editor,other,post,http,sql,quotes,close}=await entornoAcciones();
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.ACCIONES_PARTICIPAR_TEST='1';
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
try{
  const {accionId}=await post('crear',{datos:{tipo:'sorteo',titulo:'Una cena para dos',bases:'Una entrada por persona.',
    reglas:'Cuéntanos qué plato elegirías.',premio:'Menú de temporada',unidades:1,suplentes:1,plazoHoras:48,
    inicio:'2025-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a',
    ficha:{organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo público',reclamacion:'En persona'}}});
  const a=await post('activar',{accionId,revision:1});
  const link=url+rutaFicha(R1,a.resultado.slug,{source:'instagram',content:'qr'});
  for(const [i,width] of [320,390,1200].entries()){
    const ctx=await b.newContext({locale:'es-ES',viewport:{width,height:820},reducedMotion:'reduce',
      ...(FOTOS?{recordVideo:{dir:FOTOS,size:{width,height:820}}}:{})});
    const p=await ctx.newPage(),errors=[],calls=[];
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(e.message));
    let redirect;
    setUserResolver(async auth=>auth==='Bearer ficticia'?{id:[owner,editor,other][i],email:'qa@example.invalid',emailVerified:true}:null);
    await p.route('**/*',async r=>{
      const req=r.request(),u=new URL(req.url());
      if(u.origin==='https://sesion.invalid'){
        assert.equal(u.pathname,'/auth/v1/otp');
        assert.equal(req.postDataJSON().create_user,false);
        redirect=u.searchParams.get('redirect_to');
        assert.ok(redirect.startsWith(link+'&volver='));
        return r.fulfill({json:{}});
      }
      if(u.origin!==new URL(url).origin)return r.abort();
      if(u.pathname==='/api/restaurant-preview-config')return r.fulfill({json:{url:'https://sesion.invalid',key:'ficticia'}});
      if(!u.pathname.startsWith('/api/'))return r.continue();
      assert.equal(req.headers().referer,undefined);
      const body=req.postDataJSON();
      if(body.action==='marca-status')return r.fulfill({json:{ok:true,enabled:false}});   // C17 dormida
      if(body.action==='acciones-ficha'){
        assert.equal(req.headers().authorization,undefined);
        return r.fulfill({json:await quotes(body)});
      }
      assert.equal(body.action,'acciones-participar');
      const json=await http(body,req.headers().authorization);
      calls.push({body,json});
      if(calls.length===1)return r.abort();
      return r.fulfill({status:json.status,json});
    });
    await p.goto(link+'&utm_term=privado');
    await p.locator('#entry input[type=email]').fill('qa@example.invalid');
    await p.locator('#entry button').click();
    await p.getByText(/Abre el enlace/).waitFor();
    assert.equal(calls.length,0);
    await p.goto(redirect+'#access_token=ficticia');
    const box=p.locator('#entry'),check=box.getByRole('checkbox');
    await check.waitFor();
    assert.equal(p.url(),link);
    assert.equal(await check.isChecked(),false);
    if(i===1)await p.locator('#lang').click();
    await box.locator('textarea').fill('Arroz');
    await box.locator('button').click();
    assert.equal(calls.length,0);
    assert.ok((await check.boundingBox()).width<=28,'La casilla debe dejar espacio al texto de aceptación');
    assert.ok((await box.locator('.accept').boundingBox()).height<=120,'Las bases deben ser legibles en móvil');
    await check.focus();await p.keyboard.press('Space');
    assert.ok((await box.locator('button').boundingBox()).height>=44);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await box.scrollIntoViewIfNeeded();
    if(FOTOS)await p.screenshot({path:FOTOS+'/form-'+width+'.png'});
    await box.locator('button').click();
    await box.getByText(/No se pudo confirmar|Could not confirm/).waitFor();
    await box.locator('button').click();
    await box.getByText(/Participación registrada|Entry recorded/).waitFor();
    assert.deepEqual(calls.map(x=>x.json.status),[201,200]);
    assert.deepEqual(calls[0].body,calls[1].body);
    assert.ok((await box.textContent()).includes(calls[0].json.entradaId));
    assert.deepEqual(errors,[]);
    if(FOTOS)await p.screenshot({path:FOTOS+'/receipt-'+width+'.png'});
    await ctx.close();
    console.log('PASS AR07 UI',width,'login, terms, lost response, retry and receipt');
  }
  assert.equal((await sql('select * from public.accion_entradas')).length,3);
  for(const name of ['customers','customer_consent_log','reward_moves'])
    assert.equal((await sql('select * from public.'+name)).length,0);
}finally{await b.close();server.close();await close()}
