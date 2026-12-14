import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';

import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Ejecutar con el directorio de trabajo en la copia de #62.
const root = process.cwd();
const require = createRequire(resolve(root, 'tests/restaurant-cloud-preview-e2e.mjs'));
const {chromium} = require('playwright');
const {startServer} = await import(pathToFileURL(resolve(root, 'tests/static-server.mjs')));
const {server, url} = await startServer(0);
const endpoint = process.env.API_URL;
assert.match(endpoint || '', /^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/);
const key = process.env.ANON_KEY || process.env.PUBLISHABLE_KEY;
const admin = process.env.SERVICE_ROLE_KEY;
assert.ok(key && admin);
const password=randomUUID()+randomUUID();
const domain='example.test';
const owner='restaurant-owner-'+randomUUID()+'@'+domain;
const other='restaurant-other-'+randomUUID()+'@'+domain;
const headers={apikey:admin,Authorization:'Bearer '+admin,'Content-Type':'application/json'};
for (const email of [owner,other]) {
 const response=await fetch(endpoint+'/auth/v1/admin/users',{method:'POST',headers,body:JSON.stringify({email,password,email_confirm:true})});
 assert.ok(response.ok,'Auth local admin HTTP '+response.status);
}
const errors = [];
const images = new Map(await Promise.all(['LÚMINA', 'MAREA'].map(async (name, index) => [
  name, await readFile(resolve(root, 'assets/platform/marea/dish-0' + (index + 1) + '.webp'))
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
    route.fulfill({json:{url:endpoint,key}}));
  return page;
}

async function login(page, email=owner) {
  await page.goto(url + '/?cloud=1', {waitUntil:'domcontentloaded'});
  await page.locator('#restaurant-cloud-dialog').getByLabel('Email', {exact:true}).fill(email);
  await page.getByLabel('Contraseña', {exact:true}).fill(password);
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
    (expectedMotion !== 'depth-carousel' || document.documentElement.dataset.depthCarousel === 'ready'), [name, motion]);
}

try {
  const executablePath = process.env.RESTAURANT_CHROMIUM;
  browser = await chromium.launch({executablePath});
  const first = await session();
  await login(first);
  for (const [name, motion] of [['LÚMINA', 'depth-carousel'], ['MAREA', 'elegant']]) {
    await first.getByRole('button', {name:'Crear ' + name}).click();
    await first.waitForURL(/restaurant=[^&]+/);
    await studio(first, 'motion');
    await first.locator('#motion-orbital-style').selectOption(motion);
    await first.locator('.studio-nav [data-panel="dishes"]').click();
    await first.locator('#dish-media').setInputFiles({name:name + '.webp', mimeType:'image/webp', buffer:images.get(name)});
    await first.waitForFunction(expected => document.querySelector('#studio-status').dataset.state === 'saved' &&
      window.RestaurantStudioConfig.get('dishes')[0].mediaName === expected, name + '.webp');
    await first.locator('.studio-nav [data-panel="project"]').click();
    await first.getByRole('button', {name:'Mis restaurantes'}).click();
    await first.getByRole('button', {name:'Crear MAREA'}).waitFor();
  }
  console.log("PASS guardado de dos restaurantes en Supabase local");

  const second = await session();
  await login(second);
  const privateUrls=[];
  for (const [name, motion] of [['LÚMINA', 'depth-carousel'], ['MAREA', 'elegant']]) {
    await second.getByRole('link', {name, exact:true}).click();
    await rendered(second, name, motion);
    await studio(second, 'project');
    const frame = second.frameLocator('#studio-preview-frame');
    await frame.locator('html[data-orbital-motion="' + motion + '"]').waitFor({state:'attached'});
    await second.getByRole('button', {name:'Publicar en Preview'}).click();
    await second.getByRole('link', {name:'Abrir versión publicada'}).click();
    await second.waitForURL(/restaurantPublication=/);
    privateUrls.push(second.url());
    await rendered(second, name, motion);
    await second.waitForFunction(() => {
      const img = document.querySelector('#orbit-stage img');
      return img?.src.startsWith('blob:') && img.complete && img.naturalWidth > 0;
    });
    const bytes = await second.locator('#orbit-stage img').first().evaluate(async img =>
      Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer())));
    assert.deepEqual(Buffer.from(bytes), images.get(name));
    assert.equal(await second.locator('.topbar .studio-open').isVisible(), false);
    await second.goto(url + '/?cloud=1', {waitUntil:'domcontentloaded'});
    await second.getByRole('link', {name, exact:true}).waitFor();
  }
  console.log('PASS recuperación, Storage y publicaciones privadas desde otro perfil');
  const outsider=await session();
  await login(outsider,other);
  assert.equal(await outsider.getByRole('link',{name:'LÚMINA',exact:true}).count(),0);
  assert.equal(await outsider.getByRole('link',{name:'MAREA',exact:true}).count(),0);
  for (const link of privateUrls) {
    await outsider.goto(link);
    await outsider.getByText('Esta cuenta no tiene acceso al restaurante.').waitFor();
  }
  console.log('PASS la segunda cuenta no ve proyectos ni puede abrir enlaces privados');
  assert.deepEqual(errors, []);
  console.log('RESTAURANT_CLOUD_PREVIEW_PASS (Supabase local real)');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
