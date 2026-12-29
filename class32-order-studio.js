/* CLASS 32 — PEDIDO · STUDIO
   Un panel más dentro del Restaurant Studio ACTUAL. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.order`).

   Lo propio de este módulo: la salida del pedido (prueba, WhatsApp o enlace), el
   objetivo de la bolsa, los extras comunes a toda la carta y, plato a plato, si se
   puede pedir y qué extras lleva. Los platos y sus precios siguen editándose en
   «Platos»: aquí sólo se leen. */
(() => {
  'use strict';
  const M=()=>window.RestaurantOrderModel,cfg=()=>window.RestaurantStudioConfig;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const KEY='modules.order';
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const clone=v=>JSON.parse(JSON.stringify(v??null));
  let panel=null,button=null,built=false;

  function field(label,{type='text',value='',path,rows=0,attrs={},options=null,parse=null}={}){
    const wrap=el('label',type==='checkbox'?'ord-s-field ord-s-check':'ord-s-field');
    let c;
    if(options){c=el('select');options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;c.append(o)})}
    else{c=rows?el('textarea'):el('input');if(rows)c.rows=rows;else c.type=type}
    if(type==='checkbox')c.checked=!!value;else c.value=value??'';
    Object.entries(attrs).forEach(([k,v])=>c.setAttribute(k,v));
    c.dataset.ordPath=path;
    const write=()=>set(path,type==='checkbox'?c.checked:parse?parse(c.value):c.value);
    c.addEventListener(type==='checkbox'||options?'change':'input',write);
    if(type==='checkbox')wrap.append(c,document.createTextNode(label));else wrap.append(el('span','',label),c);
    return wrap;
  }

  /* editor de una lista de extras: `scope` es 'common' o el id del plato */
  function extrasEditor(scope,list,write,read){
    /* leer la lista actual al guardar, no la del último repintado: dos ediciones seguidas no se pisan */
    const fresh=()=>clone(read?read():list)||[];
    const box=el('div','ord-s-extras');box.dataset.ordExtras=scope;
    list.forEach((x,i)=>{
      const row=el('div','ord-s-extra');
      const label=el('input');label.type='text';label.value=x.label||'';label.placeholder='Extra';label.dataset.ordExtraLabel=`${scope}:${i}`;
      const price=el('input');price.type='text';price.inputMode='decimal';price.value=x.price??'';price.placeholder='Precio';price.dataset.ordExtraPrice=`${scope}:${i}`;
      const rm=el('button','','Quitar');rm.type='button';rm.dataset.ordExtraRemove=`${scope}:${i}`;
      const commit=()=>{const l=fresh();if(!l[i])return;l[i]={...l[i],label:label.value,price:M().parsePrice(price.value)??price.value};write(l)};
      label.addEventListener('change',commit);price.addEventListener('change',commit);
      rm.onclick=()=>write(fresh().filter((_,k)=>k!==i));
      row.append(label,price,rm);box.append(row);
    });
    const add=el('button','','Añadir extra');add.type='button';add.dataset.ordExtraAdd=scope;
    add.onclick=()=>write([...fresh(),{id:`extra-${Date.now().toString(36)}`,label:'Nuevo extra',price:1}]);
    box.append(add);
    return box;
  }

  /* variantes de precio de un plato (media / entera…): etiqueta y precio; vacío = sin variantes */
  function variantsEditor(dishId,list,write,read){
    const fresh=()=>clone(read?read():list)||[];
    const box=el('div','ord-s-extras ord-s-variants');box.dataset.ordVariants=dishId;
    list.forEach((x,i)=>{
      const row=el('div','ord-s-extra');
      const label=el('input');label.type='text';label.value=x.label||'';label.placeholder='Variante';label.dataset.ordVariantLabel=`${dishId}:${i}`;
      const price=el('input');price.type='text';price.inputMode='decimal';price.value=x.price??'';price.placeholder='Precio';price.dataset.ordVariantPrice=`${dishId}:${i}`;
      const rm=el('button','','Quitar');rm.type='button';rm.dataset.ordVariantRemove=`${dishId}:${i}`;
      const commit=()=>{const l=fresh();if(!l[i])return;l[i]={...l[i],label:label.value,price:M().parsePrice(price.value)??price.value};write(l)};
      label.addEventListener('change',commit);price.addEventListener('change',commit);
      rm.onclick=()=>write(fresh().filter((_,k)=>k!==i));
      row.append(label,price,rm);box.append(row);
    });
    const add=el('button','','Añadir variante');add.type='button';add.dataset.ordVariantAdd=dishId;
    add.onclick=()=>{const l=fresh();write([...l,{id:`variante-${Date.now().toString(36)}`,label:l.length?'Entera':'Media',price:l.length?(l[l.length-1].price||0):1}])};
    box.append(add);
    return box;
  }

  /* 5.16 · lo vendido hoy vive en el navegador (nivel 1): para probar, se puede empezar el día de nuevo */
  function batchReset(){
    const w=el('div','ord-s-field');
    const b=el('button','','Empezar el día de nuevo (vendidas a 0)');b.type='button';b.dataset.ordBatchReset='1';
    b.onclick=()=>{window.RestaurantOrder?.resetBatchDay?.();render()};
    w.append(b,el('small','ord-s-hint','Las unidades vendidas se guardan en este navegador y vuelven a 0 cada día. Compartirlas entre clientes necesita el backend (Fase C).'));
    return w;
  }
  function show(id){
    window.RestaurantStudioShell?.close?.();
    setTimeout(()=>window.RestaurantProductDetail?.open?.(id),160);
  }

  function showPizza(id){
    window.RestaurantStudioShell?.close?.();
    const P=window.RestaurantPizzaSliceOrbit,i=(get('pizzaSliceOrbit.products')||[]).findIndex(p=>p&&p.id===id);
    if(P&&i>=0)P.goTo(i);
    setTimeout(()=>window.RestaurantProductDetail?.open?.(null,{via:'api'}),i>=0?900:160);
  }
  function setAvailability(id,unavailable){
    set(`${KEY}.unavailable`,M().withUnavailable(get(`${KEY}.unavailable`),id,unavailable));
  }

  function render(){
    if(!built||!panel)return;
    panel.querySelectorAll('[data-ord-path]').forEach(c=>{
      if(document.activeElement===c)return;
      const v=get(c.dataset.ordPath);
      if(c.type==='checkbox')c.checked=c.dataset.ordPath.endsWith('.fly')||c.dataset.ordPath.endsWith('.drinks.enabled')?v!==false:!!v;else if(v!==undefined&&v!==null)c.value=v;
    });
    const raw=get(KEY)||{},s=M().normalize(raw);
    const common=panel.querySelector('[data-ord-common]');
    common.replaceChildren(extrasEditor('common',clone(raw.commonExtras)||[],l=>set(`${KEY}.commonExtras`,l),()=>get(`${KEY}.commonExtras`)));
    const open=new Set([...panel.querySelectorAll('details[data-ord-dish][open]')].map(d=>d.dataset.ordDish));
    const body=panel.querySelector('[data-ord-body]');body.replaceChildren();
    const list=window.RestaurantOrder?.dishes?.()||get('dishes')||[];
    /* Las pizzas de Pizza Slice Orbit también se piden (Class 32 · #155): sus variantes, extras y hornada se
       configuran aquí igual que los de un plato. Sólo se listan con esa órbita activa: sin ella no tienen ficha. */
    const ids=new Set(list.map(d=>d?.id));
    const pizzaList=get('motion.orbitalStyle')==='pizza-slice-orbit'
      ?(window.RestaurantOrder?.pizzas?.()||(get('pizzaSliceOrbit.products')||[]).filter(p=>p&&p.id&&!ids.has(p.id)).map(p=>({id:p.id,name:p.name||p.id,price:p.price??null,image:p.image||''})))
      :[];
    const drinks=s.drinks.enabled?M().drinks(get('modules.cellar')):[];
    const cat=M().catalog(list.concat(pizzaList),s,drinks);
    const quick=panel.querySelector('[data-ord-availability]');quick.replaceChildren();
    [...list,...pizzaList,...drinks].forEach(item=>{
      const d=cat.get(item?.id);if(!d)return;
      const unavailable=s.unavailable.includes(d.id);
      const b=el('button',`ord-s-availability${unavailable?' is-unavailable':''}`);
      b.type='button';b.dataset.ordAvailability=d.id;b.setAttribute('aria-pressed',String(unavailable));
      b.setAttribute('aria-label',`${unavailable?'Reactivar':'Marcar agotado'}: ${d.name}`);
      b.append(el('strong','',d.name),el('span','',unavailable?'Agotado · reactivar':'Disponible · agotar'));
      b.onclick=()=>setAvailability(d.id,!unavailable);
      quick.append(b);
    });
    const card=(d,pizza)=>{
      const info=cat.get(d.id);
      const box=el('details','ord-s-card');box.dataset.ordDish=d.id;box.open=open.has(d.id);if(pizza)box.dataset.ordPizza='1';
      const sum=el('summary');
      const th=el('img','ord-s-thumb');th.alt='';th.src=info?.image||'';
      const price=info?.price===null?'Precio a consultar':M().format(info.price,s);
      sum.append(th,el('strong','',d.name||d.id),el('span','ord-s-price',price));
      const orderable=el('label','ord-s-field ord-s-check');
      const cb=el('input');cb.type='checkbox';cb.checked=!s.unavailable.includes(d.id);cb.dataset.ordOrderable=d.id;
      cb.addEventListener('change',()=>setAvailability(d.id,!cb.checked));
      orderable.append(cb,document.createTextNode('Se puede pedir desde la web'));
      const where=pizza?'El precio se edita en «Motion» → «Pizza Slice Orbit» → «Las ocho porciones».':'El precio se edita en «Platos».';
      const hint=el('small','ord-s-hint',info?.price===null?`Sin precio legible ${pizza?'la pizza':'el plato'} queda «a consultar» y no se puede añadir. ${where}`:where);
      const dishList=clone(M().rawDishExtras(raw.dishExtras,d.id))||[];
      const ed=extrasEditor(d.id,dishList,l=>set(`${KEY}.dishExtras`,M().withDishExtras(clone(get(`${KEY}.dishExtras`)),d.id,l)),()=>M().rawDishExtras(get(`${KEY}.dishExtras`),d.id));
      const varList=clone(M().rawDishVariants(raw.variants,d.id))||[];
      const ved=variantsEditor(d.id,varList,l=>set(`${KEY}.variants`,M().withDishVariants(clone(get(`${KEY}.variants`)),d.id,l)),()=>M().rawDishVariants(get(`${KEY}.variants`),d.id));
      const vhint=el('small','ord-s-hint','Con variantes, el precio es el de la variante elegida (el de la carta deja de contar); los extras se suman encima.');
      const see=el('button','','Ver la ficha ↗');see.type='button';see.dataset.ordShow=d.id;see.onclick=()=>pizza?showPizza(d.id):show(d.id);
      /* 5.16 · unidades de hoy (vacío = sin límite) y lo que queda ahora */
      const bw=el('label','ord-s-field');const bi=el('input');bi.type='number';bi.min='0';bi.step='1';bi.inputMode='numeric';bi.placeholder='Sin límite';
      bi.value=d.id in s.batch.units?String(s.batch.units[d.id]):'';bi.dataset.ordBatchUnits=d.id;
      bi.addEventListener('change',()=>set(`${KEY}.batch.items`,M().withBatchUnits(clone(get(`${KEY}.batch.items`)),d.id,bi.value)));
      const bnow=window.RestaurantOrder?.batch?.(d.id);
      bw.append(el('span','','Unidades de hoy (hornada)'),bi);
      const bh=el('small','ord-s-hint',!s.batch.enabled?'El contador de hornada está apagado (arriba).':bnow?.limited?`Ahora: ${bnow.text} · vendidas hoy ${bnow.sold} · en la bolsa ${bnow.inBag}`:'Sin límite: no se muestra contador.');
      bh.dataset.ordBatchNow=d.id;
      box.append(sum,orderable,hint,el('p','ord-s-sub','Variantes de precio (media / entera…)'),ved,vhint,el('p','ord-s-sub','Extras de este plato'),ed,bw,bh,see);
      return box;
    };
    list.filter(d=>d&&d.id&&d.enabled!==false).forEach(d=>body.append(card(d,false)));
    if(pizzaList.length){
      const h=el('h4','ord-s-group','Pizzas (Pizza Slice Orbit)');h.dataset.ordPizzas='1';
      body.append(h);
      pizzaList.forEach(d=>body.append(card(d,true)));
    }
    status(s);
  }
  /* el estado se actualiza siempre, también mientras el foco sigue en la casilla «Publicar» (antes quedaba «Sin publicar») */
  function status(s=M().normalize(get(KEY)||{})){
    const st=panel?.querySelector('[data-ord-status]');
    const t=window.RestaurantOrder?.state?.();
    if(st)st.textContent=s.enabled?`Publicado · salida: ${({simulated:'prueba',whatsapp:'WhatsApp',link:'enlace',online:'pago online'})[s.output.mode]}${t?` · en la bolsa ahora: ${t.count}`:''}`:'Sin publicar: la web no muestra la bolsa ni el bloque de pedido.';
  }

  function build(){
    if(built)return;built=true;
    panel=el('section','studio-panel ord-s-panel');panel.dataset.panel='order';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','CLASS 32 · PEDIDO'),el('h3','','Pedido'),
      el('p','','La ficha de cada plato permite elegir extras y cantidad y añadirlo a una bolsa. La bolsa se guarda en el navegador del cliente. Sin pagos: el pedido sale en prueba, por WhatsApp o hacia tu página de pedidos.'));
    const s=M().normalize(get(KEY));
    const g=el('div','ord-s-globals');
    const num=v=>{const n=M().parsePrice(v);return n===null?v:n};
    g.append(
      field('Publicar el pedido',{type:'checkbox',value:s.enabled,path:`${KEY}.enabled`}),
      field('Salida del pedido',{value:s.output.mode,path:`${KEY}.output.mode`,options:[['simulated','Prueba: se registra en el navegador, sin envío ni cobro'],['whatsapp','WhatsApp: se abre con el pedido escrito'],['link','Enlace: a la página de pedidos del restaurante'],['online','Pago online con tarjeta (carta publicada y cobros de Stripe activos)']]}),
      field('Teléfono de WhatsApp (vacío = el del módulo WhatsApp)',{value:s.output.whatsapp.phone,path:`${KEY}.output.whatsapp.phone`,attrs:{inputmode:'tel',placeholder:'+34 …'}}),
      field('Primera línea del mensaje',{value:s.output.whatsapp.intro,path:`${KEY}.output.whatsapp.intro`}),
      field('Enlace de pedidos (https)',{value:s.output.link.url,path:`${KEY}.output.link.url`,attrs:{placeholder:'https://'}}),
      field('Texto del botón de enlace',{value:s.output.link.label,path:`${KEY}.output.link.label`}),
      field('Moneda',{value:s.currency,path:`${KEY}.currency`,options:[['EUR','Euro (€)'],['USD','Dólar ($)'],['GBP','Libra (£)'],['MXN','Peso mexicano']]}),
      field('Vuelo del plato a la bolsa',{type:'checkbox',value:s.fly,path:`${KEY}.fly`}),
      field('Vinos de la Bodega por copa y botella (si la Bodega está publicada)',{type:'checkbox',value:s.drinks.enabled,path:`${KEY}.drinks.enabled`}),
      el('p','ord-s-sub','Objetivo de la bolsa'),
      field('Mostrar objetivo',{type:'checkbox',value:s.goal.enabled,path:`${KEY}.goal.enabled`}),
      field('Importe',{value:s.goal.amount,path:`${KEY}.goal.amount`,attrs:{inputmode:'decimal'},parse:num}),
      field('Premio',{value:s.goal.reward,path:`${KEY}.goal.reward`}),
      field('Texto mientras falta ({rest}, {reward})',{value:s.goal.pending,path:`${KEY}.goal.pending`}),
      field('Texto al conseguirlo ({reward})',{value:s.goal.reached,path:`${KEY}.goal.reached`}),
      el('p','ord-s-sub','Hornada del día (5.16)'),
      field('Contar las unidades del día («Quedan N de hoy»)',{type:'checkbox',value:s.batch.enabled,path:`${KEY}.batch.enabled`}),
      field('Avisar de «últimas» desde',{type:'number',value:s.batch.low,path:`${KEY}.batch.low`,attrs:{min:'0',step:'1',inputmode:'numeric'},parse:v=>Math.max(0,Math.floor(Number(v)||0))}),
      field('Texto ({n} = las que quedan)',{value:s.batch.labels.left,path:`${KEY}.batch.labels.left`}),
      field('Texto de las últimas ({n})',{value:s.batch.labels.low,path:`${KEY}.batch.labels.low`}),
      field('Texto de agotado',{value:s.batch.labels.soldOut,path:`${KEY}.batch.labels.soldOut`}),
      batchReset(),
      el('p','ord-s-sub','Textos'),
      field('Botón «Pedido»',{value:s.labels.bag,path:`${KEY}.labels.bag`}),
      field('Título de la bolsa',{value:s.labels.title,path:`${KEY}.labels.title`}),
      field('Nombre de las variantes en la ficha',{value:s.labels.variant,path:`${KEY}.labels.variant`}),
      field('Botón de añadir',{value:s.labels.add,path:`${KEY}.labels.add`}));
    const common=el('div');common.dataset.ordCommon='1';
    const availability=el('div','ord-s-availability-list');availability.dataset.ordAvailability='1';
    const body=el('div','ord-s-body');body.dataset.ordBody='1';
    const note=el('p','studio-help');note.dataset.ordStatus='1';
    const st=el('style');st.textContent=`
      .ord-s-panel .ord-s-globals{display:grid;gap:10px;margin:14px 0}
      .ord-s-panel .ord-s-field{display:grid;gap:6px;font-size:12px}
      .ord-s-panel .ord-s-check{display:flex;gap:8px;align-items:center}
      .ord-s-panel .ord-s-sub{margin:10px 0 0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
      .ord-s-panel .ord-s-card{border:1px solid #2f2e2a;border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}
      .ord-s-panel .ord-s-card summary{display:flex;gap:10px;align-items:center;cursor:pointer}
      .ord-s-panel .ord-s-price{margin-left:auto;font-size:12px;opacity:.75}
      .ord-s-panel .ord-s-thumb{width:36px;height:36px;object-fit:cover;border-radius:50%;background:#1d1c1a}
      .ord-s-panel .ord-s-hint{font-size:11px;opacity:.65}
      .ord-s-panel .ord-s-extras{display:grid;gap:6px}
      .ord-s-panel .ord-s-extra{display:grid;grid-template-columns:1fr 84px auto;gap:6px}
      .ord-s-panel .ord-s-extras>button,.ord-s-panel .ord-s-card>button{justify-self:start}
      .ord-s-panel .ord-s-availability-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:8px 0 16px}
      .ord-s-panel .ord-s-availability{min-height:48px;display:grid;gap:3px;text-align:left;border:1px solid #48533b;background:#20251c}
      #studio .ord-s-panel button.ord-s-availability, #studio .ord-s-panel button.ord-s-availability > :is(strong,span){color:#fffaf0;overflow-wrap:anywhere}
      #studio .ord-s-panel .ord-s-availability span{font-size:12px;opacity:1}
      .ord-s-panel .ord-s-availability.is-unavailable{border-color:#7b453d;background:#2c1e1b}
      @media(max-width:640px){.ord-s-panel .ord-s-availability-list{grid-template-columns:1fr}}`;
    panel.append(intro,note,g,el('h4','','Disponibilidad rápida'),availability,el('p','studio-help','Un toque retira o reactiva el plato o vino. La hornada diaria se mantiene separada.'),el('h4','','Extras para toda la carta'),common,el('h4','','Plato a plato'),body,st);
    if(new URLSearchParams(location.search).get('idioma')==='en'){
      st.textContent+='.en-editor{padding:16px;background:#fffaf0;color:#242b22}.en-editor summary{cursor:pointer;font:600 17px system-ui}.en-editor textarea,.en-editor select{width:100%}.en-editor output{display:block;padding:10px 0}';
      import('./menu-english.mjs').then(m=>m.mount(panel));
    }
    /* la firma de alérgenos: con ?cocina=ensayo para probar; en el Studio normal, DORMIDA, como M04 (RESTAURANT_KITCHEN_REVIEW_TEST) */
    const cocina=()=>{
      if(panel.querySelector('.kitchen-review'))return;
      st.textContent+=`
        .kitchen-review{background:#fffaf0;color:#242b22;padding:16px;border:1px solid #878a79;border-radius:12px}
        .kitchen-review summary{font:600 19px system-ui;cursor:pointer}
        .kitchen-review fieldset{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));border:1px solid #bdb8ac;margin:12px 0;padding:10px}
        #studio .kitchen-review label{display:flex;flex-direction:row;align-items:center;gap:6px;min-height:32px;font:14px system-ui;letter-spacing:normal;text-transform:none;color:#242b22}
        #studio .kitchen-review input[type=checkbox]{width:18px;height:18px}
        .kitchen-review output,.kitchen-review small{display:block;margin-top:8px}
      `;
      import('./kitchen-review.mjs').then(m=>m.mount(panel));
    };
    if(new URLSearchParams(location.search).get('cocina')==='ensayo')cocina();
    else if(window.RestaurantCloudPreview?.saveKitchen&&location.protocol!=='file:'&&!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))
      fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'cocina-status'})})
        .then(async r=>{const d=await r.json();if(r.ok&&d.ok===true&&d.enabled===true)cocina()}).catch(()=>{});
    if(new URLSearchParams(location.search).get('especiales')==='ensayo')specialEditor(availability);
    document.querySelector('#studio-scroll')?.append(panel);
    render();
  }

  function specialEditor(availability){
    const box=el('fieldset','ord-s-special');
    box.append(el('legend','','Especial del día · Ensayo privado'));
    const controls={};
    for(const [name,label,type] of [
      ['id','Plato','select'],['zone','Zona horaria del local','text'],
      ['start','Inicio','datetime-local'],['end','Fin','datetime-local'],
      ['restock','Recordatorio de reposición (opcional)','datetime-local']]){
      const wrap=el('label','ord-s-field',label);
      const input=el(type==='select'?'select':'input');
      input.name=name;
      if(type==='select'){
        for(const dish of window.RestaurantOrder.dishes().filter(d=>d?.enabled!==false&&d?.id)){
          input.append(new Option(dish.name,dish.id));
        }
      }else input.type=type;
      if(name==='zone')input.value='Europe/Madrid';
      controls[name]=input;
      wrap.append(input);box.append(wrap);
    }
    const path=KEY+'.specialPreview';
    const saved=get(path);
    for(const [k,input] of Object.entries(controls))if(saved?.[k])input.value=saved[k];
    const result=el('output'),run=el('button','','Guardar horario'),clear=el('button','','Retirar horario');
    let describe, timer, editing=false;
    const invalid='Revisa el plato, la zona horaria y las fechas.';
    function refreshSpecial(){
      clearTimeout(timer);
      const plan=get(path);
      if(editing||!describe||!plan)return;
      try{
        const status=describe(plan,get(KEY+'.unavailable')||[]);
        if(result.textContent!==status)result.textContent=status;
        timer=setTimeout(refreshSpecial,60020-Date.now()%60000);
      }catch{result.textContent=invalid}
    }
    document.addEventListener('restaurant:config-applied',refreshSpecial);
    document.addEventListener('visibilitychange',refreshSpecial);
    import('./restaurant-special.mjs').then(module=>{
      describe=module.describe;
      refreshSpecial();
    }).catch(()=>{result.textContent='No se pudo cargar el horario. Vuelve a intentarlo.'});
    clear.type='button';
    clear.onclick=()=>{
      clearTimeout(timer);
      editing=false;
      set(path,null);
      result.textContent='Horario retirado';
    };
    run.type='button';
    run.onclick=async()=>{
      try{
        if(!describe)describe=(await import('./restaurant-special.mjs')).describe;
        const plan=Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c.value]));
        if(!plan.id)throw new Error('Selecciona un plato.');
        describe(plan,get(KEY+'.unavailable')||[]);
        editing=false;
        set(path,plan);
        refreshSpecial();
      }catch{result.textContent=invalid}
    };
    box.oninput=()=>{editing=true;clearTimeout(timer);result.textContent='Cambios sin guardar'};
    box.append(run,clear,result,el('p','studio-help','Un especial por borrador. Visible en Carta sencilla durante la franja. No reactiva la venta.'));
    box.style.display='grid';
    box.style.gap='10px';
    availability.after(box);
  }

  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||button)return !!button;
    button=el('button','','Pedido');button.type='button';button.dataset.panel='order';
    nav.insertBefore(button,nav.querySelector('[data-panel="project"]')||null);
    button.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===button));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.orderStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const a=document.activeElement;
      if(built&&panel)status();
      if(panel&&!panel.hidden&&a&&panel.contains(a)&&(a.dataset.ordPath||a.dataset.ordExtraLabel||a.dataset.ordExtraPrice||a.dataset.ordVariantLabel||a.dataset.ordVariantPrice))return;
      render();
    });
  });
  const timer=setInterval(()=>{if(install()&&cfg()?.get)clearInterval(timer)},120);
  setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantOrderStudio=Object.freeze({open(){install();button?.click()},render});
})();
