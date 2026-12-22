// Diez publicaciones consecutivas (versiones 2 a 11) de la misma carta, con PostgreSQL real (PGlite)
// y un visitante en Chromium. Cada versión cambia receta, precio (21 a 30 €) y alérgeno (Leche/Soja).
// Comprueba por versión: bloqueo de la copia anterior, enlace permanente, precio, una sola revisión,
// alérgeno correcto y un PDF A4 de una página (los valida después menu-paper.yml con pdfinfo y zbarimg).
import {PGlite} from '@electric-sql/pglite';
import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {startServer} from './static-server.mjs';
import {siteService} from '../server/site.mjs';
import assert from 'node:assert/strict';

const db=new PGlite(),out=process.env.QA_DIR||'qa-paper';
const {server,url}=await startServer(0);
const b=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
const read=file=>readFile(new URL('../supabase/'+file,import.meta.url),'utf8');
const owner='00000000-0000-4000-8000-000000000058';
const FIRST=2,LAST=11;
try{
  await mkdir(out,{recursive:true});
  await db.exec((await read('checks/restaurant_project_roles.sql')).split('\\ir')[0]+'create role service_role;');
  for(const name of ['migrations/20261209185643_restaurant_projects_draft_ownership','migrations/20261209190000_restaurant_preview_publications','candidates/restaurant_kitchen_reviews'])await db.exec(await read(name+'.sql'));
  await db.exec("insert into auth.users values ('"+owner+"');commit");
  const login=()=>db.exec("reset role;set role authenticated;select set_config('request.jwt.claim.sub','"+owner+"',false)");
  await login();
  const snapshotFor=n=>({schemaVersion:5,brand:{name:'Piloto'},content:{},media:{},
    menu:{dishes:[{id:'one',name:'Crema piloto '+n,ingredients:'Verduras, caldo y '+(n%2?'leche':'soja')+' (receta '+n+')',price:(20+n)+' €'}]},
    motion:{},productDetail:{},modules:{},experiences:{},seoGeo:{},publish:{},extensions:{}});
  const {rows:[row]}=await db.query("insert into restaurant_projects(name,snapshot) values ('Piloto',$1) returning *",[snapshotFor(0)]);
  assert.equal(row.version,1);
  // Publicar la versión k: guarda el borrador, la decisión de cocina de esa versión y la publicación.
  const publish=async k=>{
    const n=k-1;
    await db.query('update restaurant_projects set snapshot=$1,version=$2 where id=$3',[snapshotFor(n),k,row.id]);
    await db.query("insert into restaurant_kitchen_reviews(project_id,draft_version,dish_id,approved,allergens,traces,diets) values ($1,$2,'one',true,$3,'{}','{}')",
      [row.id,k,[n%2?'Leche':'Soja']]);
    await db.query('select restaurant_publish_preview($1,$2)',[row.id,k]);
  };
  // La misma consulta que site_publication: solo la última versión publicada.
  const service=siteService({reviews:true,rpc:async(name,args)=>{
    if(name==='site_publication'){
      assert.equal(args.p_restaurant,row.id);
      const {rows:[p]}=await db.query('select * from restaurant_preview_publications where project_id=$1 order by draft_version desc limit 1',[row.id]);
      return {snapshot:p.snapshot,version:p.draft_version,projectId:p.project_id};
    }
    await db.exec('reset role;set role service_role');
    const {rows:[r]}=await db.query('select restaurant_kitchen_public($1,$2) as food',[args.p_project,args.p_version]);
    await login();return r.food;
  }});
  const errors=[];
  const ctx=await b.newContext({viewport:{width:390,height:844},recordVideo:{dir:out,size:{width:390,height:844}}});
  const p=await ctx.newPage();
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.printed=0;window.print=()=>{window.printed++;window.printReady=true}});
  await p.route('**/*',async r=>{
    const req=r.request(),path=new URL(req.url()).pathname;
    if(new URL(req.url()).origin!==url)return r.abort();
    if(path==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
      <body style="font:17px system-ui;background:#f8f6eb;color:#213b32;margin:30px"><dialog id="restaurant-cloud-dialog"><form></form><p role="status"></p></dialog>
      <div hidden id="restaurant-cloud-actions"><a></a><span role="status"></span><button data-cloud-projects></button><button data-cloud-publish></button></div>
      <main></main><script src="/project-model.js"></script><script src="/class32-order-model.js"></script><script src="/restaurant-cloud-preview.js"></script>
      <script type="module">
        const {config}=await RestaurantCloudPreview.boot();
        window.RestaurantStudioConfig={get:k=>k==='brand.name'?config.brand.name:config[k],flush:async()=>true};
        window.RestaurantProgressiveRuntime={loadOrder:async()=>{}};
        window.RestaurantOrder={dishes:()=>config.dishes,batch:()=>({soldOut:false})};
        const script=document.createElement('script');script.src='/restaurant-reading.js';document.body.append(script);
      </script></body></html>`});
    if(path==='/api/quotes'){
      const data=await service.site(req.postDataJSON().restaurantId);
      return r.fulfill({json:data});
    }
    return r.continue();
  });
  const base=url+'/?restaurantSite='+row.id+'&carta=lectura';
  const menu=p.locator('#reading-menu');
  const revisit=async()=>{
    await menu.evaluate(d=>d.close());
    await p.getByRole('button',{name:'Carta sencilla'}).click();
  };
  const revisions=new Set();
  const lines=[];
  for(let k=FIRST;k<=LAST;k++){
    const n=k-1,price=(20+n)+',00',allergen=n%2?'Leche':'Soja',other=n%2?'Soja':'Leche';
    await publish(k);
    if(k>FIRST){
      // La copia abierta de la versión anterior ya no puede imprimir.
      const before=await p.evaluate(()=>window.printed);
      await revisit();
      await p.getByRole('button',{name:'Actualizar carta'}).waitFor();
      assert.equal(await menu.evaluate(d=>d.dataset.outdated),'true',`v${k}: copia anterior sin marcar`);
      assert.equal(await p.getByRole('button',{name:'QR e impresión'}).isDisabled(),true,`v${k}: impresión anterior habilitada`);
      assert.equal(await p.evaluate(()=>window.printed),before,`v${k}: la copia anterior imprimió`);
      assert.equal(await p.locator('#menu-paper').evaluate(x=>x.childElementCount),0,`v${k}: hoja anterior no vaciada`);
    }
    await p.goto(base);
    const dish=menu.locator('summary[data-reading-id] strong',{hasText:new RegExp('^Crema piloto '+n+'$')});
    await dish.first().waitFor();
    await dish.first().click();
    await menu.getByText('Contiene · '+allergen,{exact:true}).waitFor();
    assert.equal(await menu.getByText('Contiene · '+other,{exact:true}).count(),0,`v${k}: alérgeno de otra versión`);
    assert.equal(await menu.evaluate(d=>d.dataset.outdated??null),null,`v${k}: carta vigente marcada como antigua`);
    await p.getByRole('button',{name:'QR e impresión'}).click();
    const panel=menu.locator('.paper-tools');
    await panel.locator('img').waitFor();
    // Enlace permanente: no incluye la versión y es el mismo en las diez publicaciones.
    assert.equal(await panel.locator('a').getAttribute('href'),base,`v${k}: enlace distinto`);
    await panel.getByLabel('Destino del QR').selectOption('one');
    await panel.locator('img').waitFor();
    assert.equal(await panel.locator('a').getAttribute('href'),base+'&plato=one');
    for(const [kind,file] of [['Carta A4','carta'],['Alérgenos A4','hoja']]){
      await p.evaluate(()=>{window.printReady=false});
      await panel.getByRole('button',{name:kind,exact:true}).click();
      await p.waitForFunction(()=>window.printReady);
      const paper=await p.locator('#menu-paper').textContent();
      assert.deepEqual(await p.locator('#menu-paper section strong').allTextContents(),['Crema piloto '+n],`v${k} ${kind}: nombre`);
      assert.deepEqual((await p.locator('#menu-paper section b').allTextContents()).map(t=>t.replace(/\s/g,' ')),[price+' €'],`v${k} ${kind}: precio`);
      assert.equal((paper.match(/Revisión [0-9A-F]{8}/g)||[]).length,1,`v${k} ${kind}: debe haber una sola revisión`);
      if(kind==='Alérgenos A4'){
        assert.match(paper,new RegExp('Contiene · '+allergen),`v${k}: alérgeno`);
        assert.doesNotMatch(paper,new RegExp('Contiene · '+other),`v${k}: alérgeno ajeno`);
        revisions.add(paper.match(/Revisión ([0-9A-F]{8})/)[1]);
      }
      await p.pdf({path:out+'/10-v'+String(k).padStart(2,'0')+'-'+file+'.pdf',format:'A4',preferCSSPageSize:true,printBackground:true});
      await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    }
    lines.push(k+'|'+n+'|'+price+'|'+allergen);
  }
  assert.equal(revisions.size,LAST-FIRST+1,'cada versión debe tener una revisión distinta');
  await writeFile(out+'/10-links.txt',base+'\n');
  await writeFile(out+'/10-versions.txt',lines.join('\n')+'\n');
  assert.deepEqual(errors,[]);
  await p.close();await ctx.close();
  await p.video().saveAs(out+'/10-publicaciones.webm');
  console.log('PASS '+(LAST-FIRST+1)+' publicaciones consecutivas: bloqueo anterior, enlace permanente, precio, revisión única y alérgeno');
}finally{await b.close();server.close();await db.close()}
