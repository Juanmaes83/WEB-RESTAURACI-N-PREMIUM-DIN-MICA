import {PGlite} from '@electric-sql/pglite';
import {chromium} from 'playwright';
import {mkdir,readFile} from 'node:fs/promises';
import {startServer} from './static-server.mjs';
import {siteService} from '../server/site.mjs';
import assert from 'node:assert/strict';

const db=new PGlite(),out=process.env.QA_DIR||'qa-paper';
const {server,url}=await startServer(0);
const b=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
const read=file=>readFile(new URL('../supabase/'+file,import.meta.url),'utf8');
const owner='00000000-0000-4000-8000-000000000057';
try{
  await mkdir(out,{recursive:true});
  await db.exec((await read('checks/restaurant_project_roles.sql')).split('\\ir')[0]+'create role service_role;');
  for(const name of ['migrations/20261209185643_restaurant_projects_draft_ownership','migrations/20261209190000_restaurant_preview_publications','candidates/restaurant_kitchen_reviews'])await db.exec(await read(name+'.sql'));
  await db.exec("insert into auth.users values ('"+owner+"');commit");
  const login=()=>db.exec("reset role;set role authenticated;select set_config('request.jwt.claim.sub','"+owner+"',false)");
  await login();
  const snapshot={schemaVersion:5,brand:{name:'Prueba'},content:{},media:{},menu:{dishes:[{id:'one',name:'Crema de verduras',ingredients:'Verduras y leche',price:'12 €'}]},motion:{},productDetail:{},modules:{},experiences:{},seoGeo:{},publish:{},extensions:{}};
  const {rows:[row]}=await db.query("insert into restaurant_projects(name,snapshot) values ('Piloto',$1) returning *",[snapshot]);
  await db.query('select restaurant_publish_preview($1,1)',[row.id]);
  const service=siteService({reviews:true,rpc:async(name,args)=>{
    if(name==='site_publication'){
      assert.equal(args.p_restaurant,row.id);
      const {rows:[p]}=await db.query('select * from restaurant_preview_publications where project_id=$1',[row.id]);
      return {snapshot:p.snapshot,version:p.draft_version,projectId:p.project_id};
    }
    await db.exec('reset role;set role service_role');
    const {rows:[r]}=await db.query('select restaurant_kitchen_public($1,$2) as food',[args.p_project,args.p_version]);
    await login();return r.food;
  }});
  const errors=[];
  let offline=false,gone=false,cut=false,slow=null,slowSeen=null;
  async function context(isOwner){
    const c=await b.newContext({viewport:{width:isOwner?900:390,height:820},recordVideo:{dir:out,size:{width:520,height:740}}});
    const p=await c.newPage();
    p.setDefaultTimeout(7500);
    /* Intermitente visto una vez en CI (22/12): «Cannot set properties of null». La aserción sigue exigiendo cero
       errores; guardamos además dónde saltó para que el próximo fallo señale la línea. */
    p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',isOwner?'studio':'visitante',e.stack||e.message)});
    if(isOwner)await p.addInitScript(id=>sessionStorage.setItem('restaurant-preview-session',JSON.stringify({user:{id},access_token:'fixture',expires_at:Date.now()/1000+3600})),owner);
    await p.route('**/*',async r=>{
      const req=r.request(),path=new URL(req.url()).pathname;
      if(path==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
        <body style="font:17px system-ui;background:#f8f6eb;color:#213b32;margin:30px"><dialog id="restaurant-cloud-dialog"><form></form><p role="status"></p></dialog>
        <div hidden id="restaurant-cloud-actions"><a></a><span role="status"></span><button data-cloud-projects></button><button data-cloud-publish></button></div>
        <main></main><script src="/project-model.js"></script><script src="/class32-order-model.js"></script><script src="/restaurant-cloud-preview.js"></script>
        <script type="module">
          const {config}=await RestaurantCloudPreview.boot();
          window.RestaurantStudioConfig={get:k=>k==='brand.name'?config.brand.name:config[k],flush:async()=>true};
          window.RestaurantProgressiveRuntime={loadOrder:async()=>{}};
          window.RestaurantOrder={dishes:()=>config.dishes,batch:()=>({soldOut:false})};
          if(location.search.includes('cocina'))(await import('/kitchen-review.mjs')).mount(document.querySelector('main'));
          else {const script=document.createElement('script');script.src='/restaurant-reading.js';document.body.append(script)}
        </script></body></html>`});
      if(path==='/api/restaurant-preview-config')return r.fulfill({json:{url,key:'fixture'}});
      if(path==='/rest/v1/restaurant_projects'&&isOwner)return r.fulfill({json:[row]});
      if(path==='/rest/v1/restaurant_preview_publications')return r.fulfill({json:[]});
      if(path.startsWith('/studio-'))return r.fulfill({contentType:'application/javascript',body:'export function mount(){};export function mountSwitcher(){}'});
      if(path==='/rest/v1/restaurant_kitchen_reviews'){
        assert.ok(isOwner);
        if(req.method()==='GET'){
          const q=new URL(req.url()).searchParams;
          assert.equal(q.get('project_id'),'eq.'+row.id);
          assert.equal(q.get('dish_id'),'eq."one"');
          assert.equal(q.get('draft_version'),'eq.1');
          assert.equal(q.get('order'),'seq.desc');
          assert.equal(q.get('limit'),'1');
          const {rows}=await db.query('select approved,allergens,traces,diets,reviewed_at from restaurant_kitchen_reviews where project_id=$1 and draft_version=1 and dish_id=$2 order by seq desc limit 1',[row.id,'one']);
          return r.fulfill({json:rows});
        }
        const x=req.postDataJSON();
        assert.equal(x.project_id,row.id);
        assert.deepEqual(Object.keys(x).sort(),['allergens','approved','diets','dish_id','draft_version','project_id','traces']);
        await db.query('insert into restaurant_kitchen_reviews(project_id,draft_version,dish_id,approved,allergens,traces,diets) values ($1,$2,$3,$4,$5,$6,$7)',
          [x.project_id,x.draft_version,x.dish_id,x.approved,x.allergens,x.traces,x.diets]);
        return r.fulfill({status:204});
      }
      if(path==='/api/quotes'){
        if(cut){cut=false;return r.abort('failed')}
        if(slow){
          // Respuesta lenta: se retiene hasta que la prueba la suelte; si el visitante ya navegó, no queda a quién responder.
          const wait=slow,id=req.postDataJSON().restaurantId;
          slowSeen?.();await wait;
          return r.fulfill({json:await service.site(id)}).catch(()=>{});
        }
        if(gone)return r.fulfill({status:404,json:{}});
        if(offline)return r.fulfill({status:503,json:{}});
        const data=await service.site(req.postDataJSON().restaurantId);
        assert.ok(!JSON.stringify(data).includes('PRIVADO-QA'));
        assert.ok(!JSON.stringify(data.kitchen).includes(owner));
        return r.fulfill({json:data});
      }
      return r.continue();
    });
    return p;
  }
  const studio=await context(true),publicPage=await context(false);
  await studio.goto(url+'/?cloud=1&cocina=ensayo&restaurant='+row.id);
  await studio.locator('summary').click();
  await studio.locator('.kitchen-review input[name=approved]:enabled').waitFor();
  await studio.getByLabel('Responsable de prueba').fill('PRIVADO-QA');
  await studio.getByLabel('Leche',{exact:true}).first().check();
  await studio.locator('[name=traces][value=Soja]').check();
  await studio.locator('[name=approved]').check();
  assert.equal(await studio.getByLabel('Responsable de prueba').inputValue(),'PRIVADO-QA');
  await studio.getByText('Guardar revisión').click();
  await studio.getByText(/Revisión guardada/).waitFor().catch(async e=>{
    console.error(await studio.locator('.kitchen-review output').textContent());
    throw e;
  });
  await studio.reload();
  await studio.locator('summary').click();
  await studio.locator('[name=approved]:checked').waitFor();
  assert.ok(await studio.locator('[name=contains][value=Leche]').isChecked());
  assert.ok(await studio.locator('[name=traces][value=Soja]').isChecked());
  assert.equal(await studio.getByLabel('Responsable de prueba').inputValue(),'Cocina');
  await studio.screenshot({path:out+'/11-owner.png'});
  const open=()=>publicPage.goto(url+'/?restaurantSite='+row.id+'&carta=lectura');
  await open();
  await publicPage.locator('#reading-menu summary').click();
  await publicPage.getByText('Contiene · Leche',{exact:true}).waitFor();
  await publicPage.getByText('Posibles trazas · Soja',{exact:true}).waitFor();
  assert.equal(await publicPage.evaluate(()=>sessionStorage.length),0);
  await publicPage.getByText('Posibles trazas · Soja',{exact:true}).evaluate(n=>n.scrollIntoView({block:'center'}));
  await publicPage.screenshot({path:out+'/12-visitor.png'});
  await studio.locator('[name=approved]').uncheck();
  await studio.getByText('Guardar revisión').click();
  await studio.getByText(/Revisión retirada/).waitFor();
  const withdrawn=Date.now();
  await publicPage.evaluate(()=>window.sameMenu=true);
  await publicPage.getByText(/Pendiente de revisión de cocina/).waitFor({timeout:40000});
  console.log('Retirada visible sin recargar en',Date.now()-withdrawn,'ms');
  assert.equal(await publicPage.getByText('Contiene · Leche',{exact:true}).count(),0);
  assert.equal(await publicPage.getByText('Posibles trazas · Soja',{exact:true}).count(),0);
  assert.equal(await publicPage.evaluate(()=>window.sameMenu),true);
  await publicPage.getByText(/Pendiente de revisión de cocina/).evaluate(n=>n.scrollIntoView({block:'center'}));
  await publicPage.screenshot({path:out+'/12-withdrawn.png'});
  const revisit=async()=>{
    await publicPage.locator('#reading-menu').evaluate(d=>d.close());
    await publicPage.getByRole('button',{name:'Carta sencilla'}).click();
  };
  await studio.locator('[name=approved]').check();
  await studio.getByText('Guardar revisión').click();
  await studio.getByText(/Revisión guardada/).waitFor();
  await revisit();
  await publicPage.getByText('Contiene · Leche',{exact:true}).waitFor();
  offline=true;
  const failed=publicPage.waitForResponse(r=>r.status()===503);
  await revisit();
  await failed;
  await publicPage.getByText(/Pendiente de revisión de cocina/).waitFor();
  assert.equal(await publicPage.getByText('Contiene · Leche',{exact:true}).count(),0);
  // Un error temporal retira las aprobaciones pero no marca la carta como desactualizada.
  assert.equal(await publicPage.locator('#reading-menu').evaluate(d=>d.dataset.outdated??null),null);
  // Carta retirada (404): se bloquea la impresión y solo queda actualizar.
  offline=false;
  await revisit();
  await publicPage.getByText('Contiene · Leche',{exact:true}).waitFor();
  await publicPage.evaluate(()=>{window.printed=0;window.print=()=>{window.printed++}});
  await publicPage.getByRole('button',{name:'QR e impresión'}).click();
  gone=true;
  await revisit();
  await publicPage.getByRole('button',{name:'Actualizar carta'}).waitFor();
  assert.equal(await publicPage.locator('#reading-menu').evaluate(d=>d.dataset.outdated),'true');
  assert.equal(await publicPage.getByRole('alert').textContent(),'La carta ha cambiado y esta copia ya no es válida. Actualiza la carta antes de imprimir.');
  assert.equal(await publicPage.getByRole('button',{name:'QR e impresión'}).isDisabled(),true);
  assert.equal(await publicPage.locator('#reading-menu summary[data-reading-id]').first().isVisible(),false);
  assert.equal(await publicPage.locator('#menu-paper').evaluate(n=>n.childElementCount),0);
  assert.equal(await publicPage.evaluate(()=>document.body.classList.contains('printing-menu')),false);
  assert.equal(await publicPage.evaluate(()=>window.printed),0);
  await publicPage.screenshot({path:out+'/13-outdated.png'});
  gone=false;
  await publicPage.getByRole('button',{name:'Actualizar carta'}).click();
  await open();
  await publicPage.locator('#reading-menu summary').first().click();
  await publicPage.getByText('Contiene · Leche',{exact:true}).waitFor();
  assert.equal(await publicPage.locator('#reading-menu').evaluate(d=>d.dataset.outdated??null),null);
  // Con red real la carta se abre sola (?carta=lectura) antes de que este módulo se registre: debe vigilar igual.
  await publicPage.evaluate(async()=>{
    window.lateChecks=0;
    (await import('/kitchen-review.mjs?late')).watchPublication(async()=>{window.lateChecks++;return []},[]);
  });
  await publicPage.waitForFunction(()=>window.lateChecks>0,null,{timeout:40000});
  // Respuesta lenta (CI 22/12, run 51077468905): el visitante vuelve a abrir la carta mientras /api/quotes de la
  // carga anterior sigue sin responder. Chromium corta esa petición, bootSite cae en su catch y esta página no trae
  // #restaurant-cloud-title: el aviso no puede romper.
  const visitor=await context(false),site=url+'/?restaurantSite='+row.id+'&carta=lectura';
  let release;
  slow=new Promise(r=>release=r);
  const held=new Promise(r=>slowSeen=r);
  await visitor.goto(site,{waitUntil:'commit'});
  await held;
  slow=slowSeen=null;
  await visitor.goto(site);
  release();
  await visitor.locator('#reading-menu summary').first().click();
  await visitor.getByText('Contiene · Leche',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  // Sin red en la primera carga: el visitante ve un aviso claro, no el texto técnico del navegador.
  cut=true;
  await visitor.goto(site);
  const notice=visitor.locator('#restaurant-cloud-dialog');
  await notice.getByRole('heading',{name:'Web no disponible'}).waitFor();
  assert.equal(await notice.evaluate(d=>d.open),true);
  assert.equal(await notice.locator('[role=status]').textContent(),'La web no está disponible ahora mismo. Inténtalo en unos minutos.');
  await visitor.screenshot({path:out+'/14-unavailable.png'});
  await visitor.context().close();
  assert.deepEqual(errors,[]);
  for(const [p,name] of [[studio,'11-owner'],[publicPage,'12-visitor']]){
    await p.context().close();await p.video().saveAs(out+'/'+name+'.webm');
  }
  console.log('PASS isolated Studio → PostgreSQL → siteService → visitor in another context → live withdrawal');
}finally{await b.close();server.close();await db.close()}
