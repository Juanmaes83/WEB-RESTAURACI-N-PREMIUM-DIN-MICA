/* «Mis fotos» · biblioteca de fotos del restaurante.
   Una sola biblioteca por restaurante (en este navegador, IndexedDB). Cualquier botón «Subir»
   de imagen del Studio abre primero «Elegir de Mis fotos o subir una nueva»: la foto elegida se
   entrega a ese módulo como si se hubiera subido, así los módulos no cambian.
   Las fotos nuevas se reducen a WebP (lado mayor 1600 px). Categorías y texto alternativo. */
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
    t.oncomplete = () => res(out?.result ?? out); t.onerror = () => rej(t.error);
  }); };
  const list = async () => (await tx('readonly', s => s.index('scope').getAll(scope()))).sort((a, b) => b.created - a.created);
  const put = photo => tx('readwrite', s => s.put(photo));
  const remove = id => tx('readwrite', s => s.delete(id));

  function guessCategory(input) {
    const k = Object.keys(input.dataset).join(' ') + ' ' + (input.id || '') + ' ' + (input.className || '');
    if (/pr-photo|producer/i.test(k)) return 'productores';
    if (/cellar|local|visit|reserv/i.test(k)) return 'interior';
    if (/chef|team|equipo/i.test(k)) return 'equipo';
    if (/kitchen|oven|process/i.test(k)) return 'cocina';
    return 'platos';
  }

  async function toWebp(file) {
    if (!/^image\//.test(file.type)) throw new Error('Solo imágenes (JPG, PNG, WebP).');
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h); bmp.close?.();
    const blob = await new Promise(r => c.toBlob(r, 'image/webp', QUALITY));
    if (!blob) throw new Error('No se pudo convertir la foto.');
    return {blob, w, h};
  }

  async function add(file, category = 'platos', alt = '') {
    const {blob, w, h} = await toWebp(file);
    const name = (file.name || 'foto').replace(/\.[^.]+$/, '') + '.webp';
    const photo = {id: crypto.randomUUID(), scope: scope(), category, alt: alt || name.replace(/\.webp$/, '').replace(/[-_]+/g, ' '), name, blob, w, h, created: Date.now()};
    await put(photo); return photo;
  }

  /* entrega la foto al módulo como si el dueño la hubiera subido */
  function deliver(input, photo) {
    const file = new File([photo.blob], photo.name, {type: 'image/webp'});
    const dt = new DataTransfer(); dt.items.add(file);
    input.files = dt.files; input.dataset.photoAlt = photo.alt || '';
    input.dispatchEvent(new Event('input', {bubbles: true}));
    input.dispatchEvent(new Event('change', {bubbles: true}));
  }

  let dlg, urls = [];
  function dialog() {
    if (dlg) return dlg;
    dlg = el('dialog', 'mf-dialog'); dlg.setAttribute('aria-label', 'Mis fotos');
    dlg.innerHTML = `<form method="dialog" class="mf-shell">
      <header class="mf-head"><h3>Mis fotos</h3><button class="mf-close" value="cancel" aria-label="Cerrar">×</button></header>
      <p class="mf-hint"></p>
      <div class="mf-cats" role="tablist"></div>
      <label class="mf-drop" tabindex="0"><strong>Arrastra aquí tus fotos</strong> o <u>elige del dispositivo</u>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-mf-own></label>
      <label class="mf-camera"><span>Hacer una foto</span><input type="file" accept="image/*" capture="environment" hidden data-mf-own></label>
      <p class="mf-status" role="status" aria-live="polite"></p>
      <ul class="mf-grid"></ul>
      <footer class="mf-foot"><button type="button" class="mf-native">Subir desde el ordenador sin guardar en Mis fotos</button></footer>
    </form>`;
    document.body.append(dlg);
    dlg.addEventListener('close', () => { urls.forEach(URL.revokeObjectURL); urls = []; state.target = null; });
    const files = async list => {
      const status = dlg.querySelector('.mf-status'); let last;
      for (const f of list) { status.textContent = 'Guardando ' + f.name + '…'; try { last = await add(f, state.cat === 'todas' ? state.defaultCat : state.cat); } catch (e) { status.textContent = e.message; return; } }
      status.textContent = list.length > 1 ? list.length + ' fotos guardadas.' : 'Foto guardada.';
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
  async function render() {
    const d = dialog(), grid = d.querySelector('.mf-grid'), cats = d.querySelector('.mf-cats');
    d.querySelector('.mf-hint').textContent = state.target ? 'Elige una foto de Mis fotos o sube una nueva.' : 'Todas las fotos de tu restaurante en un sitio. Úsalas en cualquier módulo.';
    d.querySelector('.mf-native').hidden = !state.target;
    const all = await list();
    cats.replaceChildren(...[['todas', 'Todas'], ...CATS].map(([k, label]) => {
      const n = k === 'todas' ? all.length : all.filter(p => p.category === k).length;
      const b = el('button', 'mf-cat', `${label} (${n})`); b.type = 'button'; b.dataset.cat = k;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(state.cat === k));
      b.onclick = () => { state.cat = k; render(); }; return b;
    }));
    urls.forEach(URL.revokeObjectURL); urls = [];
    const shown = state.cat === 'todas' ? all : all.filter(p => p.category === state.cat);
    if (!shown.length) { grid.replaceChildren(el('li', 'mf-empty', all.length ? 'No hay fotos en esta categoría.' : 'Aún no hay fotos. Sube la primera.')); return; }
    grid.replaceChildren(...shown.map(p => {
      const li = el('li', 'mf-item'); li.dataset.photo = p.id;
      const u = URL.createObjectURL(p.blob); urls.push(u);
      const img = el('img'); img.src = u; img.alt = p.alt; img.width = 160; img.height = Math.round(160 * p.h / p.w); img.loading = 'lazy';
      const alt = el('input', 'mf-alt'); alt.value = p.alt; alt.maxLength = 140; alt.setAttribute('aria-label', 'Descripción de la foto (texto alternativo)'); alt.placeholder = 'Qué se ve en la foto';
      alt.onchange = () => { p.alt = alt.value.trim(); img.alt = p.alt; put(p); };
      const cat = el('select', 'mf-move'); cat.setAttribute('aria-label', 'Categoría');
      CATS.forEach(([k, label]) => { const o = el('option', '', label); o.value = k; o.selected = p.category === k; cat.append(o); });
      cat.onchange = () => { p.category = cat.value; put(p).then(render); };
      const row = el('div', 'mf-actions');
      if (state.target) { const use = el('button', 'mf-use', 'Usar esta foto'); use.type = 'button'; use.onclick = () => { const t = state.target; dlg.close(); deliver(t, p); }; row.append(use); }
      const del = el('button', 'mf-del', 'Borrar'); del.type = 'button';
      del.onclick = () => { if (del.dataset.confirm) { remove(p.id).then(render); } else { del.dataset.confirm = '1'; del.textContent = '¿Seguro? Borrar'; } };
      row.append(del);
      li.append(img, alt, cat, row); return li;
    }));
  }

  function open(target = null) {
    state.target = target; state.defaultCat = target ? guessCategory(target) : 'platos';
    state.cat = target ? state.defaultCat : 'todas';
    const d = dialog(); d.querySelector('.mf-status').textContent = '';
    if (!d.open) d.showModal();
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

  window.RestaurantPhotos = {open, list, add, remove, categories: CATS.map(c => c[0])};
})();
