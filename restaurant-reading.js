(async () => {
  if (new URLSearchParams(location.search).get('carta') !== 'lectura' || window.top !== window) return;
  await window.RestaurantProgressiveRuntime.loadOrder();
  const order=window.RestaurantOrder, model=window.RestaurantOrderModel;
  if (!order || !model) return;
  const make=(tag,text='')=>{
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  };
  const css=make('link');
  css.rel='stylesheet';
  css.href='restaurant-reading.css';
  document.head.append(css);
  const launch=make('button','Carta sencilla'), dialog=make('dialog');
  launch.id='reading-open';
  dialog.id='reading-menu';
  dialog.setAttribute('aria-labelledby','reading-title');
  dialog.lang='es';
  const header=make('header'), title=make('h1','Carta sencilla'), close=make('button','Cerrar');
  title.id='reading-title';
  header.append(title,close);
  const content=make('div');
  const zoom=make('button','Letra grande');
  zoom.setAttribute('aria-pressed','false');
  zoom.onclick=()=>zoom.setAttribute('aria-pressed',String(dialog.classList.toggle('reading-large')));
  dialog.append(header,zoom,content);
  if(new URLSearchParams(location.search).get('voz')==='local') (await import('./reading-voice.mjs')).attachVoice(dialog,content);
  document.body.append(launch,dialog);
  const {phase}=await import('./restaurant-special.mjs');
  const en=new URLSearchParams(location.search).get('idioma')==='en'?await import('./menu-english.mjs'):null;
  const kitchen=await import('./kitchen-review.mjs');
  /* Interruptor apagado por defecto: el filtro de cocina, el QR y la impresión A4 solo se montan si la
     revisión de cocina está encendida (window.RestaurantKitchenPaper, que pone la carta publicada solo cuando
     el servidor envía `kitchen`: RESTAURANT_KITCHEN_REVIEW_TEST=1 y nunca en Producción). */
  let updatePaper=()=>{},paper=null;
  const enablePaper=()=>{
    if(paper||window.RestaurantKitchenPaper!==true)return paper;
    paper=import('./menu-paper.mjs').then(m=>{updatePaper=m.attach(dialog,content);if(dialog.open)updatePaper()}).catch(()=>{});
    return paper;
  };
  window.addEventListener('restaurant:kitchen-paper',enablePaper);
  await enablePaper();
  let timer;
  dialog.addEventListener('close',()=>clearTimeout(timer));
  const money=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
  function render(){
    const get=key=>window.RestaurantStudioConfig.get(key);
    const cfg=model.normalize(get('modules.order'));
    const pizzas=get('motion.orbitalStyle')==='pizza-slice-orbit'?order.pizzas():[];
    const drinks=model.drinks(get('modules.cellar'));
    const lang=en?'es':document.documentElement.lang.slice(0,2);
    const translations=get('i18n')?.[lang]?.dishes;
    const items=[...order.dishes().filter(Boolean).map(d=>{
      const t=translations?.[d.id];
      return {...d,name:t?.name||d.name,ingredients:t?.ingredients||d.ingredients,short:t?.short||d.short,category:t?.category||d.category};
    }),
      ...pizzas.map(d=>({...d,category:'Pizzas'}))];
    const catalog=model.catalog(items,cfg,drinks);
    const plan=get('modules.order.specialPreview');
    let featured;
    clearTimeout(timer);
    if(plan){
      try{
        const current=phase(plan);
        if(current.period==='En franja')featured=plan.id;
        const refreshBadge=()=>{
          if(!dialog.open)return;
          const show=phase(plan).period==='En franja';
          const label=content.querySelector('[data-special-label]');
          if(label)label.textContent=(show?'Especial del día · ':'')+label.dataset.specialLabel;
          timer=setTimeout(refreshBadge,60020-Date.now()%60000);
        };
        timer=setTimeout(refreshBadge,60020-Date.now()%60000);
      }catch{ /* Un horario importado inválido nunca activa una promoción. */ }
    }
    const groups=new Map();
    for(const d of [...items,...drinks]){
      if(!catalog.has(d.id)||d.enabled===false)continue;
      const key=d.drink?'Bodega':String(d.category||'Platos');
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(d);
    }
    // Cambios de precio y disponibilidad reconstruyen el contenido del diálogo.
    // Conservar la acción y su identidad, aunque cambie la posición de la fila.
    const focused=document.activeElement;
    const restore=content.contains(focused);
    const active=focused.closest('details')?.querySelector('summary')?.dataset.readingId;
    const category=focused.closest('section')?.querySelector('h2')?.textContent;
    const onJump=focused.matches('nav button');
    const expanded=new Set([...content.querySelectorAll('details[open] summary')].map(n=>n.dataset.readingId));
    const nav=make('nav');
    nav.setAttribute('aria-label','Categorías');
    const draft=make('div');
    draft.append(nav);
    if(!groups.size)draft.append(make('p','No hay platos disponibles en esta carta.'));
    let next, fallback;
    for(const [name,rows] of groups){
      const section=make('section'), heading=make('h2',name), jump=make('button',name);
      heading.tabIndex=-1;
      jump.onclick=()=>heading.focus();
      if(onJump && focused.textContent===name)next=jump;
      if(category===name)fallback=heading;
      nav.append(jump);
      section.append(heading);
      for(const d of rows){
        const item=catalog.get(d.id);
        const price=item.variants?.length?item.variants.map(v=>v.label+' '+money.format(v.price)).join(' · '):
          item.price===null?'Precio a consultar':money.format(item.price);
        const status=cfg.unavailable.includes(d.id)?'Agotado':
          order.batch(d.id).soldOut?'Hornada agotada':item.orderable?'Disponible':'Consultar en sala';
        const details=make('details'), summary=make('summary');
        summary.dataset.readingId=d.id;
        summary.append(make('strong',d.id===featured?'Especial del día · '+item.name:item.name),make('span',price),make('small',status));
        if(d.id===plan?.id)summary.firstElementChild.dataset.specialLabel=item.name;
        if(!item.orderable||status!=='Disponible')summary.className='limited';
        const translation=en?.approved(d.id);
        const changed=en?.recipeChanged(d.id);
        const back=make('button','Volver a '+name);
        back.onclick=()=>{details.open=false;heading.focus()};
        details.append(summary);
        if(changed){
          details.append(make('p','Receta modificada. Consulta los ingredientes en sala.'));
        }else{
          details.append(make('p',d.short||d.description||d.meta||'Consulta los detalles en sala.'));
          const ingredients=make('p',d.ingredients||'Sin información. Pregunta en sala.');
          ingredients.prepend(make('b','Ingredientes · '));
          details.append(ingredients);
        }
        if(en){
          const english=make('p',translation?
            [translation.name,translation.short,translation.ingredients,translation.technique,translation.pairing].filter(Boolean).join(' · '):
            changed?'English pending review. Recipe changed. Ask staff about ingredients.':'English pending review. Original text shown.');
          english.lang='en';
          if(translation){
            const state={'Agotado':'Sold out','Hornada agotada':'Batch sold out','Disponible':'Available','Consultar en sala':'Ask staff'}[status];
            english.textContent=[translation.name,item.price===null?'Ask for price':price,state,translation.short,translation.ingredients,translation.technique,translation.pairing,'Ask staff about allergens before ordering.'].filter(Boolean).join('. ');
            english.dataset.approved='en';
          }
          details.insertBefore(english,summary.nextSibling);
        }
        if(!changed&&d.allergens)details.append(make('p','Texto original · '+d.allergens));
        const source=get('dishes').find(row=>row?.id===d.id);
        for(const line of kitchen.summary(source,source?kitchen.read(source):null))details.append(make('p',line));
        details.append(back);
        details.open=expanded.has(d.id);
        if(d.id===active)next=focused.matches('button') && details.open ? back : summary;
        section.append(details);
      }
      draft.append(section);
    }
    // No perder el foco ni interrumpir una lectura por eventos ajenos a la carta.
    if(content.isEqualNode(draft))return;
    content.replaceChildren(...draft.childNodes);
    updatePaper();
    if(restore)(next||fallback||close).focus();
  }
  launch.onclick=()=>{render();dialog.showModal();window.dispatchEvent(new Event("restaurant:reading-open"))};
  close.onclick=()=>dialog.close();
  dialog.addEventListener("close",()=>launch.focus());
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  let pending;
  for(const event of ['restaurant:kitchen-change','restaurant:config-applied','restaurant:batch-change','restaurant:locale-change']){
    window.addEventListener(event,()=>{
      cancelAnimationFrame(pending);
      if(dialog.open)pending=requestAnimationFrame(render);
    },true);
  }
  launch.click();
  /* se llega desde un juego con &plato=<id>: esa ficha sale abierta y a la vista. Sin él, nada cambia */
  const wanted=new URLSearchParams(location.search).get('plato');
  if(wanted){const row=[...content.querySelectorAll('summary')].find(n=>n.dataset.readingId===wanted);if(row){row.parentElement.open=true;row.focus();row.scrollIntoView({block:'center'})}}
})();
