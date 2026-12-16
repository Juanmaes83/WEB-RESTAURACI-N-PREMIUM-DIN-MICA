/* RECORRIDOS COMPLETOS · vídeo + informe de fallos (14/12/2026)

   Cinco restaurantes distintos, cada uno en escritorio (1440) y móvil (390). En los cinco va TODO
   encendido desde la interfaz real del Studio: los escaparates de la carta, Pedido, Reservas, Bebidas,
   Módulos y SEO · GEO. Lo único que cambia entre recorridos es la coreografía de Motion (solo puede
   haber una a la vez) y los platos, que se cogen de la Biblioteca.

   Cada recorrido:
     1. abre la web y el Studio, y recorre las secciones una a una;
     2. Marca y platos (las fotos se ponen desde la pestaña Biblioteca, como lo haría una persona);
     3. Motion: elige la coreografía del restaurante;
     4. en cada sección con «Publicar…» lo marca, y en Módulos marca todos;
     5. guarda, recarga y comprueba que todo sigue encendido;
     6. cierra el Studio y recorre la web pública de arriba abajo; abre la reserva, cambia ES/EN y
        revisa el SEO de la página (título, descripción, datos estructurados).
   Mientras tanto apunta, con su segundo en el vídeo: errores de JS y de consola, peticiones fallidas,
   imágenes rotas, desborde horizontal, pasos lentos (> 3 s) y pasos que no se pudieron hacer.

   Uso:     node tests/record-recorridos-completos.mjs [--solo=pizzeria] [--sin-movil]
   Salida:  output/recorridos/<restaurante>-<pantalla>.webm, informe.json e index.html (con los vídeos)
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'output', 'recorridos');
fs.mkdirSync(OUT, {recursive: true});
const ARG = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const CAT = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'biblioteca', 'catalogo.json'), 'utf8')).familias;
const pick = (fam, names) => names.map(n => {
  const it = (CAT[fam] || []).find(x => x.file.split('/').pop().startsWith(n));
  if (!it) throw new Error(`Biblioteca: no hay «${n}» en ${fam}`);
  return {fam, file: it.file, name: it.es};
});

const RESTAURANTES = [
  {id: 'lumina', nombre: 'LÚMINA', motion: 'depth-carousel', accent: '#d8ff4f',
   platos: [...pick('motor-anchor-scenes', ['scene-01', 'scene-02', 'scene-03']), ...pick('tapas', ['gambas-ajillo', 'pulpo-gallega', 'croquetas-jamon'])]},
  {id: 'marea', nombre: 'MAREA', motion: 'half-orbit', accent: '#e8d8b7',
   platos: [...pick('motor-marea', ['gamba-blanca', 'arroz-sepia', 'limon-almendra']), ...pick('motor-menu-wall', ['almejas.webp', 'pulpo.webp', 'calamar.webp'])]},
  {id: 'pizzeria', nombre: 'FORNO DEMO', motion: 'pizza-slice-orbit', accent: '#e0542f',
   platos: pick('motor-pizza-motion', ['margarita', 'diavola', 'quattro-formaggi', 'carbonara', 'prosciutto-funghi', 'verduras'])},
  {id: 'kebab', nombre: 'ANATOLIA DEMO', motion: 'urban', accent: '#2f8f9e',
   platos: [...pick('motor-kebab', ['durum-cerrado', 'pita-cerrada']), ...pick('arabe-turca', ['hummus', 'falafel', 'lahmacun', 'kebab-adana'])]},
  {id: 'obrador', nombre: 'OBRADOR DEMO', motion: 'chromatic-ingredient-wipe', accent: '#c9773a',
   platos: [...pick('motor-oven-journey', ['croissant-horneado', 'pan-horneado', 'lasana-horneado']), ...pick('pasteleria', ['tarta-sacher', 'tarta-queso-vasca', 'tarta-fresas'])]},
].filter(r => !ARG.solo || r.id === ARG.solo);
const PANTALLAS = [{id: 'escritorio', viewport: {width: 1440, height: 900}, mobile: false},
                   {id: 'movil', viewport: {width: 390, height: 844}, mobile: true}].filter(p => !(ARG['sin-movil'] && p.mobile));

const {server, url: BASE} = await startServer(0);
const browser = await chromium.launch({executablePath: process.env.RESTAURANT_CHROMIUM});
const informe = [];

async function recorrido(r, pant, config) {
  const tmp = fs.mkdtempSync(path.join(OUT, '.rec-'));
  const ctx = await browser.newContext({viewport: pant.viewport, isMobile: pant.mobile, hasTouch: pant.mobile,
    deviceScaleFactor: 1, recordVideo: {dir: tmp, size: pant.viewport}});
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const t0 = Date.now();
  const seg = () => +((Date.now() - t0) / 1000).toFixed(1);
  const problemas = [], pasos = [];
  const fallo = (tipo, detalle) => problemas.push({t: seg(), tipo, detalle: String(detalle).slice(0, 300)});
  page.on('pageerror', e => fallo('error JS', e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) fallo('consola', m.text()); });
  page.on('requestfailed', q => { if (!/favicon|fonts\.g/.test(q.url())) fallo('petición fallida', `${q.failure()?.errorText} ${q.url().replace(BASE, '')}`); });
  page.on('response', s => { if (s.status() >= 400 && !/favicon/.test(s.url())) fallo(`HTTP ${s.status()}`, s.url().replace(BASE, '')); });

  async function paso(nombre, fn) {
    const a = Date.now();
    try { const res = await fn(); const ms = Date.now() - a; pasos.push({t: seg(), paso: nombre, ok: true, ms, res});
      if (ms > 3000 && !/recorrer la web/.test(nombre)) fallo('lento', `${nombre}: ${(ms / 1000).toFixed(1)} s`); }
    catch (e) { pasos.push({t: seg(), paso: nombre, ok: false, ms: Date.now() - a}); fallo('bloqueo', `${nombre}: ${e.message.split('\n')[0]}`); }
  }
  const C = (expr, arg) => page.evaluate(expr, arg);
  const tab = async panel => {
    const nav = page.locator(`.studio-nav [data-panel="${panel}"]`);
    await nav.scrollIntoViewIfNeeded();
    await nav.click();
    await page.waitForTimeout(350);
  };

  await paso('abrir la web', async () => {
    await page.goto(`${BASE}/`, {waitUntil: 'load'});
    await page.waitForFunction(() => window.RestaurantStudioConfig?.get, null, {timeout: 30000});
    await page.waitForTimeout(1200);
  });
  const KEYS = ['brand', 'hero', 'dishes', 'motion', 'modules', 'anatomy', 'beverages', 'seo'];
  const publicados = [], sinPublicar = [];
  let paneles = [];
  if (pant.mobile) {
    /* en móvil el Studio no se ofrece (styles-mobile-first.css): el dueño lo configura en escritorio
       y aquí se visita en el teléfono el mismo restaurante, ya guardado */
    await paso('cargar el restaurante configurado en escritorio', async () => {
      if (!config) throw new Error('no hay configuración de escritorio');
      await C(({config, KEYS}) => { const S = window.RestaurantStudioConfig; for (const k of KEYS) if (config[k] !== undefined) S.set(k, config[k]); }, {config, KEYS});
      for (const [k, v] of Object.entries(config.modules || {})) if (v?.enabled === true) publicados.push(`modules.${k}.enabled`);
      if (config.anatomy?.enabled) publicados.push('anatomy.enabled');
      if (config.beverages?.enabled) publicados.push('beverages.enabled');
    });
  } else {
  await paso('abrir el Studio', async () => {
    await page.getByRole('button', {name: 'Studio', exact: true}).first().click();
    await page.locator('.studio-nav [data-panel]').first().waitFor({timeout: 10000});
  });
  /* el Studio va añadiendo secciones a la barra según cargan sus scripts: se espera a que deje de crecer */
  await paso('esperar todas las secciones del Studio', async () => {
    let prev = -1;
    for (let i = 0; i < 40; i++) {
      paneles = await C(() => [...document.querySelectorAll('.studio-nav [data-panel]')].map(b => ({id: b.dataset.panel, nombre: b.textContent.trim()})));
      if (paneles.length === prev && paneles.length >= 30) break;
      prev = paneles.length; await page.waitForTimeout(500);
    }
    if (paneles.length < 30) throw new Error(`solo ${paneles.length} secciones en el Studio`);
    return `${paneles.length} secciones`;
  });

  await paso('Marca: nombre y color', async () => {
    await tab('brand');
    await C(r => { const S = window.RestaurantStudioConfig;
      S.set('brand', {...S.get('brand'), name: r.nombre, logoText: r.nombre, accent: r.accent});
      S.set('hero', {...S.get('hero'), line1: r.nombre}); }, r);
  });
  await paso('Platos desde la Biblioteca', async () => {
    await tab('library');
    const dishes = await C(() => window.RestaurantStudioConfig.get('dishes').length);
    const n = Math.min(dishes, r.platos.length);
    for (let k = 0; k < n; k++) {
      const p = r.platos[k];
      await page.locator(`.sg-filter[data-sg-family="${p.fam}"]`).click();
      await page.locator(`.sg-shot[data-sg-image="${p.file}"]`).click();
      await page.locator('select[data-sg-dish]').selectOption(String(k));
    }
    await C(({platos, n}) => { const S = window.RestaurantStudioConfig;
      S.set('dishes', S.get('dishes').map((d, k) => k < n ? {...d, name: platos[k].name} : d)); }, {platos: r.platos, n});
    const ok = await C(({platos, n}) => window.RestaurantStudioConfig.get('dishes').slice(0, n).every((d, k) => d.image === platos[k].file), {platos: r.platos, n});
    if (!ok) throw new Error('las fotos elegidas no quedaron en los platos');
    return `${n} platos`;
  });
  await paso(`Motion: ${r.motion}`, async () => {
    await tab('motion');
    await page.locator('#motion-orbital-style').selectOption(r.motion);
    await page.waitForTimeout(600);
  });

  for (const p of paneles) {
    if (['gallery', 'library', 'brand', 'dishes', 'motion', 'project'].includes(p.id)) continue;
    await paso(`Sección ${p.nombre}`, async () => {
      await tab(p.id);
      const boxes = await page.locator('#studio input[type=checkbox]').evaluateAll(list => list
        .map((i, n) => ({n, vis: !!i.offsetParent, checked: i.checked,
          path: Object.values(i.dataset).find(v => /(^|\.)enabled$/.test(v) && v.split('.').length <= 3) || ''}))
        .filter(x => x.vis && x.path && !/dataforseo|sound|drinks/i.test(x.path)));
      const objetivo = p.id === 'modules' ? boxes : boxes.slice(0, 1);
      for (const b of objetivo) {
        const box = page.locator('#studio input[type=checkbox]').nth(b.n);
        /* como una persona: se pulsa la etiqueta (algunas casillas son invisibles, 0×0, con estilo propio) */
        if (!b.checked) {
          const card = box.locator('xpath=ancestor::details[1]');
          if (await card.count() && !(await card.evaluate(d => d.open))) await card.locator('summary').first().click();
          const label = box.locator('xpath=ancestor::label[1]');
          if (await label.count()) await label.click(); else await box.check({force: true});
          await page.waitForTimeout(150);
          if (!(await box.isChecked())) throw new Error(`«${b.path}» no se enciende al pulsarlo`);
        }
        publicados.push(b.path);
      }
      if (!objetivo.length) sinPublicar.push(p.nombre);
      return objetivo.map(b => b.path).join(', ') || 'sin interruptor «Publicar»';
    });
  }

  }

  let estado = {}, finalConfig = null;
  await paso('guardar y recargar', async () => {
    await C(() => window.RestaurantStudioConfig.flush?.());
    await page.waitForTimeout(800);
    await page.reload({waitUntil: 'load'});
    await page.waitForFunction(() => window.RestaurantStudioConfig?.get, null, {timeout: 30000});
    await page.waitForTimeout(1500);
    estado = await C(paths => { const S = window.RestaurantStudioConfig;
      const get = p => p.split('.').reduce((o, k) => o?.[k], {modules: S.get('modules'), anatomy: S.get('anatomy'), beverages: S.get('beverages'), seo: S.get('seo')});
      return {motion: S.get('motion')?.orbitalStyle, apagados: paths.filter(p => get(p) !== true), nombre: S.get('brand')?.name}; }, publicados);
    if (estado.motion !== r.motion) throw new Error(`Motion tras recargar: ${estado.motion}`);
    if (estado.apagados.length) throw new Error(`se apagaron al recargar: ${estado.apagados.join(', ')}`);
    finalConfig = await C(KEYS => Object.fromEntries(KEYS.map(k => [k, window.RestaurantStudioConfig.get(k)])), KEYS);
    if (estado.nombre !== r.nombre) throw new Error(`la marca no se guardó: ${estado.nombre}`);
  });
  await paso('cerrar el Studio', async () => {
    const close = page.locator('#studio-close');
    if (!pant.mobile && await close.isVisible()) await close.click();
    await page.waitForTimeout(500);
  });

  const secciones = [];
  await paso('recorrer la web pública', async () => {
    const alto = await C(() => document.documentElement.scrollHeight);
    const pasoPx = Math.round(pant.viewport.height * 0.6);
    for (let y = 0; y < alto + pant.viewport.height; y += pasoPx) {
      await C(y => window.scrollTo({top: y, behavior: 'instant'}), y);
      await page.waitForTimeout(450);
      const v = await C(() => {
        const rotas = [...document.images].filter(i => { const b = i.getBoundingClientRect();
          return b.bottom > 0 && b.top < innerHeight && b.width > 4 && i.complete && i.naturalWidth === 0 && i.src; }).map(i => i.src.split('/').slice(-2).join('/'));
        return {rotas, ancho: document.documentElement.scrollWidth - innerWidth};
      });
      v.rotas.forEach(s => fallo('imagen rota', s));
      if (v.ancho > 2) fallo('desborde horizontal', `${v.ancho}px a la altura ${y}`);
      if (y > 40000) break;
    }
    const s = await C(() => [...document.querySelectorAll('main > section, main > div > section, body > section')]
      .map(e => ({id: e.id || e.className.toString().split(' ')[0] || e.tagName, alto: Math.round(e.getBoundingClientRect().height)})));
    secciones.push(...s);
    s.filter(x => x.alto === 0).forEach(x => fallo('sección vacía', x.id));
    return `${s.length} secciones, ${alto}px`;
  });
  await paso('abrir la reserva', async () => {
    await C(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await page.getByRole('button', {name: /^Reservar$/}).first().click();
    await page.waitForTimeout(1200);
    const abierta = await C(() => !!document.querySelector('dialog[open], [role=dialog]:not([hidden]), .is-open'));
    if (!abierta) throw new Error('el botón Reservar no abre nada');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  });
  await paso('cambiar a EN y volver a ES', async () => {
    const before = await C(() => document.querySelector('h1')?.textContent);
    await page.getByRole('button', {name: 'EN', exact: true}).first().click();
    await page.waitForTimeout(900);
    const lang = await C(() => document.documentElement.lang);
    await page.getByRole('button', {name: 'ES', exact: true}).first().click();
    await page.waitForTimeout(600);
    if (!/^en/.test(lang)) throw new Error(`lang tras pulsar EN: ${lang} (h1 antes: ${before})`);
  });
  let seo = {};
  await paso('SEO de la página', async () => {
    seo = await C(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent)['@type'] || 'ok'; } catch { return 'JSON roto'; } });
      return {title: document.title, description: document.querySelector('meta[name=description]')?.content || '',
              canonical: document.querySelector('link[rel=canonical]')?.href || '', ld,
              og: document.querySelector('meta[property="og:title"]')?.content || ''};
    });
    if (!seo.title) fallo('SEO', 'sin <title>');
    if (!seo.description) fallo('SEO', 'sin meta description');
    if (!seo.ld.length) fallo('SEO', 'sin datos estructurados (JSON-LD)');
    if (seo.ld.includes('JSON roto')) fallo('SEO', 'JSON-LD que no se puede leer');
    if (!seo.title.includes(r.nombre)) fallo('SEO', `el título no lleva la marca: «${seo.title}»`);
    if (seo.og && !seo.og.includes(r.nombre)) fallo('SEO', `og:title no lleva la marca: «${seo.og}»`);
  });

  await page.waitForTimeout(800);
  const video = page.video();
  await ctx.close();
  const nombre = `${r.id}-${pant.id}.webm`;
  fs.renameSync(await video.path(), path.join(OUT, nombre));
  fs.rmSync(tmp, {recursive: true, force: true});
  const res = {restaurante: r.nombre, id: r.id, pantalla: pant.id, motion: r.motion, video: nombre, duracion: seg(),
    publicados: [...new Set(publicados)], sinPublicar, config: undefined, secciones: secciones.length, seo, pasos, problemas};
  console.log(`${r.id}/${pant.id}: ${res.publicados.length} interruptores · ${pasos.filter(p => !p.ok).length} bloqueos · ${problemas.length} problemas · ${res.duracion}s`);
  return {res, finalConfig};
}

try {
  for (const r of RESTAURANTES) {
    let cfg = null;
    for (const p of PANTALLAS) { const {res, finalConfig} = await recorrido(r, p, cfg); informe.push(res); if (!p.mobile) cfg = finalConfig; }
  }
} finally {
  await browser.close();
  server.close();
}

fs.writeFileSync(path.join(OUT, 'informe.json'), JSON.stringify(informe, null, 1));
const esc = s => String(s).replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
const html = `<!doctype html><meta charset="utf-8"><title>Recorridos completos</title>
<style>body{font:15px system-ui;margin:24px;background:#f4f1ea;color:#161513}h2{margin-top:40px}video{width:100%;max-width:960px;background:#000}
table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #ccc;padding:4px 8px;text-align:left;vertical-align:top}.ok{color:#2c7a3f}.ko{color:#b3261e}</style>
<h1>Recorridos completos · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}</h1>
<p>Todo encendido en los cinco; cambia solo Motion. Pulsa un segundo para saltar a ese punto del vídeo.</p>
<table><tr><th>Restaurante</th><th>Pantalla</th><th>Motion</th><th>Interruptores</th><th>Bloqueos</th><th>Problemas</th></tr>
${informe.map(x => `<tr><td><a href="#${x.id}-${x.pantalla}">${esc(x.restaurante)}</a></td><td>${x.pantalla}</td><td>${x.motion}</td><td>${x.publicados.length}</td>
<td class="${x.pasos.some(p => !p.ok) ? 'ko' : 'ok'}">${x.pasos.filter(p => !p.ok).length}</td><td class="${x.problemas.length ? 'ko' : 'ok'}">${x.problemas.length}</td></tr>`).join('')}</table>
${informe.map(x => `<h2 id="${x.id}-${x.pantalla}">${esc(x.restaurante)} · ${x.pantalla} · ${x.motion}</h2>
<video id="v-${x.id}-${x.pantalla}" src="${x.video}" controls preload="metadata"></video>
<table><tr><th>s</th><th>Problema</th><th>Detalle</th></tr>${x.problemas.map(p => `<tr><td><a href="#" onclick="var v=document.getElementById('v-${x.id}-${x.pantalla}');v.currentTime=${p.t};v.play();return false">${p.t}</a></td><td>${esc(p.tipo)}</td><td>${esc(p.detalle)}</td></tr>`).join('') || '<tr><td colspan=3 class="ok">Sin problemas</td></tr>'}</table>
<details><summary>Pasos (${x.pasos.length})</summary><table>${x.pasos.map(p => `<tr><td>${p.t}</td><td class="${p.ok ? 'ok' : 'ko'}">${p.ok ? '✓' : '✗'}</td><td>${esc(p.paso)}</td><td>${p.ms} ms</td><td>${esc(p.res ?? '')}</td></tr>`).join('')}</table></details>`).join('')}`;
fs.writeFileSync(path.join(OUT, 'index.html'), html);
const total = informe.reduce((n, x) => n + x.problemas.length, 0), bloq = informe.reduce((n, x) => n + x.pasos.filter(p => !p.ok).length, 0);
console.log(`RECORRIDOS: ${informe.length} vídeos · ${bloq} bloqueos · ${total} problemas · ${path.relative(ROOT, path.join(OUT, 'index.html'))}`);
