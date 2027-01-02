/* Studio persistence for the dedicated, authenticated Restaurant Preview sandbox. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const publication = params.get('restaurantPublication');
  /* Dominio y hosting (fase 0): web publicada en público, sin sesión (?restaurantSite=<restaurante>) */
  /* en el dominio propio de un local la dirección no lleva nada: lo dice la cookie que pone middleware.js (server/site-host.mjs) */
  const ownPlace = () => { try { return document.cookie.match(/(?:^|;\s*)fs_local=([0-9a-f-]{36})(?:;|$)/i)?.[1] || ''; } catch { return ''; } };
  const site = params.get('restaurantSite') || (params.get('cloud') === '1' || publication ? '' : ownPlace());
  if (params.get('studioPreview') === '1' || (params.get('cloud') !== '1' && !publication && !site)) return;

  const model = window.RestaurantProjectModel;
  const projectId = params.get('restaurant');
  const dialog = document.querySelector('#restaurant-cloud-dialog');
  const form = dialog.querySelector('form');
  const status = dialog.querySelector('[role=status]');
  const sessionKey = 'restaurant-preview-session';
  const bucket = 'restaurant-drafts';
  const mediaUrls = new Map();
  const idPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  const mimePattern = /^(image\/(jpeg|png|webp|avif|gif)|video\/(mp4|webm))$/;
  let endpoint, session, draft, refresh;
  let changeRevision = 0, savedRevision = 0;
  let papel = '';   /* C45: vacío para el dueño */
  const soloMira = () => papel === 'kitchen' || papel === 'attention';
  let mediaWrites = 0;

  const fail = message => { throw new Error(message); };
  const nav = ({restaurant, restaurantPublication} = {}) => {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('cloud', '1');
    if (restaurant) url.searchParams.set('restaurant', restaurant);
    if (restaurantPublication) url.searchParams.set('restaurantPublication', restaurantPublication);
    return url.href;
  };

  function setSession(next) {
    session = next;
    if (next) sessionStorage.setItem(sessionKey, JSON.stringify(next));
    else sessionStorage.removeItem(sessionKey);
  }

  async function auth(grant, credentials) {
    const response = await fetch(endpoint.url + '/auth/v1/token?grant_type=' + grant, {
      method: 'POST',
      headers: {apikey: endpoint.key, 'Content-Type': 'application/json'},
      body: JSON.stringify(credentials)
    });
    if (!response.ok) fail('No se pudo iniciar o renovar la sesión.');
    const next = await response.json();
    if (!next.user?.id || next.user.is_anonymous) fail('Inicia sesión con una cuenta de prueba.');
    setSession(next);
  }

  async function token() {
    if (!session) fail('Inicia sesión para continuar.');
    if (session.expires_at <= Date.now() / 1000 + 60) {
      refresh ??= auth('refresh_token', {refresh_token: session.refresh_token})
        .finally(() => { refresh = undefined; });
      await refresh;
    }
    return session.access_token;
  }

  async function request(path, {method = 'GET', body, file, prefer, binary = false} = {}) {
    const headers = {apikey: endpoint.key, Authorization: 'Bearer ' + await token()};
    if (prefer) headers.Prefer = prefer;
    if (file) headers['Content-Type'] = file.type;
    if (body) headers['Content-Type'] = 'application/json';
    const response = await fetch(endpoint.url + path, {method, headers, body: file || JSON.stringify(body)});
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      if (error.code === '40001' && method === 'PATCH') versionConflict();
      if (error.code === '42501' && method === 'PATCH' && papel === 'editor') fail('Quitar platos es cosa del dueño o del encargado. Deshaz ese cambio para poder guardar los demás.');
      fail('No se pudo completar la operación (' + response.status + ').');
    }
    if (binary) return response.blob();
    return response.status === 204 ? undefined : response.json();
  }

  function table(name, query = '') {
    return '/rest/v1/' + name + '?' + query;
  }

  function pathFor(ref, id) {
    const [scope, object, ...extra] = ref.split('/');
    if (scope !== id || !idPattern.test(object || '') || extra.length) fail('Referencia de media inválida.');
    return '/storage/v1/object/' + bucket + '/' + scope + '/' + object;
  }

  async function downloadMedia(config, id) {
    const assets = [...Object.values(config.media || {}), ...(config.dishes || [])];
    await Promise.all(assets.filter(asset => asset?.cloudPath).map(async asset => {
      const path = pathFor(asset.cloudPath, id);
      const file = await request(path.replace('/object/', '/object/authenticated/'), {binary: true});
      mediaUrls.set(asset.cloudPath, URL.createObjectURL(file));
    }));
  }

  function projectUrls(config) {
    const copy = structuredClone(config);
    for (const media of Object.values(copy.media || {})) {
      if (media?.cloudPath) media.url = mediaUrls.get(media.cloudPath);
    }
    for (const dish of copy.dishes || []) {
      if (dish.cloudPath) dish.image = mediaUrls.get(dish.cloudPath);
    }
    return copy;
  }

  /* imágenes base de MAREA (portada, origen, ambiente, chef): fotos propias de MAREA del proyecto */
  const MAREA_MEDIA = {
    hero: '/assets/immersive-visit/marea-terraza.webp',
    origin: '/assets/process-story/marea/arroz-a-banda.webp',
    atmosphere: '/assets/immersive-visit/marea-barra.webp',
    chef: '/assets/immersive-visit/marea-cocina.webp'
  };

  async function seed(name) {
    if (name === 'LÚMINA') return structuredClone(window.RestaurantDefaults);
    const response = await fetch('/presets/MAREA-CLASS06.json');
    if (!response.ok) fail('No se pudo abrir la plantilla de MAREA.');
    const config = model.importJSON(await response.json()).config;
    const direction = [
      {word:'COSTA', accent:'#e8d8b7', backgroundColor:'#0b2427'},
      {word:'BRASA', accent:'#d99d72', backgroundColor:'#301b13'},
      {word:'LIMÓN', accent:'#e2e8a4', backgroundColor:'#202819'}
    ];
    config.dishes = config.dishes.map((dish, index) => ({
      ...dish, image: '/assets/platform/marea/' + dish.id + '.webp',
      depthCarousel: {...dish.depthCarousel, ...direction[index]}
    }));
    config.media = Object.fromEntries(Object.keys(window.RestaurantDefaults.media)
      .map(slot => [slot, {type:'image', url:MAREA_MEDIA[slot] || '', ...config.media?.[slot]}]));
    return config;
  }

  /* M01 · aviso antes de publicar: las plantillas LÚMINA y MAREA traen datos de un restaurante inventado (nombre,
     dirección, horario, correo, lugares, cita del chef). Al crear desde plantilla esos datos se guardan como propios
     y se publicarían si el dueño no los cambia. Aquí se comparan los datos con los de las dos plantillas. */
  const TEMPLATE_FIELDS = [
    ['brand.name', 'Nombre del restaurante'], ['visit.address', 'Dirección'], ['visit.service', 'Horario'],
    ['visit.contact', 'Contacto'], ['visit.kicker', 'Lugar y días (Visita)'], ['hero.kicker', 'Entradilla del inicio'],
    ['origin.caption', 'Pie de foto de Origen'], ['atmosphere.caption', 'Pie de foto de Atmósfera'],
    ['chef.quote', 'Cita del chef'], ['footer.left', 'Pie de página']
  ];
  let templatesPromise;
  const templates = () => templatesPromise ||= Promise.all([
    Promise.resolve(['LÚMINA', structuredClone(window.RestaurantDefaults)]),
    seed('MAREA').then(config => ['MAREA', config]).catch(() => null)
  ]).then(list => list.filter(Boolean));
  const read = (obj, path) => path.split('.').reduce((a, k) => a?.[k], obj);
  const same = (a, b) => typeof a === 'string' && a.trim() !== '' && a.trim() === String(b ?? '').trim();
  async function templateLeftovers(config) {
    const hits = [];
    for (const [template, base] of await templates()) {
      for (const [path, label] of TEMPLATE_FIELDS) {
        const copies = [[config, base, '']];
        for (const lang of Object.keys(config?.i18n || {})) copies.push([config.i18n[lang], base.i18n?.[lang], ' (' + lang.toUpperCase() + ')']);
        for (const [mine, theirs, suffix] of copies)
          if (same(read(mine, path), read(theirs, path)) && !hits.some(h => h.label === label + suffix)) hits.push({template, label:label + suffix});
      }
    }
    return hits;
  }
  const leftoversText = hits => {
    const names = [...new Set(hits.map(h => h.template))].join(' y ');
    return 'Estos datos siguen siendo de la plantilla ' + names + ' y no de tu restaurante:\n' +
      hits.map(h => '· ' + h.label).join('\n');
  };

  async function createProject(name) {
    const config = await seed(name);
    const [row] = await request(table('restaurant_projects'), {
      method:'POST', prefer:'return=representation', body:{name, snapshot:model.normalize({config})}
    });
    location.assign(nav({restaurant:row.id}));
  }

  async function signOut() {
    try {
      await request('/auth/v1/logout?scope=local', {method:'POST'});
    } finally {
      setSession(null);
      location.assign(nav());
    }
  }

  function button(label, action) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.onclick = async () => {
      element.disabled = true;
      status.textContent = '';
      try { await action(); }
      catch (error) { status.textContent = error.message; }
      finally { element.disabled = false; }
    };
    return element;
  }

  async function openProjects() {
    const {loadRestaurants, restaurantRow} = await import('./studio-restaurants.mjs');
    const projects = await loadRestaurants(request, table, endpoint.equipo);
    const controls = dialog.querySelector('#restaurant-cloud-projects');
    /* F54 · con dos locales o más, cómo está cada uno. Si falla o no está, la lista de siempre sigue igual */
    let calle = '';
    if (projects.length > 1) await import('./studio-locales.mjs').then(({junto}) => junto((sitio, donde) => {
      dialog.classList.add('con-locales');
      if (donde === 'antes') calle = sitio; else controls.append(sitio);
    }, {token, ids:projects.map(project => project.id), abrir:id => nav({restaurant:id})})).catch(() => {});
    controls.replaceChildren(calle);
    if (projects.length) controls.append(Object.assign(document.createElement('p'), {className:'rs-proj-title', textContent:'Tus restaurantes'}));
    for (const project of projects) controls.append(restaurantRow(project, {href:nav({restaurant:project.id})}));
    controls.append(
      Object.assign(document.createElement('p'), {className:'rs-proj-title', textContent:'Crear uno nuevo desde una plantilla'}),
      button('Nuevo restaurante · plantilla LÚMINA', () => createProject('LÚMINA')),
      button('Nuevo restaurante · plantilla MAREA', () => createProject('MAREA')),
      button('Cerrar sesión', signOut)
    );
  }

  function login() {
    form.hidden = false;
    return new Promise(resolve => {
      form.onsubmit = async event => {
        event.preventDefault();
        const submit = form.querySelector('button');
        const fields = new FormData(form);
        form.elements.password.value = '';
        submit.disabled = true;
        try {
          await auth('password', {email:fields.get('email'), password:fields.get('password')});
          form.hidden = true;
          status.textContent = '';
          resolve();
        } catch (error) {
          status.textContent = error.message;
        } finally {
          submit.disabled = false;
        }
      };
    });
  }

  /* El título del diálogo, aunque la página no lo traiga en su marcado: un aviso de error no puede romper por eso. */
  function cloudTitle() {
    let title = dialog.querySelector('#restaurant-cloud-title');
    if (!title) {
      title = Object.assign(document.createElement('h2'), {id:'restaurant-cloud-title'});
      dialog.prepend(title);
      dialog.setAttribute('aria-labelledby', title.id);
    }
    return title;
  }

  async function bootSite() {
    document.documentElement.dataset.restaurantCloud = 'site';
    const unavailable = 'La web no está disponible ahora mismo. Inténtalo en unos minutos.';
    try {
      if (!idPattern.test(site)) fail('Esta dirección no corresponde a ninguna web.');
      /* Sin red, o con la petición cortada (el visitante recarga o navega antes de que responda una respuesta
         lenta), fetch rechaza con un TypeError del navegador: se muestra el aviso normal, no ese texto técnico. */
      const response = await fetch('/api/quotes', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({restaurantId:site, action:'site'})})
        .catch(() => fail(unavailable));
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) fail(response.status === 404 ? 'Esta web todavía no está publicada.' : unavailable);
      if (idPattern.test(data.projectId || '')) document.documentElement.dataset.restaurantId = data.projectId;
      if (data.accesos === true) document.documentElement.dataset.accesos = 'on';
      if (data.marca === true) document.documentElement.dataset.marca = 'on';
      if (data.compartir === true) document.documentElement.dataset.compartir = 'on';
      if (data.reacciona === true) document.documentElement.dataset.reacciona = 'on';
      for (const [ref, url] of Object.entries(data.media || {})) if (/^https:\/\//.test(url)) mediaUrls.set(ref, url);
      const config=model.toRuntime(data.snapshot).config;
      if(data.projectId?.toLowerCase()===site.toLowerCase()&&Number.isSafeInteger(data.version)&&data.version>0
          &&Array.isArray(data.kitchen)){
        const kitchen=await import('./kitchen-review.mjs');
        kitchen.bindPublication(config.dishes,data.kitchen);
        /* Enciende la hoja de papel (filtro de cocina, QR, A4) solo cuando el servidor envía la revisión. */
        window.RestaurantKitchenPaper=true;
        window.dispatchEvent(new Event('restaurant:kitchen-paper'));
        kitchen.watchPublication(async signal=>{
          const response=await fetch('/api/quotes',{method:'POST',signal,cache:'no-store',
            headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:site,action:'site'})});
          // 404, otro proyecto u otra versión: la copia abierta ya no es la publicada.
          // Un error temporal (red, 5xx) no la invalida: solo se retiran las aprobaciones.
          if(response.status===404)return {stale:true};
          if(!response.ok)return [];
          const next=await response.json().catch(()=>null);
          if(!next?.ok)return [];
          if(next.projectId!==data.projectId||next.version!==data.version)return {stale:true};
          return next.kitchen;
        },config.dishes);
      }
      return {config};
    } catch (error) {
      cloudTitle().textContent = 'Web no disponible';
      status.textContent = error.message;
      form.hidden = true;
      dialog.showModal();
      return new Promise(() => {});
    }
  }

  async function boot() {
    if (site) return bootSite();
    document.documentElement.dataset.restaurantCloud = publication ? 'publication' : 'editor';
    dialog.showModal();
    try {
      const response = await fetch('/api/restaurant-preview-config', {cache:'no-store'});
      if (!response.ok) fail('Restaurant Studio todavía no está disponible en este entorno.');
      endpoint = await response.json();
      try {
        session = JSON.parse(sessionStorage.getItem(sessionKey));
        await token();
      } catch {
        setSession(null);
        await login();
      }

      if (!projectId && !publication) {
        await openProjects();
        return new Promise(() => {});
      }

      const id = publication || projectId;
      if (!idPattern.test(id)) fail('El identificador del restaurante no es válido.');
      let [row] = await request(publication
        ? table('restaurant_preview_publications', 'id=eq.' + id)
        : table('restaurant_projects', 'id=eq.' + id));
      /* C45 · alguien del equipo: entra con su papel si el local lo tiene encendido. Ver studio-papel.mjs */
      if (!publication && (!row || row.owner_id && row.owner_id !== session?.user?.id)) {
        row = await (await import('./studio-papel.mjs')).abrir({request, id, fila:row});
        papel = row?.papel || '';
      }
      if (!row) fail('Esta cuenta no tiene acceso al restaurante.');
      draft = publication ? null : row;
      /* FS09: la carta publicada conoce su restaurante para pedir la ocupación real de las franjas */
      if (publication && idPattern.test(row.project_id || '')) document.documentElement.dataset.restaurantId = row.project_id;
      const config = model.toRuntime(row.snapshot).config;
      await downloadMedia(config, publication ? row.project_id : row.id);
      if (!publication) installProjectActions(config);
      dialog.close();
      return {config};
    } catch (error) {
      status.textContent = error.message;
      dialog.querySelector('#restaurant-cloud-projects').append(button('Volver a proyectos', () => location.assign(nav())));
      return new Promise(() => {});
    }
  }

  function versionConflict() {
    const message = 'Conflicto de versión. Otro equipo ha actualizado este borrador.';
    if (!dialog.open) {
      const title = dialog.querySelector('#restaurant-cloud-title');
      const controls = dialog.querySelector('#restaurant-cloud-projects');
      title.textContent = 'Hay una versión más reciente';
      status.textContent = message + ' Tus cambios siguen en esta pestaña. Descarga una copia antes de recargar. El JSON contiene datos de la carta y referencias a los medios, sin los archivos.';
      controls.replaceChildren(
        button('Descargar mis cambios (.json)', () => {
          const config = window.RestaurantStudioConfig.snapshot();
          const blob = new Blob([model.exportJSON({config})], {type:'application/json'});
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'borrador-local-' + draft.id + '-v' + draft.version + '.json';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          status.textContent = 'Comprueba la descarga antes de recargar. La copia no incluye los archivos multimedia.';
        }),
        button('Volver a mis cambios', () => dialog.close()),
        button('Recargar versión del otro equipo', () => {
          if (mediaWrites) { status.textContent = 'Espera a que termine la subida.'; return; }
          if (window.confirm('Se perderán los cambios locales sin guardar. ¿Recargar el borrador del otro equipo?')) location.reload();
          else status.textContent = message;
        })
      );
      dialog.showModal();
    }
    fail(message);
  }

  async function save(config, revision) {
    if (publication || site || soloMira() || revision <= savedRevision) return;
    const snapshot = model.normalize({config});
    const [row] = await request(table('restaurant_projects', 'id=eq.' + draft.id + '&version=eq.' + draft.version), {
      method:'PATCH', prefer:'return=representation', body:{
        snapshot, name:config.brand.name, version:draft.version + 1
      }
    });
    if (!row) versionConflict();
    draft = row;
    savedRevision = revision;
  }

  async function upload(file) {
    if (!mimePattern.test(file.type) || !file.size || file.size > 52428800) {
      fail('Usa JPG, PNG, WebP, AVIF, GIF, MP4 o WebM de hasta 50 MiB.');
    }
    const cloudPath = draft.id + '/' + crypto.randomUUID();
    mediaWrites++;
    try {
      await request(pathFor(cloudPath, draft.id), {method:'POST', file});
      mediaUrls.set(cloudPath, URL.createObjectURL(file));
      return {cloudPath};
    } finally {
      mediaWrites--;
    }
  }

  function installProjectActions(saved) {
    const panel = document.querySelector('#restaurant-cloud-actions');
    const info = panel.querySelector('[role=status]');
    const link = panel.querySelector('a');
    panel.hidden = false;
    if (papel) import('./studio-papel.mjs').then(m => m.viste(papel));
    if (draft.owner_id && draft.owner_id === session?.user?.id) {
      import('./studio-papel.mjs').then(async m => { if (await m.enabled(draft.id)) m.cuadro(panel); })
        .catch(() => { /* sin el cuadro, el equipo se gestiona igual */ });
      /* V11 · la hoja de una página para el equipo del local */
      import('./studio-hoja.mjs').then(async m => { if (await m.enabled(draft.id)) m.monta(panel, draft.id); })
        .catch(() => { /* sin la hoja, todo sigue igual */ });
      /* «Equipo y permisos»: dormido salvo EQUIPO_TEST (nunca en Producción); sin él no se monta nada */
      import('./studio-permissions.mjs').then(async m => {
        if (await m.enabled({projectId:draft.id})) m.mount(panel, {request, table, projectId:draft.id, owner:draft.owner_id});
      }).catch(() => { info.textContent = 'No se pudo cargar la gestión de permisos.'; });
    }
    /* el aviso se ve también al abrir, sin esperar a publicar (con lo guardado: el Studio aún no ha mezclado nada) */
    templateLeftovers(saved).then(hits => {
      if (hits.length && !info.textContent) info.textContent = 'Aviso: ' + hits.length + (hits.length === 1 ? ' dato sigue' : ' datos siguen') +
        ' siendo de la plantilla ' + [...new Set(hits.map(h => h.template))].join(' y ') + '. Cámbialos antes de publicar.';
    }).catch(() => {});
    /* Selector de restaurante en la cabecera del Studio, visible desde cualquier panel */
    import('./studio-restaurants.mjs').then(m => m.mountSwitcher(document.querySelector('#studio .studio-titleline'), {
      request, table, nav, currentId:draft.id, equipo:endpoint.equipo,
      beforeLeave: async () => !mediaWrites && await window.RestaurantStudioConfig.flush(),
      onAll: async () => { if (!mediaWrites && await window.RestaurantStudioConfig.flush()) location.assign(nav()); }
    })).catch(() => { /* sin selector, «Mis restaurantes» sigue en Proyecto */ });
    /* cocina y atención: solo sus piezas; lo demás ni se pide */
    if (soloMira()) {
      const piezas = papel === 'kitchen' ? ['studio-kitchen'] : ['studio-kitchen', 'studio-inbox', 'studio-customers'];
      for (const x of piezas) import('./' + x + '.mjs').then(m => m.mount(panel, {token, projectId:draft.id})).catch(() => {});
      return;
    }
    /* Plan del restaurante (Stripe, modo de prueba): módulo aparte, solo en esta vista con sesión */
    import('./studio-connect.mjs').then(m => m.mount(panel, {request, token, projectId:draft.id}))
      .catch(() => { /* sin cobros, el Studio funciona igual */ });
    import('./studio-kitchen.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin bandeja, el Studio funciona igual */ });
    import('./studio-pos.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin TPV, el Studio funciona igual */ });
    import('./studio-inbox.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin buzón, el Studio funciona igual */ });
    import('./studio-summary.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin resumen, el Studio funciona igual */ });
    import('./studio-reviews.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin QR de reseñas, el Studio funciona igual */ });
    /* QR de mesa (M03) y avisos de mesa (M08): dormidos salvo RESTAURANT_QR_TEST; sin él no se monta nada */
    import('./studio-qr.mjs').then(async m => {
      if (!await m.enabled({projectId:draft.id})) return;
      /* M07 · «opiniones por cada 100 escaneos»: solo con M07_TEST (nunca en Producción); sin él, el panel queda igual */
      const m07 = await m.m07Enabled({projectId:draft.id});
      m.mount(panel, {request, projectId:draft.id, opinions: m07 ? () => m.inboxMessages({token, projectId:draft.id}) : null});
      import('./studio-table-calls.mjs').then(t => t.mount(panel, {request, projectId:draft.id}))
        .catch(() => { /* sin avisos de mesa, el Studio funciona igual */ });
    }).catch(() => { /* sin QR de mesa, el Studio funciona igual */ });
    /* C43 · un QR para cada plato: dormido salvo QR_PLATO_TEST */
    import('./studio-qr-platos.mjs').then(async m => {
      if (!await m.enabled({projectId:draft.id})) return;
      await m.mount(panel, {projectId:draft.id, config:() => window.RestaurantStudioConfig.get(),
        published:async () => (await request(table('restaurant_preview_publications', `select=snapshot&project_id=eq.${draft.id}&order=draft_version.desc&limit=1`)))[0]?.snapshot.menu?.dishes.map(d => d.id) || [],
        photo:async ref => URL.createObjectURL(await request(pathFor(ref, draft.id).replace('/object/', '/object/authenticated/'), {binary:true}))});
    }).catch(() => { /* sin QR de platos, el Studio funciona igual */ });
    // La pestaña de redes puede instalarse antes o después de recuperar la sesión.
    const acciones=()=>import('./studio-acciones.mjs').then(m=>m.mount({token,projectId:draft.id}))
      .catch(()=>{ /* el calendario funciona aunque Acciones no esté disponible */ });
    if(document.documentElement.dataset.publicarRedes==='lista')acciones();
    else document.addEventListener('restaurant:redes-lista',acciones,{once:true});
    import('./studio-customers.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin clientes, el Studio funciona igual */ });
    import('./studio-herramientas.mjs').then(m => m.mount(panel, {token}))
      .catch(() => { /* sin herramientas comerciales (solo profesionales autorizados), el Studio funciona igual */ });
    import('./studio-atencion.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin Atención 24/7, el Studio funciona igual */ });
    /* M12 · «Probar respuestas»: dormido salvo ATENCION_RESPUESTAS_TEST; sin él no se monta nada */
    import('./studio-respuestas.mjs').then(m => m.mount(panel, {token, projectId:draft.id}))
      .catch(() => { /* sin «Probar respuestas», el Studio funciona igual */ });
    import('./studio-billing.mjs').then(m => m.mount(panel, {request, token, projectId:draft.id}))
      .catch(() => { /* sin facturación, el Studio funciona igual */ });
    /* F59 · previsión: dormida salvo PREVISION_TEST; sin ella no se monta nada */
    if (!papel) import('./studio-prevision.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    /* F66 · temperaturas y limpieza: dormida salvo HIGIENE_TEST; sin ella no se monta nada */
    if (!papel) import('./studio-higiene.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    /* F57 · compras y mermas: dormida salvo COMPRAS_TEST; sin ella no se monta nada */
    if (!papel) import('./studio-compras.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    /* F36 · guía de servicio para el equipo: dormida salvo GUIA_SERVICIO_TEST; sin ella no se monta nada */
    if (!papel) import('./studio-guia.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    /* F42 · extras de las reservas: dormido salvo EXTRAS_RESERVA_TEST y las reservas de la web; sin él no se monta nada */
    if (!papel) import('./studio-extras.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    import('./studio-waitlist.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) m.mount(panel, {request, projectId:draft.id}); })
      .catch(() => { /* sin lista de espera, el Studio funciona igual */ });
    import('./studio-reservations.mjs').then(async m => { if (await m.enabled({token, projectId:draft.id})) m.mount(panel, {request, projectId:draft.id}); })
      .catch(() => { /* sin libro de reservas, el Studio funciona igual */ });
    import('./studio-reservas-publicas.mjs').then(async m => { if (await m.enabled({token, projectId:draft.id})) m.mount(panel, {request, token, projectId:draft.id}); })
      .catch(() => { /* sin reservas desde la web, el Studio funciona igual */ });
    /* Lote E · la pantalla del local y los juegos de la espera: dormido salvo SALA_TEST; sin él no se monta nada */
    import('./studio-sala.mjs').then(async m => { if (await m.enabled(draft.id)) await m.mount(panel, {projectId:draft.id}); })
      .catch(() => { /* sin la pantalla del local, el Studio funciona igual */ });
    /* F3 · los envases para llevar: dormido salvo CAJA_TEST; sin él no se monta nada */
    import('./studio-envases.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {projectId:draft.id}); })
      .catch(() => { /* sin envases, el Studio funciona igual */ });
    /* F23 · mesa al llegar: dueño y encargado (atención, desde el móvil). Dormido salvo MESA_AL_LLEGAR_TEST; sin él no se monta nada */
    /* F38 · terraza y tiempo: dormida salvo TERRAZA_TEST; sin ella no se monta nada */
    if (!papel) import('./studio-terraza.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    if (!papel) import('./studio-llegada.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin ella, el Studio funciona igual */ });
    /* F24 · cerrar el turno: dueño y encargado. Dormido salvo CIERRE_TURNO_TEST; sin él no se monta nada */
    if (!papel) import('./studio-cierre.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin cierre, el Studio funciona igual */ });
    /* F58 · lo que deja cada plato: solo para el dueño. Dormido salvo COSTES_TEST; sin él no se monta nada */
    if (!papel) import('./studio-costes.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount(panel, {token, projectId:draft.id}); })
      .catch(() => { /* sin costes, el Studio funciona igual */ });
    /* «Mis fotos» en la cuenta, en todos los aparatos: dormido salvo FOTOS_NUBE_TEST; sin él, en este navegador como siempre */
    import('./studio-fotos-nube.mjs').then(async m => { if (await m.enabled({projectId:draft.id})) await m.mount({request, projectId:draft.id}); })
      .catch(() => { /* sin la cuenta, Mis fotos funciona igual en este aparato */ });
    /* Lote D · el libro de una celebración y «Tu fiesta»: dormido salvo CELEBRACIONES_TEST; sin él no se monta nada */
    import('./studio-celebraciones.mjs').then(async m => { if (await m.enabled(draft.id)) await m.mount(panel, {request, projectId:draft.id}); })
      .catch(() => { /* sin celebraciones, el Studio funciona igual */ });
    /* C33 · la invitación en un enlace: la misma llave, CELEBRACIONES_TEST */
    import('./studio-invitaciones.mjs').then(async m => { if (await m.enabled(draft.id)) await m.mount(panel, {request, projectId:draft.id}); })
      .catch(() => { /* sin invitaciones, el Studio funciona igual */ });
    panel.querySelector('[data-cloud-projects]').onclick = async () => {
      if (mediaWrites) { info.textContent = 'Espera a que termine la subida.'; return; }
      if (await window.RestaurantStudioConfig.flush()) location.assign(nav());
    };
    /* V6 · volver a una versión anterior: dormido salvo VUELTA_ATRAS_TEST; sin él no se monta nada */
    let versions = null;
    import('./studio-versiones.mjs').then(async m => {
      if (!await m.enabled({projectId:draft.id})) return;
      versions = await m.mount(panel, m.cloud({request, table, projectId:draft.id, draftVersion:() => draft.version,
        flush:async () => !mediaWrites && await window.RestaurantStudioConfig.flush(),
        adopt:version => { draft = {...draft, version}; }, link:id => nav({restaurantPublication:id}), onDone:id => publishedLink(id),
        photo:async ref => URL.createObjectURL(await request(pathFor(ref, draft.id).replace('/object/', '/object/authenticated/'), {binary:true}))}));
    }).catch(() => { /* sin versiones, el Studio funciona igual */ });
    const publishedLink = id => { link.href = nav({restaurantPublication:id}); link.hidden = false; };
    request(table('restaurant_preview_publications','select=id&project_id=eq.' + draft.id + '&order=draft_version.desc&limit=1'))
      .then(([row]) => { if (row && link.hidden) publishedLink(row.id); })
      .catch(error => { info.textContent = error.message; });
    panel.querySelector('[data-cloud-publish]').onclick = async event => {
      const control = event.currentTarget;
      if (mediaWrites) { info.textContent = 'Espera a que termine la subida.'; return; }
      control.disabled = true;
      try {
        if (!await window.RestaurantStudioConfig.flush()) fail('Resuelve el error de guardado para publicar.');
        const leftovers = await templateLeftovers(window.RestaurantStudioConfig.snapshot());
        if (leftovers.length && !window.confirm(leftoversText(leftovers) + '\n\nSi publicas, tu web los mostrará. ¿Publicar igualmente?')) {
          info.textContent = 'Publicación cancelada. Cambia en Studio los datos de la plantilla.';
          return;
        }
        const id = await request('/rest/v1/rpc/restaurant_publish_preview', {method:'POST', body:{
          target_id:draft.id, expected_version:draft.version
        }});
        publishedLink(id);
        info.textContent = 'Web publicada.';
        versions?.refresh();
      } catch (error) {
        info.textContent = error.message;
      } finally {
        control.disabled = false;
      }
    };
  }

  dialog.addEventListener('cancel', event => event.preventDefault());
  window.RestaurantCloudPreview = {
    publication: publication || site, boot, save, upload, projectUrls,
    /* Servicios en desarrollo (studio-servicios.mjs, dormido): la sesión para el contacto consentido de una ficha */
    servicesSession(){ return draft && session?.user?.id && !publication && !site ? {token, projectId: draft.id} : null; },
    /* para módulos del Studio que llaman a /api con la sesión (p. ej. alta de productores desde Google) */
    async loadKitchen(dish){
      if(!draft||publication||site||params.get('cocina')!=='ensayo'||draft.owner_id!==session?.user?.id)return null;
      const {recipe}=await import('./kitchen-review.mjs');
      const saved=model.toRuntime(draft.snapshot).config.dishes.find(d=>d.id===dish.id);
      if(!saved||recipe(saved)!==recipe(dish))return null;
      const {id,version}=draft;
      const query=new URLSearchParams({project_id:'eq.'+id,draft_version:'eq.'+version,
        dish_id:'eq.'+JSON.stringify(saved.id),order:'seq.desc',limit:'1',
        select:'approved,allergens,traces,diets,reviewed_at'});
      const [row]=await request(table('restaurant_kitchen_reviews',query));
      if(!row||draft?.id!==id||draft.version!==version||draft.owner_id!==session?.user?.id)return null;
      return {approved:row.approved,contains:row.allergens,traces:row.traces,diets:row.diets,
        date:row.reviewed_at,recipe:recipe(saved),owner:'Cocina'};
    },
    async saveKitchen(dish,record){
      if(!draft||publication||site||params.get('cocina')!=='ensayo'||draft.owner_id!==session?.user?.id)
        fail('Solo el propietario puede revisar esta carta de prueba.');
      if(!await window.RestaurantStudioConfig.flush())fail('Guarda la carta antes de revisar.');
      const {recipe}=await import('./kitchen-review.mjs');
      const saved=model.toRuntime(draft.snapshot).config.dishes.find(d=>d.id===dish.id);
      if(!saved||recipe(saved)!==record.recipe)fail('La receta ha cambiado. Vuelve a revisarla.');
      const version=draft.version;
      await request('/rest/v1/restaurant_kitchen_reviews',{method:'POST',prefer:'return=minimal',body:{
        project_id:draft.id,draft_version:version,dish_id:saved.id,approved:record.approved,
        allergens:record.contains,traces:record.traces,diets:record.diets
      }});
      return version;
    },
    token, projectId:() => draft?.id || null,
    /* M01 · comprobación de datos de plantilla (la usa el aviso al publicar; expuesta para pruebas) */
    templateLeftovers,
    url:ref => mediaUrls.get(ref),
    changed:() => { changeRevision++; },
    revision:() => changeRevision
  };
})();
