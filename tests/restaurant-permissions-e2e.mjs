import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {teamEnabled} from '../server/commerce-http.mjs';

/* interruptor del panel (Muse 23/12 14:05): solo EQUIPO_TEST=1 y nunca en Producción */
assert.equal(teamEnabled({}),false);
assert.equal(teamEnabled({EQUIPO_TEST:'1'}),true);
assert.equal(teamEnabled({EQUIPO_TEST:'1',VERCEL_ENV:'production'}),false);
assert.equal(teamEnabled({EQUIPO_TEST:'0',VERCEL_ENV:'preview'}),false);

// Adapter integration. Real project model, dialog, CSS and Preview code. No external accounts.
const html = await readFile(new URL('../index.html',import.meta.url),'utf8');
const fragment = pattern => html.match(pattern)[0];
const fixture = `<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="/styles-restaurant-cloud-preview.css">
<body style="background:#24221e;color:#eee7dc;font:16px/1.45 Arial">
${fragment(/<dialog id="restaurant-cloud-dialog"[\s\S]*?<\/dialog>/)}
<div>${fragment(/<article [^>]*id="restaurant-cloud-actions"[\s\S]*?<\/article>/)}</div>
<script src="/project-model.js"></script><script src="/class4-config.js"></script>
<script src="/restaurant-cloud-preview.js"></script></body></html>`;
const output = process.env.QA_DIR;
if (output) await mkdir(output,{recursive:true});
const {server,url} = await startServer(0);
const id=randomUUID(), owner=randomUUID(), member=randomUUID();
let browser, members=[], writes=0, deny=false, teamOn=true, statusAsks=0;
async function open(user){
  const page=await browser.newPage({viewport:{width:390,height:844},...(output&&user===owner?{recordVideo:{dir:output,size:{width:390,height:844}}}:{})});
  await page.addInitScript(id=>sessionStorage.setItem('restaurant-preview-session',
    JSON.stringify({user:{id},access_token:'fixture',expires_at:Date.now()/1000+3600})),user);
  let snapshot;
  await page.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url()),p=u.pathname;
    if(u.origin!==url)return route.abort();
    const json=data=>route.fulfill({json:data});
    if(p==='/')return route.fulfill({contentType:'text/html',body:fixture});
    if(p==='/api/restaurant-preview-config')return json({url,key:'fixture'});
    if(p==='/api/quotes'){
      const body=req.postDataJSON();
      if(body.action==='equipo-status'){statusAsks++;assert.equal(body.restaurantId,id);return json({status:200,ok:true,enabled:teamOn});}
      return route.fulfill({status:503,json:{ok:false}});
    }
    if(p==='/rest/v1/restaurant_projects')return json([{id,owner_id:owner,version:1,snapshot}]);
    if(p==='/rest/v1/rpc/restaurant_set_project_member'){
      writes++;
      const body=req.postDataJSON();
      assert.equal(user,owner);
      assert.equal(body.target_id,id);
      assert.equal(body.target_user_id,member);
      if(deny)return route.fulfill({status:403,json:{}});
      members=body.target_role?[{user_id:member,role:body.target_role}]:[];
      return route.fulfill({status:204});
    }
    if(p==='/rest/v1/restaurant_project_members'||p==='/rest/v1/restaurant_revision_log'){
      assert.equal(u.searchParams.get('project_id'),'eq.'+id);
      return json(p.endsWith('members')?members:[{version:2,actor_id:member,changed_at:'2026-12-17T12:00:00Z',menu_changed:true}]);
    }
    if(p.startsWith('/rest/'))return json([]);
    return route.continue();
  });
  await page.goto(url+'/?cloud=1&restaurant='+id);
  snapshot=await page.evaluate(()=>RestaurantProjectModel.normalize({config:RestaurantDefaults}));
  await page.evaluate(()=>RestaurantCloudPreview.boot().then(()=>true));
  return page;
}
try{
  browser=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
  /* apagado: el dueño no ve el panel y no se pide nada de permisos */
  teamOn=false;
  const off=await open(owner);
  for(let i=0;i<40&&!statusAsks;i++)await off.waitForTimeout(50);
  await off.waitForTimeout(300);
  assert.ok(statusAsks>=1,'el Studio no preguntó equipo-status');
  assert.equal(await off.locator('[data-team]').count(),0);
  await off.close();
  teamOn=true;
  console.log('PASS apagado: sin EQUIPO_TEST el dueño no ve «Equipo y permisos»');
  const page=await open(owner), team=page.locator('[data-team]');
  page.setDefaultTimeout(5000);
  page.on('dialog',d=>d.accept());
  await team.locator('summary').click();
  const save=team.getByText('Asignar permiso',{exact:true}),input=team.locator('input');
  await input.fill(owner);
  await save.click();
  assert.equal(writes,0);
  await input.fill(member);
  await save.click();
  await team.locator('ul li').waitFor();
  assert.equal(members[0].role,'editor');
  assert.ok((await team.locator('ol').innerText()).includes(member));
  if(output)await team.screenshot({path:output+'/02-permisos.png'});
  const other=await open(member);
  assert.equal(await other.locator('[data-team]').count(),0);
  await other.close();
  await team.getByText('Retirar acceso',{exact:true}).click();
  await team.locator('ul li').waitFor({state:'detached'});
  assert.equal(members.length,0);
  deny=true;
  await input.fill(member);
  await save.click();
  await team.getByText(/Cambio sin confirmar/).waitFor();
  assert.ok(await save.isDisabled());
  assert.equal(writes,3);
  const video=page.video();
  await page.close();
  if(video)await video.saveAs(output+'/02-equipo.webm');
  console.log('PASS owner, editor, revision, revoke, denied mutation');
}finally{await browser?.close();server.close()}
