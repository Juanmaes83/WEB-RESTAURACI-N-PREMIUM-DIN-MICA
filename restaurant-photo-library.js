/* «Mis fotos» · biblioteca de fotos del restaurante.
   Una sola biblioteca por restaurante (en este navegador, IndexedDB). Cualquier botón «Subir»
   de imagen del Studio abre primero «Elegir de Mis fotos o subir una nueva»: la foto elegida se
   entrega a ese módulo como si se hubiera subido, así los módulos no cambian.
   Las fotos nuevas se reducen a WebP (lado mayor 1600 px). Categorías y texto alternativo.
   En la cuenta (29/12/2026, dormido): studio-fotos-nube.mjs se conecta con conecta() y la pone al día en todos los aparatos. */
(() => {
  'use strict';
  if (window.RestaurantPhotos) return;
  const CATS = [['platos','Platos'],['cocina','Cocina'],['interior','Interior'],['exterior','Exterior'],['equipo','Equipo'],['productores','Productores']];
  const MAX = 1600, QUALITY = 0.85, DB = 'restaurant-photos', STORE = 'photos';
  const scope = () => new URLSearchParams(location.search).get('restaurant') || 'local';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  let dbp;
  const db = () => dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, {keyPath: 'id'}).createIndex('scope', 'scope');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => {
    const t = d.transaction(STORE, mode), s = t.objectStore(STORE); const out = fn(s);
    t.oncomplete = () => res(out?.result ?? out); t.onerror = t.onabort = () => rej(t.error);
  }); };
  /* todo lo de este restaurante, también lo quitado que aún no ha llegado a la cuenta */
  const entera = p => p?.bytes ? {...p, blob: new Blob([p.bytes], {type: p.tipo}), bytes: undefined} : p;
  const todo = async () => (await tx('readonly', s => s.index('scope').getAll(scope()))).map(entera);
  const list = async () => (await todo()).filter(p => !p.borrada).sort((a, b) => b.created - a.created);
  const guarda = photo => tx('readwrite', s => s.put(photo));
  /* algunos Safari no dejan guardar archivos (navegación privada): entonces se guardan sus bytes, y al leer vuelve a ser la foto */
  const put = photo => guarda(photo).catch(async () => guarda({...photo, blob: undefined, bytes: await photo.blob.arrayBuffer(), tipo: photo.blob.type}));
  let nube = null, nubeDice = null;
  const cambia = async photo => { if (nube) photo.sucia = 1; await put(photo); nube?.cambia(); };
  /* leer y escribir en un solo paso: si la foto se borra o cambia a la vez que termina de subir, no se pierde ni vuelve. fn devuelve la foto nueva, null para quitarla o nada para dejarla */
  const toca = (id, fn) => { let v; return tx('readwrite', s => { const q = s.get(id); q.onsuccess = () => { if (q.result?.scope !== scope()) return; v = fn(q.result); if (v === null) s.delete(id); else if (v) s.put(v); }; }).then(() => v); };
  /* con la cuenta conectada, primero se marca: así se quita también de los demás aparatos aunque ahora no haya conexión */
  const remove = async id => { if (await toca(id, p => nube && p.nube ? {...p, borrada: 1} : null)) nube.cambia(); };
  /* los textos siguen al idioma del Studio si la plataforma lo tiene cargado */
  const t = (s, v) => window.RestaurantIdiomas ? window.RestaurantIdiomas.t(s, v) : s.replace(/\{(\w+)\}/g, (m, k) => v && k in v ? v[k] : m);

  function guessCategory(input) {
    const k = Object.keys(input.dataset).join(' ') + ' ' + (input.id || '') + ' ' + (input.className || '');
    if (/pr-photo|producer/i.test(k)) return 'productores';
    if (/cellar|local|visit|reserv/i.test(k)) return 'interior';
    if (/chef|team|equipo/i.test(k)) return 'equipo';
    if (/kitchen|oven|process/i.test(k)) return 'cocina';
    return 'platos';
  }

  async function toWebp(file) {
    if (!/^image\//.test(file.type)) throw new Error(t('Solo imágenes (JPG, PNG, WebP).'));
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h); bmp.close?.();
    let blob = await new Promise(r => c.toBlob(r, 'image/webp', QUALITY));
    /* Safari no crea WebP y devuelve un PNG enorme: una foto sin transparencias va en JPEG */
    if (blob && blob.type !== 'image/webp' && file.type === 'image/jpeg') blob = await new Promise(r => c.toBlob(r, 'image/jpeg', QUALITY)) || blob;
    if (!blob) throw new Error(t('No se pudo convertir la foto.'));
    return {blob, w, h};
  }

  async function add(file, category = 'platos', alt = '') {
    const {blob, w, h} = await toWebp(file);
    const base = (file.name || 'foto').replace(/\.[^.]+$/, ''), name = base + '.' + (blob.type.split('/')[1] || 'webp').replace('jpeg', 'jpg');
    const photo = {id: crypto.randomUUID(), scope: scope(), category, alt: alt || base.replace(/[-_]+/g, ' '), name, blob, w, h, created: Date.now()};
    await put(photo); nube?.cambia(); return photo;
  }

  /* entrega la foto al módulo como si el dueño la hubiera subido */
  function deliver(input, photo) {
    const file = new File([photo.blob], photo.name, {type: photo.blob.type || 'image/webp'});
    const dt = new DataTransfer(); dt.items.add(file);
    input.files = dt.files; input.dataset.photoAlt = photo.alt || '';
    input.dispatchEvent(new Event('input', {bubbles: true}));
    input.dispatchEvent(new Event('change', {bubbles: true}));
  }

  let dlg, urls = [], habla = '';
  function dialog() {
    const idioma = window.RestaurantIdiomas?.lang() || 'es';
    if (dlg && (dlg.open || habla === idioma)) return dlg;
    dlg?.remove(); habla = idioma;
    dlg = el('dialog', 'mf-dialog'); dlg.setAttribute('aria-label', t('Mis fotos'));
    dlg.innerHTML = `<form method="dialog" class="mf-shell">
      <header class="mf-head"><h3>${t('Mis fotos')}</h3><button class="mf-close" value="cancel" aria-label="${t('Cerrar')}">×</button></header>
      <p class="mf-hint"></p>
      <div class="mf-cats" role="tablist"></div>
      <label class="mf-drop" tabindex="0"><strong>${t('Arrastra aquí tus fotos')}</strong> ${t('o')} <u>${t('elige del dispositivo')}</u>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-mf-own></label>
      <label class="mf-camera"><span>${t('Hacer una foto')}</span><input type="file" accept="image/*" capture="environment" hidden data-mf-own></label>
      <p class="mf-status" role="status" aria-live="polite"></p>
      <ul class="mf-grid"></ul>
      <footer class="mf-foot"><button type="button" class="mf-native">${t('Subir desde el ordenador sin guardar en Mis fotos')}</button></footer>
    </form>`;
    document.body.append(dlg);
    dlg.addEventListener('close', () => { urls.forEach(URL.revokeObjectURL); urls = []; state.target = null; });
    const files = async list => {
      const status = dlg.querySelector('.mf-status'); let last;
      for (const f of list) { status.textContent = t('Guardando {n}…', {n: f.name}); try { last = await add(f, state.cat === 'todas' ? state.defaultCat : state.cat); } catch (e) { status.textContent = e.message; return; } }
      status.textContent = list.length > 1 ? t('{n} fotos guardadas.', {n: list.length}) : t('Foto guardada.');
      if (state.target && last && list.length === 1) { const t = state.target; dlg.close(); deliver(t, last); return; }
      render();
    };
    dlg.querySelectorAll('input[data-mf-own]').forEach(i => i.addEventListener('change', () => { if (i.files.length) files([...i.files]); i.value = ''; }));
    const drop = dlg.querySelector('.mf-drop');
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('is-over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('is-over'); const fl = [...(e.dataTransfer?.files || [])].filter(f => /^image\//.test(f.type)); if (fl.length) files(fl); });
    drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop.querySelector('input').click(); } });
    dlg.querySelector('.mf-native').addEventListener('click', () => { const t = state.target; dlg.close(); if (t) { delete t.dataset.photoAlt; t.dataset.mfBypass = '1'; t.click(); } });
    return dlg;
  }

  const state = {cat: 'todas', target: null, defaultCat: 'platos'};
  /* sigue: la lista se repinta sola. Lo que ya pedía «¿Seguro?» lo sigue pidiendo (Safari no pone el foco en el botón pulsado) */
  async function render(sigue) {
    const d = dialog(), grid = d.querySelector('.mf-grid'), cats = d.querySelector('.mf-cats');
    d.querySelector('.mf-hint').textContent = t(state.target ? 'Elige una foto de Mis fotos o sube una nueva.' : 'Todas las fotos de tu restaurante en un sitio. Úsalas en cualquier módulo.');
    d.querySelector('.mf-native').hidden = !state.target;
    const all = await list();
    cats.replaceChildren(...[['todas', 'Todas'], ...CATS].map(([k, label]) => {
      const n = k === 'todas' ? all.length : all.filter(p => p.category === k).length;
      const b = el('button', 'mf-cat', `${t(label)} (${n})`); b.type = 'button'; b.dataset.cat = k;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(state.cat === k));
      b.onclick = () => { state.cat = k; render(); }; return b;
    }));
    urls.forEach(URL.revokeObjectURL); urls = [];
    const shown = state.cat === 'todas' ? all : all.filter(p => p.category === state.cat);
    if (!shown.length) { grid.replaceChildren(el('li', 'mf-empty', t(all.length ? 'No hay fotos en esta categoría.' : 'Aún no hay fotos. Sube la primera.'))); return; }
    const seguras = new Set(sigue === true ? [...grid.querySelectorAll('.mf-del[data-confirm]')].map(b => b.closest('li').dataset.photo) : []);
    grid.replaceChildren(...shown.map(p => {
      const li = el('li', 'mf-item'); li.dataset.photo = p.id;
      const u = URL.createObjectURL(p.blob); urls.push(u);
      const img = el('img'); img.src = u; img.alt = p.alt; img.width = 160; img.height = Math.round(160 * p.h / p.w); img.loading = 'lazy';
      const alt = el('input', 'mf-alt'); alt.value = p.alt; alt.maxLength = 140; alt.setAttribute('aria-label', t('Descripción de la foto (texto alternativo)')); alt.placeholder = t('Qué se ve en la foto');
      alt.onchange = () => { p.alt = alt.value.trim(); img.alt = p.alt; cambia(p); };
      const cat = el('select', 'mf-move'); cat.setAttribute('aria-label', t('Categoría'));
      CATS.forEach(([k, label]) => { const o = el('option', '', t(label)); o.value = k; o.selected = p.category === k; cat.append(o); });
      cat.onchange = () => { p.category = cat.value; cambia(p).then(render); };
      const row = el('div', 'mf-actions');
      if (state.target) { const use = el('button', 'mf-use', t('Usar esta foto')); use.type = 'button'; use.onclick = () => { const t = state.target; dlg.close(); deliver(t, p); }; row.append(use); }
      const del = el('button', 'mf-del', t('Borrar')); del.type = 'button';
      const pregunta = () => { del.dataset.confirm = '1'; del.textContent = t(nube ? '¿Seguro? Borrar en todos' : '¿Seguro? Borrar'); };
      if (seguras.has(p.id)) pregunta();
      del.onclick = () => { if (del.dataset.confirm) { remove(p.id).then(render); } else pregunta(); };
      row.append(del);
      li.append(img, alt, cat, row); return li;
    }));
  }

  function open(target = null) {
    state.target = target; state.defaultCat = target ? guessCategory(target) : 'platos';
    state.cat = target ? state.defaultCat : 'todas';
    const d = dialog(); d.querySelector('.mf-status').textContent = '';
    /* antes de que se repinte: que no quede ningún «¿Seguro?» de la vez anterior */
    d.querySelectorAll('.mf-del[data-confirm]').forEach(b => { delete b.dataset.confirm; b.textContent = t('Borrar'); });
    /* ni un «Usar esta foto» cuando ya no hay ningún módulo esperándola */
    if (!target) d.querySelectorAll('.mf-use').forEach(b => b.remove());
    if (!d.open) d.showModal();
    pintaNube(); nube?.abre();
    return render();
  }

  /* cualquier botón «Subir» de imagen del Studio pasa primero por Mis fotos */
  const isImageInput = i => i instanceof HTMLInputElement && i.type === 'file' && !i.hasAttribute('data-mf-own')
    && !i.closest('[data-no-library]') && /image/.test(i.accept || '') && !/^video\//.test(i.accept || '');
  document.addEventListener('click', e => {
    const i = e.target;
    if (!isImageInput(i) || !i.closest('#studio, .studio, [data-studio]')) return;
    if (i.dataset.mfBypass) { delete i.dataset.mfBypass; return; }
    e.preventDefault(); e.stopImmediatePropagation(); open(i);
  }, true);

  function mountButton() {
    const intro = document.querySelector('#studio [data-panel="media"] .panel-intro');
    if (!intro || intro.querySelector('.mf-open')) return;
    const b = el('button', 'mf-open', 'Mis fotos'); b.type = 'button'; b.onclick = () => open(); intro.append(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButton); else mountButton();

  /* la ventana abierta cuando cambia el idioma se rehace, con el mismo módulo esperando su foto */
  function enOtroIdioma() {
    if (!dlg || habla === window.RestaurantIdiomas?.lang()) return;
    const vieja = dlg, abierta = dlg.open, target = state.target; dlg = null; vieja.remove();
    if (abierta) open(target);
  }
  /* el estado de la cuenta, en su propia línea; sin cuenta no hay línea */
  let vistas = '';
  function pintaNube() {
    if (!dlg || !nube) return;
    let n = dlg.querySelector('.mf-nube');
    if (!n) { n = el('p', 'mf-nube'); n.setAttribute('role', 'status'); n.append(el('span'), el('button', 'mf-otra')); n.lastChild.type = 'button'; n.lastChild.onclick = () => nube.abre(); dlg.querySelector('.mf-hint').after(n); }
    n.firstChild.textContent = nubeDice ? t(nubeDice.dice, nubeDice.datos) : '';
    n.lastChild.textContent = t('Intentar otra vez'); n.lastChild.hidden = !nubeDice?.fallo; n.hidden = !nubeDice;
  }
  /* si llegan o se van fotos con la ventana abierta, se ven; sin quitar el sitio a quien está escribiendo */
  /* mientras llegan muchas, la lista se repinta como mucho una vez por segundo */
  let vista = 0, luego = 0; const repinta = () => { vista = Date.now(); refresca(); };
  async function refresca() {
    if (!dlg?.open || dlg.querySelector('.mf-grid').contains(document.activeElement)) return;
    const k = JSON.stringify((await list()).map(p => [p.id, p.alt, p.category]));
    if (k !== vistas) { vistas = k; render(true); }
  }
  window.RestaurantPhotos = {open, list, add, remove, categories: CATS.map(c => c[0]), scope,
    almacen: {all: todo, toca, put: p => put({...p, scope: scope()}), remove: id => tx('readwrite', s => s.delete(id))},
    conecta: n => { nube = n; enOtroIdioma(); window.RestaurantIdiomas?.onChange(enOtroIdioma); pintaNube(); }, estado: s => { nubeDice = s; pintaNube(); clearTimeout(luego); const falta = vista + 1000 - Date.now(); if (falta <= 0) repinta(); else luego = setTimeout(repinta, falta); }};
})();
