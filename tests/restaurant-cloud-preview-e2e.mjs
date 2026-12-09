import assert from 'node:assert/strict';
import {mkdir, readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const {server, url} = await startServer(0);
const projects = new Map(), publications = new Map(), objects = new Map();
const errors = [];
const menuOrbit = process.argv.includes('--menu-orbit');
const evidence = menuOrbit && process.env.RESTAURANT_ORBIT_EVIDENCE;
const restaurants = [
  {name:'LÚMINA', motion:menuOrbit ? 'menu-orbit' : 'depth-carousel', slug:'lumina',
    first:'Ponzu', firstColor:'#304860', second:'Brasa', secondColor:'#754233', reorder:true},
  {name:'MAREA', motion:menuOrbit ? 'menu-orbit' : 'elegant', slug:'marea',
    first:'Costa', firstColor:'#145454', second:'Arroz', secondColor:'#623b29'}
];
const testSession = () => ({user:{id:'test-editor'}, access_token:'test-session', expires_at:Date.now()/1000 + 3600});
const require = createRequire(import.meta.url);
const images = new Map(await Promise.all(['LÚMINA', 'MAREA'].map(async (name, index) => [
  name, await readFile(new URL(menuOrbit && index === 0 ? '../assets/depth-carousel/dish-02.webp' :
    '../assets/platform/marea/dish-0' + (menuOrbit ? 1 : index + 1) + '.webp', import.meta.url))
])));
let browser;

async function session(options) {
  const context = await browser.newContext(options);
  await context.route('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/*.js', route => {
    const file = new URL(route.request().url()).pathname.split('/').pop();
    return route.fulfill({path:require.resolve('gsap/dist/' + file),contentType:'text/javascript'});
  });
  if(menuOrbit){
    await context.route('https://d8j0ntlcm91z4.cloudfront.net/**',async route => {
      const config = await readFile(new URL('../class4-config.js',import.meta.url),'utf8');
      const urls = [...config.matchAll(/image:'(https:\/\/d8j0ntlcm91z4\.cloudfront\.net[^']+)'/g)].map(match=>match[1]);
      const index = urls.indexOf(route.request().url());
      if(index<0)return route.abort();
      await route.fulfill({path:new URL('../assets/depth-carousel/dish-0' + (index + 1) + '.webp',import.meta.url).pathname,contentType:'image/webp'});
    });
  }
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/restaurant-preview-config', route =>
    route.fulfill({json:{url, key:'test-only'}}));
  await page.route(/\/(auth\/v1|rest\/v1|storage\/v1)\//, async route => {
    const req = route.request();
    const {pathname, searchParams} = new URL(req.url());
    const method = req.method();
    const body = method === 'POST' || method === 'PATCH' ? req.postDataBuffer() : null;
    const json = () => JSON.parse(body);
    const ok = data => route.fulfill({json:data});
    if (pathname === '/auth/v1/token') {
      assert.equal(json().email, 'studio@example.test');
      return ok(testSession());
    }
    assert.equal(req.headers().authorization, 'Bearer test-session');
    if (pathname === '/rest/v1/restaurant_projects') {
      const row = projects.get(searchParams.get('id')?.slice(3));
      if (method === 'POST') {
        const created = {...json(), id:randomUUID(), version:1};
        projects.set(created.id, created);
        return ok([created]);
      }
      if (method === 'PATCH') {
        if (row?.version !== Number(searchParams.get('version').slice(3))) return ok([]);
        Object.assign(row, json());
        return ok([row]);
      }
      return ok(searchParams.has('id') ? (row ? [row] : []) : [...projects.values()]);
    }
    if (pathname === '/rest/v1/rpc/restaurant_publish_preview') {
      const {target_id, expected_version} = json();
      const row = projects.get(target_id);
      assert.equal(row.version, expected_version);
      const id = randomUUID();
      publications.set(id, {id, project_id:target_id, snapshot:structuredClone(row.snapshot)});
      return ok(id);
    }
    if (pathname === '/rest/v1/restaurant_preview_publications') {
      const id = searchParams.get('id')?.slice(3);
      return ok(id ? [publications.get(id)].filter(Boolean) :
        [...publications.values()].filter(row => row.project_id === searchParams.get('project_id')?.slice(3)));
    }
    const key = pathname.split('/restaurant-drafts/')[1];
    if (method === 'POST') {
      objects.set(key, body);
      return ok({Key:key});
    }
    assert.ok(objects.has(key), key);
    return route.fulfill({body:objects.get(key), contentType:'image/webp'});
  });
  return page;
}

async function login(page) {
  await page.goto(url + '/?cloud=1', {waitUntil:'domcontentloaded'});
  await page.locator('#restaurant-cloud-dialog').getByLabel('Email', {exact:true}).fill('studio@example.test');
  await page.getByLabel('Contraseña', {exact:true}).fill('test-password');
  await page.getByRole('button', {name:'Iniciar sesión'}).click();
  await page.getByRole('button', {name:'Crear LÚMINA'}).waitFor();
}

async function studio(page, panel) {
  await page.locator('.topbar .studio-open').click();
  await page.locator('.studio-nav [data-panel="' + panel + '"]').click();
}

async function rendered(page, name, motion) {
  await page.waitForFunction(([expectedName, expectedMotion]) =>
    window.RestaurantStudioConfig?.get('brand.name') === expectedName &&
    document.documentElement.dataset.orbitalMotion === expectedMotion &&
    (!['depth-carousel','menu-orbit'].includes(expectedMotion) || document.documentElement.dataset.depthCarousel === 'ready'), [name, motion]);
}

async function editScene(page, index, title, color) {
  await page.locator('.studio-dish-item').nth(index).click();
  await page.getByLabel('Titular de escena').fill(title);
  await page.getByLabel('Color de escena').fill(color);
  await page.getByRole('button',{name:'Guardar ficha'}).click();
  await page.waitForFunction(([i,word]) =>
    window.RestaurantStudioConfig.get('dishes')[i].menuOrbit?.title === word &&
    document.querySelector('#studio-status').dataset.state === 'saved', [index,title]);
}

async function sceneAt(page, index, title, color) {
  await page.waitForFunction(({index,title,color}) => {
    const hero = document.querySelector('.dc-plate.is-hero');
    const words = [...document.querySelectorAll('.dc-word-clip')];
    const current = document.querySelector('.dc-dot[aria-current="true"]');
    const canvas = document.querySelector('.dc-bg-a');
    const rgb = color.slice(1).match(/../g).map(part => parseInt(part,16)).join(', ');
    return Number(hero?.dataset.index) === index &&
      Number(current?.dataset.index) === index &&
      words[index]?.textContent === title &&
      canvas?.style.background.includes('rgb(' + rgb + ')') &&
      hero.querySelector('img')?.naturalWidth > 100;
  }, {index,title,color});
}

async function reviewPublication(publicationUrl, restaurant, viewport, label) {
  const mobile = label === 'mobile';
  const page = await session({
    viewport, isMobile:mobile, hasTouch:mobile,
    recordVideo:evidence ? {dir:evidence,size:viewport} : undefined
  });
  const context = page.context();
  try {
    await page.addInitScript(test => sessionStorage.setItem('restaurant-preview-session', JSON.stringify(test)), testSession());
    await page.goto(publicationUrl + '#signature',{waitUntil:'domcontentloaded'});
    await rendered(page,restaurant.name,'menu-orbit');
    await page.locator('#signature').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    await sceneAt(page,0,restaurant.first,restaurant.firstColor);
    const layout = await page.locator('.dc-plates').evaluate(el => {
      const parent = el.getBoundingClientRect();
      const [hero, next, prev] = [el.children[0], el.children[1], el.lastElementChild].map(node=>node.getBoundingClientRect());
      const center = box => box.x + box.width/2;
      return {
        centered:Math.abs(center(hero) - center(parent)) < 3,
        arc:next.y < hero.y && prev.y < hero.y && center(prev) < center(hero) && center(next) > center(hero),
        scale:hero.width/next.width,
        overflow:document.documentElement.scrollWidth - innerWidth
      };
    });
    assert.ok(layout.centered && layout.arc && layout.scale > 1.5 && layout.overflow === 0,JSON.stringify(layout));
    if(mobile){
      const controls = await page.locator('#next-dish').boundingBox();
      const dock = await page.locator('.mobile-actions').boundingBox();
      assert.ok(controls.y + controls.height <= dock.y,JSON.stringify({controls,dock}));
      const stage = await page.locator('.orbit-shell').boundingBox();
      const word = await page.locator('.dc-word').filter({hasText:restaurant.first}).first().boundingBox();
      assert.ok(word.y + word.height <= stage.y + stage.height,JSON.stringify({stage,word}));
    }
    if(evidence)await page.screenshot({path:join(evidence,restaurant.slug + '-' + label + '-01.png')});
    if(mobile)await page.locator('#next-dish').tap();
    else {
      await page.locator('.orbit-shell').focus({preventScroll:true});
      await page.keyboard.press('ArrowRight');
    }
    await sceneAt(page,1,restaurant.second,restaurant.secondColor);
    if(evidence)await page.screenshot({path:join(evidence,restaurant.slug + '-' + label + '-02.png')});

    // Select backwards, cross the seam and wrap forward again.
    await page.locator('.dc-dot').first().click();
    await sceneAt(page,0,restaurant.first,restaurant.firstColor);
    await page.locator('#prev-dish').click();
    const last = await page.locator('.dc-dot').count() - 1;
    await page.waitForFunction(index=>Number(document.querySelector('.dc-plate.is-hero')?.dataset.index)===index,last);
    await page.locator('#next-dish').click();
    await sceneAt(page,0,restaurant.first,restaurant.firstColor);
    await page.locator('#explore-dish').click();
    await page.locator('#dish-detail.is-open').waitFor();
    assert.equal(
      await page.locator('#detail-title').textContent(),
      await page.locator('#dish-title').textContent()
    );
    await page.locator('#detail-close').click();
    await page.locator('#dish-detail.is-open').waitFor({state:'hidden'});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('#next-dish').click();
    await sceneAt(page,1,restaurant.second,restaurant.secondColor);
    console.log(restaurant.name,label,JSON.stringify(layout));
  } finally {
    const video = page.video();
    await context.close();
    if(video&&evidence){
      await video.saveAs(join(evidence,restaurant.slug + '-' + label + '.webm'));
      await video.delete();
    }
  }
}

try {
  if(evidence)await mkdir(evidence,{recursive:true});
  const executablePath = process.env.RESTAURANT_CHROMIUM;
  browser = await chromium.launch({executablePath});
  const first = await session();
  await login(first);
  for (const restaurant of restaurants) {
    const {name,motion} = restaurant;
    await first.getByRole('button', {name:'Crear ' + name}).click();
    await first.waitForURL(/restaurant=[^&]+/);
    await studio(first, 'motion');
    await first.locator('#motion-orbital-style').selectOption(motion);
    await first.locator('.studio-nav [data-panel="dishes"]').click();
    if(menuOrbit){
      if(restaurant.reorder){
        await first.locator('.studio-dish-item').nth(1).click();
        await first.locator('#dish-up').click();
        await first.waitForFunction(()=>window.RestaurantStudioConfig.get('dishes')[0].id==='dish-02');
      }
      await editScene(first,1,restaurant.second,restaurant.secondColor);
      await editScene(first,0,restaurant.first,restaurant.firstColor);
    }
    await first.locator('#dish-media').setInputFiles({name:name + '.webp', mimeType:'image/webp', buffer:images.get(name)});
    await first.waitForFunction(expected => document.querySelector('#studio-status').dataset.state === 'saved' &&
      window.RestaurantStudioConfig.get('dishes')[0].mediaName === expected, name + '.webp');
    const row = [...projects.values()].find(project => project.name === name);
    assert.equal(row.snapshot.motion.orbitalStyle, motion);
    assert.ok(row.snapshot.menu.dishes[0].cloudPath.startsWith(row.id + '/'));
    await first.locator('.studio-nav [data-panel="project"]').click();
    await first.getByRole('button', {name:'Mis restaurantes'}).click();
    await first.getByRole('button', {name:'Crear MAREA'}).waitFor();
  }
  assert.equal(objects.size, 2);

  const second = await session();
  await login(second);
  for (const restaurant of restaurants) {
    const {name,motion} = restaurant;
    await second.getByRole('link', {name, exact:true}).click();
    await rendered(second, name, motion);
    await studio(second, 'project');
    const frame = second.frameLocator('#studio-preview-frame');
    await frame.locator('html[data-orbital-motion="' + motion + '"]').waitFor({state:'attached'});
    if(menuOrbit){
      await second.locator('.studio-nav [data-panel="dishes"]').click();
      await second.locator('.studio-dish-item').first().click();
      assert.equal(await second.getByLabel('Titular de escena').inputValue(),restaurant.first);
      assert.equal(await second.getByLabel('Color de escena').inputValue(),restaurant.firstColor);
      await frame.locator('.dc-word').filter({hasText:restaurant.first}).first().waitFor({state:'attached'});
      if(evidence){
        await frame.locator('#signature').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        await second.locator('#dish-menu-orbit').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await second.mouse.move(8,8);
        await second.screenshot({path:join(evidence,restaurant.slug + '-studio.png')});
      }
      await second.locator('.studio-nav [data-panel="project"]').click();
    }
    await second.getByRole('button', {name:'Publicar en Preview'}).click();
    await second.getByRole('link', {name:'Abrir versión publicada'}).click();
    await second.waitForURL(/restaurantPublication=/);
    await rendered(second, name, motion);
    await second.waitForFunction(() => {
      const img = document.querySelector('#orbit-stage img');
      return img?.src.startsWith('blob:') && img.complete && img.naturalWidth > 0;
    });
    const bytes = await second.locator('#orbit-stage img').first().evaluate(async img =>
      Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer())));
    assert.deepEqual(Buffer.from(bytes), images.get(name));
    assert.equal(await second.locator('.topbar .studio-open').isVisible(), false);
    if(menuOrbit){
      const publicationUrl = second.url();
      await reviewPublication(publicationUrl,restaurant,{width:1440,height:900},'desktop');
      await reviewPublication(publicationUrl,restaurant,{width:390,height:844},'mobile');
    }
    await second.goto(url + '/?cloud=1', {waitUntil:'domcontentloaded'});
    await second.getByRole('link', {name, exact:true}).waitFor();
  }
  if(menuOrbit){
    const local = await session();
    await local.goto(url,{waitUntil:'domcontentloaded'});
    await studio(local,'motion');
    await local.locator('#motion-orbital-style').selectOption('menu-orbit');
    await local.locator('.studio-nav [data-panel="dishes"]').click();
    await editScene(local,0,'Luz de brasa','#674033');
    await local.reload({waitUntil:'domcontentloaded'});
    await rendered(local,'LÚMINA','menu-orbit');
    await sceneAt(local,0,'Luz de brasa','#674033');
  }
  assert.equal(publications.size, 2);
  assert.deepEqual(errors, []);
  console.log('RESTAURANT_CLOUD_PREVIEW_PASS (local protocol simulation)',menuOrbit ? 'menu-orbit' : 'baseline');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
