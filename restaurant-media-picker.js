/* MEDIA PICKER compartido — no es de Memories.

   Auditado antes de escribirlo: en el producto **no existía** ningún selector de Media
   Library reutilizable. El Studio sube media por slots fijos (`hero`, `origin`,
   `atmosphere`, `chef`, y la imagen de cada plato) con un `<input type=file>` por
   destino; no hay forma de ELEGIR un asset ya subido. Memories la necesita, y Beverages
   la necesitará en Fase 3, así que la abstracción es compartida desde el primer día —
   por eso se llama `RestaurantMediaPicker` y no `MemoriesMediaPicker`.

   No guarda nada. Lista lo que hay en la Media Library compartida
   (`RestaurantMedia` → `RestaurantStore`) y devuelve una REFERENCIA lógica.

   Uso:
       const chosen = await RestaurantMediaPicker.open({kind:'image'});   // o 'video', o nada
       // chosen === {ref, kind, name} | null   (null = cancelado)
*/
(() => {
  'use strict';

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  let layer = null, resolveOpen = null, lastFocus = null;

  function close(result) {
    if (!layer) return;
    layer.remove();
    layer = null;
    document.removeEventListener('keydown', onKey, true);
    const done = resolveOpen; resolveOpen = null;
    const focus = lastFocus; lastFocus = null;
    /* el foco vuelve después de que el DOM se asiente, como hace la shell de experiencias */
    if (focus?.isConnected) requestAnimationFrame(() => focus.focus());
    done?.(result || null);
  }

  /* Captura y `stopImmediatePropagation`: el Studio registra su propio Escape en
     captura sobre `document` (`class4-store.js`), y sin esto cerrar el picker cerraría
     también el cajón. Misma lección que Class 22. */
  function onKey(event) {
    if (event.key !== 'Escape' || !layer) return;
    event.stopImmediatePropagation();
    event.preventDefault();
    close(null);
  }

  /* ---------- 12/12/2026 · BIBLIOTECA DEMO ----------
     Además de lo subido, el selector enseña la biblioteca de imágenes DEMO del repositorio
     (`assets/biblioteca/catalogo.json`, Nano Banana 2, procedencia en `_procedencia/`).
     Al elegir una, se COPIA a la Media Library bajo `biblioteca/<id>` y se devuelve su ref,
     como cualquier archivo subido: los motores siguen guardando `ref`, nunca una URL, y no
     hay que tocar ninguno. «Mis archivos» sigue siendo la pestaña de entrada. */
  const CATALOG = 'assets/biblioteca/catalogo.json';
  let catalogPromise = null;
  const catalog = () => catalogPromise ??= fetch(CATALOG)
    .then(r => (r.ok ? r.json() : null)).catch(() => null)
    .then(c => { if (!c) catalogPromise = null; return c; });
  const familyLabel = f => f.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());

  /* los estilos del selector viven en styles-v23.css; si quien lo abre no los cargó, se piden */
  function ensureStyles() {
    if ([...document.styleSheets].some(x => x.href && x.href.split('/').pop().split('?')[0] === 'styles-v23.css')) return;
    if (document.querySelector('link[data-rmp-styles],link[href$="styles-v23.css"]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = 'styles-v23.css'; l.dataset.rmpStyles = '1';
    document.head.append(l);
  }

  async function importFromLibrary(it) {
    const res = await fetch(it.file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const ref = `biblioteca/${it.id}`;
    const name = `${it.es} · DEMO`;
    await window.RestaurantMedia.save(ref, new File([blob], `${it.id}.webp`, {type: blob.type || 'image/webp'}));
    return {ref, kind: 'image', name, source: 'biblioteca', file: it.file, sha256: it.sha256 || ''};
  }

  async function renderOwn(pane, items, kind) {
    pane.replaceChildren();
    if (!items.length) {
      /* sin inventar nada: si la biblioteca está vacía se dice, y se sube desde el panel */
      const empty = el('p', 'rmp-empty',
        'La Media Library todavía no tiene archivos de este tipo. Súbelos desde el panel y quedarán disponibles para cualquier sección.'
        + (kind === 'video' ? '' : ' También puedes elegir una foto de la Biblioteca DEMO.'));
      empty.dataset.mediaPickerEmpty = '1';
      pane.append(empty);
      return;
    }
    const grid = el('div', 'rmp-grid');
    for (const m of items) {
      const card = el('button', 'rmp-card');
      card.type = 'button';
      card.dataset.mediaPickerRef = m.ref;
      card.dataset.kind = m.kind;
      const thumb = el('div', 'rmp-thumb');
      const url = await window.RestaurantMedia.url(m.ref);
      if (m.kind === 'video') {
        const v = document.createElement('video');
        v.src = url; v.muted = true; v.playsInline = true; v.preload = 'metadata';
        thumb.append(v);
      } else {
        const i = document.createElement('img');
        i.src = url; i.alt = '';
        thumb.append(i);
      }
      card.append(thumb);
      card.append(el('span', 'rmp-name', m.name));
      card.append(el('span', 'rmp-kind', m.kind === 'video' ? 'VÍDEO' : 'IMAGEN'));
      card.addEventListener('click', () => close({ref: m.ref, kind: m.kind, name: m.name}));
      grid.append(card);
    }
    pane.append(grid);
  }

  async function renderLibrary(pane, sheet) {
    pane.replaceChildren(el('p', 'rmp-empty', 'Cargando la biblioteca…'));
    const cat = await catalog();
    if (!layer || !pane.isConnected) return;
    const fams = Object.entries(cat?.familias || {}).filter(([, l]) => Array.isArray(l) && l.length);
    if (!fams.length) {
      const none = el('p', 'rmp-empty', 'La Biblioteca DEMO no está disponible ahora mismo.');
      none.dataset.mediaPickerLibEmpty = '1';
      pane.replaceChildren(none);
      return;
    }
    const bar = el('div', 'rmp-libbar');
    const fam = el('select', 'rmp-libfam');
    fam.setAttribute('aria-label', 'Familia');
    fam.dataset.mediaPickerFamily = '1';
    fam.append(Object.assign(el('option', '', `Todas las familias (${fams.reduce((n, [, l]) => n + l.length, 0)})`), {value: ''}));
    for (const [f, l] of fams) fam.append(Object.assign(el('option', '', `${familyLabel(f)} (${l.length})`), {value: f}));
    const q = el('input', 'rmp-libq');
    q.type = 'search'; q.placeholder = 'Buscar plato…'; q.setAttribute('aria-label', 'Buscar plato');
    q.dataset.mediaPickerSearch = '1';
    bar.append(fam, q);
    const note = el('p', 'rmp-libnote',
      'Fotos DEMO generadas con Nano Banana 2 y las imágenes de los motores del proyecto (familias «Motor …»); no son de un restaurante real. Al elegir una se copia a tu Media Library.');
    const status = el('p', 'rmp-libstatus');
    status.setAttribute('role', 'status');
    const grid = el('div', 'rmp-grid');
    const draw = () => {
      const want = fam.value, text = q.value.trim().toLowerCase();
      grid.replaceChildren();
      for (const [f, l] of fams) {
        if (want && f !== want) continue;
        for (const it of l) {
          if (!it?.file || !it?.id) continue;
          if (text && !`${it.es} ${it.en} ${it.id}`.toLowerCase().includes(text)) continue;
          const card = el('button', 'rmp-card');
          card.type = 'button';
          card.dataset.mediaPickerLib = it.id;
          card.dataset.family = f;
          card.dataset.kind = 'image';
          const thumb = el('div', 'rmp-thumb rmp-thumb-lib');
          const img = document.createElement('img');
          img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.src = it.file;
          thumb.append(img);
          card.append(thumb, el('span', 'rmp-name', it.es), el('span', 'rmp-kind', `DEMO · ${familyLabel(f).toUpperCase()}`));
          card.addEventListener('click', async () => {
            if (sheet.getAttribute('aria-busy') === 'true') return;
            sheet.setAttribute('aria-busy', 'true');
            status.textContent = `Copiando «${it.es}» a tu Media Library…`;
            try { close(await importFromLibrary(it)); }
            catch (e) {
              sheet.removeAttribute('aria-busy');
              status.textContent = `No se pudo copiar «${it.es}» (${e.message}). Prueba otra vez.`;
            }
          });
          grid.append(card);
        }
      }
      if (!grid.children.length) grid.append(el('p', 'rmp-empty', 'Ninguna foto coincide.'));
    };
    fam.addEventListener('change', draw);
    q.addEventListener('input', draw);
    pane.replaceChildren(bar, note, status, grid);
    draw();
  }

  async function open({kind = '', title = 'Media Library'} = {}) {
    close(null);
    ensureStyles();
    lastFocus = document.activeElement;
    const items = (await window.RestaurantMedia.list())
      .filter(m => !kind || m.kind === kind);

    layer = el('div', 'rmp-layer');
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', title);
    layer.dataset.mediaPicker = 'open';

    const sheet = el('div', 'rmp-sheet');
    const head = el('div', 'rmp-head');
    head.append(el('strong', '', title));
    const count = el('span', 'rmp-count',
      `${items.length} ${items.length === 1 ? 'archivo' : 'archivos'}${kind ? ` · ${kind === 'video' ? 'vídeo' : 'imagen'}` : ''}`);
    head.append(count);
    const cancel = el('button', 'rmp-cancel', 'Cancelar');
    cancel.type = 'button';
    cancel.dataset.mediaPickerCancel = '1';
    cancel.addEventListener('click', () => close(null));
    head.append(cancel);
    sheet.append(head);

    const pane = el('div', 'rmp-pane');
    /* la biblioteca DEMO sólo tiene imágenes: con kind 'video' no hay pestañas */
    if (kind !== 'video') {
      const tabs = el('div', 'rmp-tabs');
      tabs.setAttribute('role', 'tablist');
      const tab = (label, key) => {
        const b = el('button', 'rmp-tab', label);
        b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.mediaPickerTab = key;
        return b;
      };
      const own = tab('Mis archivos', 'own'), lib = tab('Biblioteca DEMO', 'library');
      const select = async which => {
        for (const b of [own, lib]) b.setAttribute('aria-selected', String(b === which));
        pane.dataset.mediaPickerPane = which === lib ? 'library' : 'own';
        if (which === lib) await renderLibrary(pane, sheet); else await renderOwn(pane, items, kind);
      };
      own.addEventListener('click', () => select(own));
      lib.addEventListener('click', () => select(lib));
      tabs.append(own, lib);
      sheet.append(tabs);
      own.setAttribute('aria-selected', 'true');
      lib.setAttribute('aria-selected', 'false');
    }
    pane.dataset.mediaPickerPane = 'own';
    await renderOwn(pane, items, kind);
    sheet.append(pane);

    layer.append(sheet);
    layer.addEventListener('click', e => { if (e.target === layer) close(null); });
    document.body.append(layer);
    document.addEventListener('keydown', onKey, true);
    (layer.querySelector('.rmp-card') || cancel).focus();

    return new Promise(resolve => { resolveOpen = resolve; });
  }

  window.RestaurantMediaPicker = Object.freeze({open, close: () => close(null),
    isOpen: () => !!layer});
})();
