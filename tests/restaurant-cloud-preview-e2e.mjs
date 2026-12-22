import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const {server, url} = await startServer(0);
const projects = new Map(), publications = new Map(), objects = new Map();
const errors = [];
const require = createRequire(import.meta.url);
const integratedModules = [
  {panel:'oven-journey', key:'ovenJourney', control:'Publicar «Del obrador al horno»'},
  {panel:'doner-journey', key:'doner', control:'Publicar «Del asador al rollo»'}
];
const images = new Map(await Promise.all(['LÚMINA', 'MAREA'].map(async (name, index) => [
  name, await readFile(new URL('../assets/platform/marea/dish-0' + (index + 1) + '.webp', import.meta.url))
])));
let browser;

async function session() {
  const context = await browser.newContext();
  await context.route('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/*.js', route => {
    const file = new URL(route.request().url()).pathname.split('/').pop();
    return route.fulfill({path:require.resolve('gsap/dist/' + file),contentType:'text/javascript'});
  });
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
      return ok({user:{id:'test-editor'}, access_token:'test-session', expires_at:Date.now()/1000 + 3600});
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
    if (pathname === '/rest/v1/restaurant_reservations') return ok([]);   /* M17: libro de reservas vacío */
    if (pathname.startsWith('/rest/v1/restaurant_qr_') || pathname === '/rest/v1/restaurant_table_calls') {    /* QR y avisos de mesa (M03, M08): aún sin mesas */
      assert.equal(method, 'GET');
      return ok([]);
    }
    if (pathname.startsWith('/rest/v1/restaurant_waitlist')) return ok([]);   /* C05: lista de espera vacía */
    if (pathname === '/rest/v1/connect_accounts') return ok([]);   /* cobros de pedidos: aún sin conectar */
    if (pathname === '/rest/v1/billing_restaurants') {          /* plan del restaurante: aún sin contratar */
      assert.equal(method, 'GET');
      return ok([]);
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
  await page.getByRole('button', {name:'Nuevo restaurante · plantilla LÚMINA'}).waitFor();
}

async function studio(page, panel) {
  await page.locator('.topbar .studio-open').click();
  await page.locator('.studio-nav [data-panel="' + panel + '"]').click();
}

async function rendered(page, name, motion) {
  await page.waitForFunction(([expectedName, expectedMotion]) =>
    window.RestaurantStudioConfig?.get('brand.name') === expectedName &&
    document.documentElement.dataset.orbitalMotion === expectedMotion &&
    (expectedMotion !== 'depth-carousel' || document.documentElement.dataset.depthCarousel === 'ready'), [name, motion]);
}

try {
  const executablePath = process.env.RESTAURANT_CHROMIUM;
  browser = await chromium.launch({executablePath});
  const first = await session();
  await login(first);
  /* M01 · aviso de plantilla: datos propios → sin aviso; un dato de MAREA, también en una traducción → aviso */
  const own = {brand:{name:'Casa Ficticia'}, visit:{address:'Calle Ficticia 1', service:'13:00 — 16:00', contact:'hola@ejemplo.invalid'}};
  assert.deepEqual(await first.evaluate(c => window.RestaurantCloudPreview.templateLeftovers(c), own), []);
  const mixed = {...own, visit:{...own.visit, contact:'hola@marea.demo'},
    i18n:{en:{chef:{quote:''}}}};
  mixed.i18n.en.chef.quote = await first.evaluate(() => window.RestaurantDefaults.i18n.en.chef.quote);
  const hits = await first.evaluate(c => window.RestaurantCloudPreview.templateLeftovers(c), mixed);
  assert.deepEqual(hits.map(h => h.template + ':' + h.label).sort(), ['LÚMINA:Cita del chef (EN)', 'MAREA:Contacto']);
  for (const [name, motion] of [['LÚMINA', 'depth-carousel'], ['MAREA', 'elegant']]) {
    /* esperar a un restaurante NUEVO: tras LÚMINA la URL ya tiene restaurant=… y leer al instante daba sus fotos */
    const before = new URL(first.url()).searchParams.get('restaurant');
    await first.getByRole('button', {name:'Nuevo restaurante · plantilla ' + name}).click();
    await first.waitForURL(u => { const id = new URL(u).searchParams.get('restaurant'); return !!id && id !== before; });
    if (name === 'MAREA') {
      /* «Crear MAREA» ya no deja vacías portada, origen, ambiente y chef: usa fotos propias de MAREA.
         Esperar a que la configuración cargada sea la de MAREA: con la URL nueva, el Studio aún podía
         tener las fotos de LÚMINA un instante (fallo intermitente en CI, 21/12). */
      await first.waitForFunction(() => ['hero', 'origin', 'atmosphere', 'chef'].every(slot =>
        /marea/.test(window.RestaurantStudioConfig?.get('media')?.[slot]?.url || '')), null, {timeout:15000}).catch(() => {});
      const media = await first.evaluate(async () => Promise.all(['hero', 'origin', 'atmosphere', 'chef'].map(async slot => {
        const url = window.RestaurantStudioConfig.get('media')?.[slot]?.url || '';
        return {slot, url, ok: !!url && (await fetch(url)).ok};
      })));
      for (const m of media) assert.ok(m.ok && /marea/.test(m.url), `MAREA · imagen base de ${m.slot}: ${m.url || 'vacía'}`);
    }
    await studio(first, 'motion');
    await first.locator('#motion-orbital-style').selectOption(motion);
    if (name === 'LÚMINA') {
      for (const {panel, control} of integratedModules) {
        await first.locator(`.studio-nav [data-panel="${panel}"]`).click();
        await first.getByRole('checkbox', {name:control, exact:true}).check();
      }
    }
    await first.locator('.studio-nav [data-panel="dishes"]').click();
    await first.locator('#dish-media').setInputFiles({name:name + '.webp', mimeType:'image/webp', buffer:images.get(name)});
    await first.waitForFunction(expected => document.querySelector('#studio-status').dataset.state === 'saved' &&
      window.RestaurantStudioConfig.get('dishes')[0].mediaName === expected, name + '.webp');
    const row = [...projects.values()].find(project => project.name === name);
    assert.equal(row.snapshot.motion.orbitalStyle, motion);
    assert.ok(row.snapshot.menu.dishes[0].cloudPath.startsWith(row.id + '/'));
    for (const {key} of integratedModules) {
      assert.equal(row.snapshot.modules[key].enabled, name === 'LÚMINA');
    }
    await first.locator('.studio-nav [data-panel="project"]').click();
    await first.getByRole('button', {name:'Mis restaurantes'}).click();
    await first.getByRole('button', {name:'Nuevo restaurante · plantilla MAREA'}).waitFor();
  }
  assert.equal(objects.size, 2);

  const second = await session();
  await login(second);
  for (const [name, motion] of [['LÚMINA', 'depth-carousel'], ['MAREA', 'elegant']]) {
    await second.locator('a.rs-proj', {has:second.locator('.rs-proj__name', {hasText:new RegExp('^' + name + '$')})}).click();
    await rendered(second, name, motion);
    for (const {key} of integratedModules) {
      await second.waitForFunction(
        ([module, enabled]) => window.RestaurantStudioConfig?.get(`modules.${module}.enabled`) === enabled,
        [key, name === 'LÚMINA']
      );
    }
    await studio(second, 'project');
    const frame = second.frameLocator('#studio-preview-frame');
    await frame.locator('html[data-orbital-motion="' + motion + '"]').waitFor({state:'attached'});
    await second.locator('[data-billing] .rs-bill__badge').filter({hasText:'Sin plan'}).waitFor();
    await second.locator('[data-connect] .rs-bill__badge').filter({hasText:'Sin conectar'}).waitFor();
    assert.equal(await second.getByRole('button', {name:'Conectar con Stripe'}).isVisible(), true);
    assert.equal(await second.locator('[data-qr-tables]').count(), 0, 'QR de mesa dormido: sin interruptor no hay panel');
    /* selector de restaurante en la cabecera: lista los dos, marca el abierto y lleva al otro */
    await second.locator('#studio .rs-switch__btn').click();
    await second.locator('#studio .rs-switch a.rs-proj').nth(1).waitFor();
    assert.equal(await second.locator('#studio .rs-switch a.rs-proj').count(), 2);
    assert.equal(await second.locator('#studio .rs-switch a.rs-proj[aria-current="true"] .rs-proj__name').textContent(), name);
    await second.keyboard.press('Escape');
    assert.equal(await second.getByRole('button', {name:'Empezar 14 días gratis · Pro'}).isVisible(), true);
    /* M01 · aviso de plantilla: el proyecto sigue con los datos inventados de la plantilla */
    const status = second.locator('#restaurant-cloud-actions [role=status]');
    await status.filter({hasText:'siendo de la plantilla ' + name}).waitFor();
    const before = publications.size, messages = [];
    second.once('dialog', dialog => { messages.push(dialog.message()); dialog.dismiss(); });
    await second.getByRole('button', {name:'Publicar la web'}).click();
    await status.filter({hasText:'Publicación cancelada'}).waitFor();
    assert.equal(publications.size, before, 'cancelar el aviso no publica');
    assert.match(messages[0], new RegExp('plantilla ' + name));
    for (const field of ['Nombre del restaurante', 'Dirección', 'Horario', 'Contacto']) assert.ok(messages[0].includes('· ' + field), field);
    second.once('dialog', dialog => dialog.accept());
    await second.getByRole('button', {name:'Publicar la web'}).click();
    await second.getByRole('link', {name:'Abrir versión publicada'}).click();
    await second.waitForURL(/restaurantPublication=/);
    await rendered(second, name, motion);
    if (name === 'LÚMINA') {
      for (const {panel} of integratedModules) {
        await second.locator(`#${panel}`).waitFor({state:'attached'});
      }
    }
    await second.waitForFunction(() => {
      const img = document.querySelector('#orbit-stage img');
      return img?.src.startsWith('blob:') && img.complete && img.naturalWidth > 0;
    });
    const bytes = await second.locator('#orbit-stage img').first().evaluate(async img =>
      Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer())));
    assert.deepEqual(Buffer.from(bytes), images.get(name));
    assert.equal(await second.locator('.topbar .studio-open').isVisible(), false);
    await second.goto(url + '/?cloud=1', {waitUntil:'domcontentloaded'});
    await second.locator('a.rs-proj', {has:second.locator('.rs-proj__name', {hasText:new RegExp('^' + name + '$')})}).waitFor();
  }
  assert.equal(publications.size, 2);
  assert.deepEqual(errors, []);
  console.log('RESTAURANT_CLOUD_PREVIEW_PASS (local protocol simulation)');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
