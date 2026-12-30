/* Momentos en Studio (27/12/2026) · monta las piezas elegidas en la web de cada restaurante, con SUS datos.
   · Solo se descarga si el proyecto tiene alguna pieza puesta en `modules.momentos`; y solo se ve si el servidor responde
     heroes-status encendido (HEROES_WOW_TEST=1, nunca en Producción). Apagado, error o duda: la web de siempre, intacta.
   · Sitio: La Persiana (o La Sobremesa, si se elige) abre la página y la portada queda oculta, no borrada. Las Horas, Vaho, Antojo,
     el Tirón y la Pizarra van antes de la carta; La Cuenta, La Croqueta, Mordisco y Se Oye Rico, después; Te Invito, ¿Cuántos Sois?
     y La Sobremesa, antes de reservar. Una Barra y La Cuchara, delante de ellas; Mundo en Miniatura, tras la carta, y El Retorno el último. La Conserva solo aparece al abrir el código de la mesa (#tarro) o si este
     navegador ya guarda un tarro. Marcado a Fuego solo aparece a quien ya tiene sellos en su tarjeta (C38): un socio del QR en su móvil o un cliente con la sesión abierta. La Vela solo aparece si en este navegador hay una reserva; una invitación abierta (#i=…) sale la primera.
   · Pizarra en vivo: mientras se mira, pregunta cada 15 s por el menú de hoy; solo cambian los renglones que cambian.
   · Los botones usan lo que la web ya tiene (reserva, carta, pedido). Desde aquí no se envía nada.
   DORMIDO. Ver docs/MOMENTOS-EN-STUDIO.md */
(function(root){
  'use strict';
  if(root.MomentosWeb)return;
  const doc=root.document,NIL='00000000-0000-4000-8000-000000000000',KINDS=['persiana','vaho','pizarra','cuenta','sobremesa','vela','invito','croqueta','mordisco','antojo','oye','horas','mantel','cuantos','fuego','conserva','retorno','cuchara','mundo','barra'];
  const NAMES={persiana:'La Persiana',vaho:'Vaho',pizarra:'Menú del día',cuenta:'La cuenta, al revés',sobremesa:'La sobremesa al revés',vela:'La vela de tu reserva',invito:'Te invito',croqueta:'La última croqueta',mordisco:'Mordisco',antojo:'Antojo',oye:'Se oye rico',horas:'Las horas de la casa',mantel:'Tirón de mantel',cuantos:'¿Cuántos sois?',fuego:'Marcado a fuego',conserva:'La conserva',retorno:'El retorno',cuchara:'La cuchara',mundo:'Mundo en miniatura',barra:'La barra de la casa, año a año'},POLL=15000,SLOW=60000;
  const cfg=k=>root.RestaurantStudioConfig?.get?.(k);
  const isLocal=()=>root.location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname);
  const post=(body,ms=8000)=>{const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
    return fetch('/api/quotes',{method:'POST',cache:'no-store',signal:ac.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async r=>({status:r.status,ok:r.ok,...await r.json().catch(()=>({}))})).finally(()=>clearTimeout(t))};
  let statusPromise=null;
  /* en localhost no se pregunta (pruebas estáticas sin /api): apagado */
  const serverOn=(force=false)=>!force&&isLocal()?Promise.resolve(false):statusPromise??=post({restaurantId:root.RestaurantLocal?.id()||NIL,action:'heroes-status'}).then(d=>d.ok&&d.ok===true&&d.enabled===true).catch(()=>{statusPromise=null;return false});

  /* ───────── descargas: solo lo que hace falta y solo una vez ───────── */
  const got={};
  const js=(src,ready)=>got[src]??=ready?.()?Promise.resolve():new Promise((r,x)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>r();n.onerror=()=>{delete got[src];n.remove();x(new Error(src))};doc.head.append(n)});
  const css=(href,wait)=>got[href]??=new Promise(r=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.dataset.momentos='1';if(wait)l.onload=l.onerror=()=>r();else r();doc.head.append(l)});
  const model=()=>js('momentos-datos.js',()=>root.MomentosDatos).then(()=>js('momentos-local.js',()=>root.MomentosLocal));
  const jarModel=()=>js('momentos-cena-datos.js',()=>root.MomentosCenaDatos).then(()=>js('momentos-volver-datos.js',()=>root.MomentosVolverDatos));
  async function engine(kinds){
    await model();
    /* el rótulo y la tiza se pintan en un lienzo: sin su letra a tiempo saldrían con otra. Se espera, pero no para siempre */
    const letters=css('assets/fuentes/css/momentos.css',true)
      .then(()=>Promise.all(['700 40px "Barlow Condensed"','600 20px "Barlow Condensed"','40px "Caveat Brush"'].map(f=>doc.fonts.load(f)))).catch(()=>{});
    await Promise.all([Promise.race([letters,new Promise(r=>setTimeout(r,3000))]),css('momentos.css',true),js('momentos.js',()=>root.Momentos?.vaho)]);
    /* los estilos, en su orden; los motores de los lotes 3 a 6 usan piezas del 2 */
    const hrs=['horas','mantel','cuantos'].some(k=>kinds.includes(k)),back=['fuego','conserva','retorno'].some(k=>kinds.includes(k)),craft=['cuchara','mundo','barra'].some(k=>kinds.includes(k)),cena=hrs||back||craft||['sobremesa','vela','invito','oye'].some(k=>kinds.includes(k)),taste=['croqueta','mordisco','antojo','oye'].some(k=>kinds.includes(k));
    if(cena)await Promise.all([css('momentos-cena.css',true),js('momentos-cena-datos.js',()=>root.MomentosCenaDatos).then(()=>js('momentos-cena.js',()=>root.Momentos?.sobremesa))]);
    if(taste)await Promise.all([css('momentos-antojo.css',true),js('momentos-antojo-datos.js',()=>root.MomentosAntojoDatos).then(()=>js('momentos-antojo.js',()=>root.Momentos?.croqueta))]);
    if(hrs)await Promise.all([css('momentos-horas.css',true),js('momentos-horas-datos.js',()=>root.MomentosHorasDatos).then(()=>js('momentos-horas.js',()=>root.Momentos?.horas))]);
    if(back)await Promise.all([css('momentos-volver.css',true),jarModel().then(()=>js('momentos-volver.js',()=>root.Momentos?.conserva))]);
    if(craft)await Promise.all([css('momentos-oficio.css',true),js('momentos-oficio-datos.js',()=>root.MomentosOficioDatos).then(()=>js('momentos-oficio.js',()=>root.Momentos?.cuchara))]);
    if(kinds.some(k=>k==='pizarra'||k==='cuenta'))await js('momentos-mesa.js',()=>root.Momentos?.pizarra);
    if(kinds.includes('vaho'))await js('class41-reservations-weather.js',()=>root.RestaurantReservationsWeather).catch(()=>{});
  }

  /* ───────── fotos del cristal ───────── */
  const far=u=>{try{const x=new URL(u,root.location.href);return /^https?:$/.test(x.protocol)&&x.origin!==root.location.origin?x.origin:''}catch{return ''}};
  const load=(src,cors)=>new Promise(r=>{const i=new Image();if(cors)i.crossOrigin='anonymous';i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  const grant={};
  /* un servidor de fotos sin permiso para WebGL no deja sin cristal: se usa el dibujo sin refracción */
  const glassOk=u=>{const o=far(u);return o?grant[o]??=load(u,true).then(i=>!!i):Promise.resolve(true)};
  const photo=async url=>far(url)&&!await glassOk(url)?load(url,false):load(url,!!far(url));
  /* ¿es un recorte sin fondo? Si el servidor no deja mirar la foto, se trata como una foto normal */
  function bare(i){
    const p=doc.createElement('canvas');p.width=p.height=8;
    try{const x=p.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,8,8);const a=x.getImageData(0,0,8,8).data;return [3,31,227,255].filter(k=>a[k]<40).length>=3}catch{return false}
  }
  async function scene(url,size){
    const i=await photo(url);if(!i)return null;
    const iw=i.naturalWidth||1,ih=i.naturalHeight||1,cut=bare(i);
    if(!cut&&!size)return i;
    /* un recorte sin fondo se posa en una mesa: a pantalla completa, solo, flotaría en negro. Con size, siempre cuadrada */
    const wide=!!size||root.innerWidth>root.innerHeight,W=size||(wide?1920:1080),H=size||(wide?1200:1920),c=doc.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d');if(!cut){const s=Math.max(W/iw,H/ih);x.imageSmoothingQuality='high';x.drawImage(i,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s);c.detail=Math.min(iw,ih);return c}
    const t=await load('assets/momentos/mesa.webp');x.fillStyle='#2a1c12';x.fillRect(0,0,W,H);
    if(t){const s=Math.max(W/t.width,H/t.height);x.drawImage(t,(W-t.width*s)/2,(H-t.height*s)/2,t.width*s,t.height*s)}
    const k=Math.min(W*(wide?.62:1.04)/iw,H*(wide?.84:.6)/ih)*(size?1.12:1),w=iw*k,h=ih*k,cx=W/2,cy=H*(size?.5:wide?.47:.42);
    x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=60;x.shadowOffsetX=18;x.shadowOffsetY=34;x.drawImage(i,cx-w/2,cy-h/2,w,h);x.restore();c.detail=iw/w*W;return c;
  }
  /* Antojo: el plato entero, cuadrado, y su detalle, que es un trozo del centro de la MISMA foto. Cuanto menos grande es la
     foto, menos se acerca, para que no se vea borrosa */
  const SQ=1400;
  function closeup(url){
    let z=.4;const whole=scene(url,SQ),macro=whole.then(c=>{if(!c)return null;z=Math.min(.72,Math.max(.36,620/(c.detail||SQ)));const n=Math.round(SQ*z),m=doc.createElement('canvas'),s=Math.round((SQ-n)/2);m.width=m.height=n;m.getContext('2d').drawImage(c,s,s,n,n,0,0,n,n);return m});
    return macro.then(m=>m?{src:()=>whole,macro:()=>macro,focus:[.5,.5,z]}:null);
  }

  /* La Cuchara curva una foto de proporción fija: la del local, sea como sea, se recorta por el centro */
  async function crop(url,ratio){
    const i=await photo(url);if(!i)return null;const iw=i.naturalWidth||1,ih=i.naturalHeight||1,w=Math.min(iw,ih*ratio),h=w/ratio,c=doc.createElement('canvas');
    c.width=Math.round(Math.min(2048,w));c.height=Math.round(c.width/ratio);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,(iw-w)/2,(ih-h)/2,w,h,0,0,c.width,c.height);return c;
  }

  /* ───────── una pieza en su sección ───────── */
  const hour=(iso,tz)=>{try{return new Intl.DateTimeFormat('es-ES',{hour:'numeric',minute:'2-digit',timeZone:tz}).format(new Date(iso))}catch{return ''}};
  const stamp=(live,tz)=>`${live?.updatedAt?`Escrito hoy a las ${hour(live.updatedAt,tz)} · `:''}Alérgenos: pregunta en sala`;
  async function mountPiece(section,kind,plan,ctx={}){
    const M=root.Momentos,o=plan[kind].opts,has=ctx.has||(()=>true),action=ctx.action||(()=>{});
    const cta=[['Reservar mesa','reserve'],['Ver la carta','menu']].filter(([,k])=>has(k));
    section.classList.add('mo');section.setAttribute('aria-label',NAMES[kind]);
    if(kind==='persiana')return M.persiana(section,{...o,heading:ctx.heading,cta,action});
    if(kind==='vaho'){const ok=(await Promise.all([...new Set(Object.values(o.dishes).map(d=>d.image))].map(glassOk))).every(Boolean);
      return M.vaho(section,{...o,dishes:Object.fromEntries(Object.entries(o.dishes).map(([k,d])=>[k,{...d,image:()=>scene(d.image)}])),climate:ctx.climate,webgl:ok,cta:cta.slice().reverse(),action})}
    if(kind==='pizarra')return M.pizarra(section,{...o,menu:ctx.menu||plan.pizarra.base,stamp:stamp(ctx.live,plan.pizarra.tz),cta,action});
    const order=has('order'),MD=root.MomentosLocal.MEDIA,step=[['Reservar mesa','reserve'],['Ver la carta','menu']].filter(([,k])=>has(k));
    if(kind==='sobremesa')return M.sobremesa(section,{...o,level:ctx.heading,media:MD.sobremesa,action});
    if(kind==='vela'){const b=ctx.booking;return M.vela(section,{...MD.vela,tz:plan.vela.tz,booking:b,can:ctx.can||['cancel'],action,
      help:[b.demo?'Reserva de demostración: no hay ninguna mesa guardada.':b.status==='requested'?'Al pedirla, el restaurante aún tenía que confirmarla.':'','Para cambiar la hora o avisar de un retraso, llama al restaurante.'].filter(Boolean).join(' ')})}
    if(kind==='invito'){const list=ctx.code!=null?o.all:o.dishes,round=await Promise.all(list.map(async d=>{const i=await photo(d.image);return i?!bare(i):null}));
      return M.invito(section,{schedule:o.schedule,phrases:o.phrases,media:MD.invito,code:ctx.code,link:ctx.link,action,dishes:list.map((d,i)=>({...d,top:d.image,round:round[i]})).filter(d=>d.round!==null)})}
    if(kind==='croqueta'||kind==='mordisco')return M[kind](section,{...o,...(kind==='croqueta'?{media:MD.croqueta}:MD.mordisco),order,cta:step,action});
    if(kind==='antojo'){const shots=await Promise.all(o.items.map(i=>closeup(i.image)));return M.antojo(section,{menu:o.menu,items:o.items.map((x,i)=>shots[i]&&{...x,...shots[i]}).filter(Boolean),order,cta:step,action})}
    if(kind==='oye'){const ok=(await Promise.all(o.items.map(i=>i.image?glassOk(i.image):true))).every(Boolean);
      return M.oye(section,{menu:o.menu,items:o.items.map(({image,...x})=>image?{...x,src:()=>scene(image,1000)}:x),webgl:ok,order,cta:step,action})}
    const can=['reserve','menu'].filter(has),SAMPLE='Imagen orientativa.';
    if(kind==='horas')return M.horas(section,{...o,media:MD.horas,can,sample:SAMPLE,action});
    if(kind==='mantel'){
      /* los platos de la mesa son los suyos si sus dos fotos cargan; si no, dos de la plataforma, y se dice */
      const own=o.plates.length===2?await Promise.all(o.plates.map(u=>photo(u))):[],mine=own.length===2&&own.every(Boolean),T=MD.mantel;
      return M.mantel(section,{...o,cards:o.cards.map(c=>({...c,cloth:T.cloth[c.key]})),things:[...(mine?o.plates.map((src,i)=>({src,round:!bare(own[i])})):T.plates.map(src=>({src}))),...T.props],layout:T.layout,can,sample:mine&&!o.mixed?'':SAMPLE,action})}
    if(kind==='cuantos'){const c=o.contact,tel=c?.type==='tel';
      return M.cuantos(section,{...o,online:has('reserve')?o.online:0,media:MD.cuantos,sample:SAMPLE,action,
        ask:c&&{label:tel?'Llamar para un grupo de':'Pedir presupuesto para',note:tel?`Teléfono del restaurante: ${c.value}.`:`Se abre ${c.type==='wa'?'WhatsApp':'tu correo'} con el mensaje escrito. Lo envías tú.`}})}
    if(kind==='fuego')return M.fuego(section,{...o,media:MD.fuego,visits:ctx.visits||[],seen:ctx.seen,onSeen:ctx.onSeen,demo:ctx.demo,stamp:ctx.stamp,can,action});
    if(kind==='conserva')return M.conserva(section,{...o,media:MD.conserva,id:ctx.id,storage:ctx.storage,url:ctx.url,visit:ctx.visit&&{...ctx.visit,dishes:o.dishes},stamp:[ctx.stamp,SAMPLE].filter(Boolean).join(' '),can,action});
    if(kind==='retorno'){const pics=await Promise.all(o.dishes.map(d=>photo(d.src)));return M.retorno(section,{...o,media:MD.retorno,dishes:o.dishes.map((d,i)=>({...d,round:!!pics[i]&&!bare(pics[i])})),can,action})}
    if(kind==='cuchara'){const [ok,shots]=await Promise.all([Promise.all(o.rooms.map(r=>glassOk(r.src))),Promise.all(o.rooms.map(r=>crop(r.src,1.506)))]),any=shots.some(Boolean);
      /* un espacio cuya foto no carga no sale; si no carga ninguna, quedan los nombres y los botones */
      return M.cuchara(section,{...o,media:MD.cuchara,rooms:o.rooms.map((r,i)=>({...r,src:shots[i]||(()=>null)})).filter((r,i)=>!any||shots[i]),webgl:ok.every(Boolean),stamp:o.loan?SAMPLE:'',can,action})}
    if(kind==='mundo')return M.mundo(section,{...o,media:MD.mundo,stamp:SAMPLE,can,action});
    if(kind==='barra')return M.barra(section,{...o,media:{...MD.barra,dish:o.dish?MD.barra.dish:null},stamp:o.dish?'Ni la barra ni la tortilla son de este local.':'La barra no es la de este local.',can,action});
    return M.cuenta(section,{...o,cta:[['Reservar mesa','reserve'],['Añadir al pedido','order']].filter(([,k])=>has(k)),action});
  }

  /* ───────── la web del restaurante ───────── */
  const box={},inst={},keys={};let waiting=false,statusOn=false,live=null,timer=0,watching=null,busy=null,again=false,toast=null;
  const reserve=()=>doc.querySelector('.topbar .reserve-open'),orderOn=()=>cfg('modules.order.enabled')===true&&!!root.RestaurantOrder;
  const has=k=>k==='reserve'?!!reserve():k==='menu'?!!doc.getElementById('signature'):k==='order'?orderOn():true;
  function say(t,go){toast??=Object.assign(doc.createElement('div'),{className:'mo-toast'});toast.setAttribute('role','status');toast.textContent=t;
    if(go){const b=doc.createElement('button');b.type='button';b.textContent=go[0];b.addEventListener('click',()=>{toast.remove();go[1]()});toast.append(b)}
    toast.style.setProperty('--mo-bot',Object.values(box)[0]?.style.getPropertyValue('--mo-bot')||'0px');doc.body.append(toast);clearTimeout(say.t);say.t=setTimeout(()=>toast.remove(),go?14000:6500)}
  /* lo que el cliente ya ha dicho pasa a la reserva de la web. Allí se ve, se cambia y se envía; desde aquí no sale nada */
  async function book(d={}){
    const R=root.RestaurantReservations;let got={};
    if(R?.state?.().mounted&&R.prefill)got=await R.prefill(d).catch(()=>({}))||{};
    else{const f=doc.getElementById('reserve-form');if(f){if(d.name&&f.name&&!f.elements.name.value)f.elements.name.value=d.name;if(d.date&&f.elements.date){f.elements.date.value=d.date;got.date=true}
      if(d.party&&[...(f.elements.guests?.options||[])].some(o=>o.value===String(d.party)))f.elements.guests.value=String(d.party);if(d.time&&f.elements.notes&&!f.elements.notes.value){f.elements.notes.value=`Hora: ${d.time}`;got.time=true}
      if(d.room&&f.elements.notes&&!f.elements.notes.value){f.elements.notes.value=`Espacio: ${d.room}`;got.room=true}}}
    reserve()?.click();
    if(d.room&&!got.room)say(`En la reserva, di que quieres sitio en «${d.room}».`);
    if(!d.date&&d.time&&!got.time)say(`En la reserva, elige tú la hora: querías ${/^0?1:/.test(d.time)?'a la':'a las'} ${d.time.replace(/^0/,'')}.`);
    if(d.date&&!(got.date&&got.time))say(`En la reserva, elige tú ${got.date?`la hora: habíais quedado a las ${d.time}`:`el día y la hora: ${d.when}`}.`);
  }
  async function tell(text){
    if(root.navigator.share)try{await root.navigator.share({text});return}catch(e){if(e?.name==='AbortError')return}
    try{await root.navigator.clipboard.writeText(text);say('Mensaje copiado: pégalo donde habléis.')}catch{say(`Mensaje para enviar tú: «${text}»`)}
  }
  /* un grupo grande: se abre el correo, WhatsApp o el teléfono del local, con el mensaje escrito. Lo envía el cliente */
  function ask({people,room}={}){
    const o=root.MomentosLocal?.plan(project()).cuantos.opts,c=o?.contact;if(!c)return;
    const r=o.rooms.find(q=>q.key===room)?.name,text=`Hola: somos ${people} personas y queremos un presupuesto${r?` para ${r}`:''}.${o.menu&&people>=o.menu.min?` Hemos visto ${o.menu.name}, a ${o.menu.price} por persona.`:''} Fecha y hora: `;
    write(c,`Grupo de ${people} personas`,text);
  }
  function write(c,subject,text){
    const a=doc.createElement('a'),num=c.value.replace(/[^\d+]/g,'');
    a.href=c.type==='mail'?`mailto:${c.value}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`:c.type==='wa'?`https://wa.me/${num.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`:`tel:${num}`;
    if(c.type==='wa'){a.target='_blank';a.rel='noopener'}a.hidden=true;doc.body.append(a);a.click();a.remove();
  }
  /* el voto de El Retorno: un mensaje escrito que envía el cliente. La web no lo guarda ni lo cuenta */
  function ballot({dish}={}){
    const r=root.MomentosLocal?.plan(project()).retorno,d=r?.items.find(x=>x.id===dish);if(!d||!r.contact)return false;
    write(r.contact,`Voto: que vuelva ${d.name}`,`Hola: voto por que vuelva a la carta este plato: ${d.name}.`);return {};
  }
  function action(kind,data){
    if(kind==='vote')return ballot(data);
    if(kind==='quote')return ask(data);
    /* Las Horas, el Tirón y ¿Cuántos Sois? llevan a la reserva la hora o las personas que se han elegido */
    if(kind==='reserve'&&(data?.moment||data?.card))return void book({time:String(data.time||'').padStart(5,'0')});
    /* La Cuchara: el espacio que se estaba viendo. La reserva no lo recibe sola: se escribe en las notas o se dice */
    if(kind==='reserve'&&data?.room&&!data.people)return void book({room:root.MomentosLocal?.plan(project()).cuchara.opts.rooms.find(r=>r.id===data.room)?.name});
    if(kind==='reserve'&&data?.people)return void book({party:data.people});
    if(kind==='reserve'){const p=box.sobremesa&&data?.time&&root.MomentosLocal?.plan(project()).sobremesa.opts.timed;return void book({name:data?.name,time:p?data.time:''})}
    if(kind==='reserve-two')return void book({date:data.date,time:data.time.padStart(5,'0'),party:2,when:`${root.MomentosCenaDatos.longDate(data.date)}, a las ${data.time}`});
    if(kind==='tell')return void tell(data.text);
    if(kind==='cancel')return unbook();
    if(kind==='add')return action('order',{items:[{id:data.dish,qty:data.qty,name:root.MomentosLocal?.dishesOf(project()).find(d=>d.id===data.dish)?.name||'ese plato'}]});
    /* un enlace de verdad: si la Carta Viva está puesta, ella misma lo recoge */
    if(kind==='menu'){const a=doc.createElement('a');a.href='#signature';a.hidden=true;doc.body.append(a);a.click();a.remove();return}
    if(kind==='order'){const O=root.RestaurantOrder,no=[];for(const i of data?.items||[])if(!(O?.orderable?.(i.id)&&O.add(i.id,{qty:i.qty})))no.push(i.name);
      if(no.length)say(`No se ha podido añadir: ${no.join(', ')}.`);if(no.length<(data?.items||[]).length)O.open?.()}
  }
  const main=()=>doc.querySelector('main#top')||doc.querySelector('main');
  /* sitio de cada pieza. En cada zona, el orden en que están escritas */
  const ZONE={top:['invito','conserva','persiana','sobremesa'],menu:['horas','vaho','antojo','mantel','pizarra'],after:['cuenta','croqueta','mordisco','oye','mundo','retorno'],end:['barra','cuchara','invito','conserva','cuantos','sobremesa'],hero:['conserva','vela','fuego']};
  const zoneOf=(k,p)=>k==='conserva'?(ate?'top':kept?.phase==='abierto'?'hero':'end'):k==='invito'?(code!=null?'top':'end'):k==='sobremesa'?(p.sobremesa.front?'top':'end'):Object.keys(ZONE).find(z=>ZONE[z].includes(k));
  function put(kind,zone){
    const s=box[kind]=doc.createElement('section');s.id='mo-'+kind;s.dataset.momento=kind;s.dataset.zona=zone;
    const menu=doc.getElementById('signature'),l=ZONE[zone],at=l.indexOf(kind),mate=k=>box[k]?.isConnected&&box[k].dataset.zona===zone?box[k]:null;
    const next=l.slice(at+1).map(mate).find(Boolean),prev=l.slice(0,at).reverse().map(mate).find(Boolean),visit=doc.getElementById('visit');
    if(zone==='after')(prev||menu).after(s);
    else if(next)next.before(s);
    else if(prev)prev.after(s);
    else if(zone==='top')main().prepend(s);
    else if(zone==='menu')(doc.getElementById('carta-pop')||menu).before(s);
    else if(zone==='hero'&&hero())hero().after(s);
    else if(visit&&main().contains(visit))visit.before(s);
    else main().append(s);
    return s;
  }
  /* la cabecera y la barra de abajo de la web son fijas: las piezas dejan libre lo que ellas tapan */
  function edges(){
    const fixed=s=>{const n=doc.querySelector(s);if(!n)return null;const c=getComputedStyle(n);return c.position==='fixed'&&c.display!=='none'&&n.offsetHeight?n:null},t=fixed('.topbar'),b=fixed('.mobile-actions');
    const top=t?Math.round(t.offsetTop+t.offsetHeight):0,bot=b?Math.round(root.innerHeight-b.offsetTop):0;
    for(const n of Object.values(box)){n.style.setProperty('--mo-top',top+'px');n.style.setProperty('--mo-bot',bot+'px')}
  }
  root.addEventListener('resize',edges);
  const hero=()=>doc.querySelector('main .hero');
  function drop(kind){inst[kind]?.destroy();delete inst[kind];box[kind]?.remove();delete box[kind];delete keys[kind];if(doc.documentElement.dataset.moPortada===kind)front('');if(kind==='pizarra'){clearTimeout(timer);watching?.disconnect();watching=null}}
  /* qué pieza hace de portada; '' devuelve la de siempre */
  function front(k){hero()?.classList.toggle('mo-away',!!k);if(k)doc.documentElement.dataset.moPortada=k;else delete doc.documentElement.dataset.moPortada}
  function restore(){KINDS.forEach(drop);delete doc.documentElement.dataset.momentosWeb}

  const place=()=>doc.documentElement.dataset.restaurantId||root.RestaurantCloudPreview?.projectId?.()||'';
  /* el menú de hoy; null si no hay web publicada o nadie lo ha escrito hoy; undefined si no se ha podido saber */
  async function board(){
    const id=place();if(!id)return null;
    try{const d=await post({restaurantId:id,action:'pizarra'},5000);if(d.status===404)return null;if(!d.ok)return undefined;return d.menu?{menu:d.menu,revision:d.revision,updatedAt:d.updatedAt}:null}catch{return undefined}
  }
  let seen=false,fails=0;
  function beat(ms){clearTimeout(timer);if(box.pizarra&&place()&&!doc.hidden&&seen)timer=setTimeout(pull,ms??(fails?SLOW:POLL))}
  async function pull(){
    const next=await board();if(!box.pizarra)return;
    if(next===undefined){fails++;return beat()}fails=0;
    if((next?.revision||0)!==(live?.revision||0)||!!next!==!!live){live=next;const p=root.MomentosLocal.plan(project()),menu=live?.menu||p.pizarra.base;
      if(!menu)return sync();
      keys.pizarra=keyOf('pizarra',p);inst.pizarra.stamp(stamp(live,p.pizarra.tz));inst.pizarra.set(menu)}
    beat();
  }
  function watch(){watching?.disconnect();watching=new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;if(v===seen)return;seen=v;if(v)beat(0);else clearTimeout(timer)},{rootMargin:'50% 0px'});seen=false;watching.observe(box.pizarra)}
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden){if(box.pizarra)beat(0);else if(cfg('modules.momentos.pizarra.enabled')===true)sync()}});

  /* ───────── la invitación abierta: va detrás de la # y no llega a ningún servidor ───────── */
  const INV=/^#i=/,readCode=()=>INV.test(root.location.hash)?root.location.hash.slice(3):null;let code=readCode();
  const link=c=>{const u=new URL(root.location.href);u.hash='i='+c;return u.href};
  root.addEventListener('hashchange',()=>{const c=readCode();if(c===code||(c===null&&root.location.hash))return;code=c;if(cfg('modules.momentos.invito.enabled')===true)sync().then(()=>{if(code!=null)box.invito?.scrollIntoView({block:'start',behavior:'instant'})})});

  /* ───────── La Conserva: el código de la mesa abre la web con #tarro. La fecha se escribe en ese momento en la dirección, para que al
     volver mañana a la misma pestaña siga siendo la del día en que se comió. Hasta las cinco de la madrugada cuenta el día anterior ───────── */
  const TARRO=/^#tarro(?:=(\d{4}-\d\d-\d\d))?$/;let ate='',kept=null;
  const atTable=()=>TARRO.test(root.location.hash);
  function visitDay(tz){
    const w=root.MomentosCenaDatos.wall(new Date(),tz),now=w.min<300?root.MomentosCenaDatos.plus(w.date,-1):w.date,said=TARRO.exec(root.location.hash)?.[1];
    if(said&&root.MomentosVolverDatos.isDate(said)&&said<=w.date)return said;
    const u=new URL(root.location.href);u.hash='tarro='+now;root.history.replaceState(root.history.state,'',u);return now;
  }
  const jarId=()=>place()||'local';
  /* sin código y sin nada guardado no se descarga ni el cálculo */
  async function jarNow(tz){
    let any=false;try{any=!!root.localStorage.getItem('momentos-conserva:'+jarId())}catch{}
    if(!any&&!atTable())return kept=null;await jarModel();const V=root.MomentosVolverDatos;if(atTable())ate=visitDay(tz);
    let s=null;try{s=V.load(root.localStorage,jarId(),new Date(),tz)}catch{}return kept=s?V.jar(s,new Date(),tz):null;
  }
  root.addEventListener('hashchange',()=>{if(atTable()&&cfg('modules.momentos.conserva.enabled')===true)sync().then(()=>box.conserva?.scrollIntoView({block:'start',behavior:'instant'}))});

  /* ───────── La Vela: la reserva hecha aquí se recuerda SOLO en este navegador, hasta el día siguiente a la cena ───────── */
  const VELA=()=>'momentos.vela.'+(place()||'local');let booking=null,leaving=false;
  const day=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
  function recall(){if(leaving)return booking;try{const b=JSON.parse(root.localStorage.getItem(VELA())||'null');booking=b&&/^\d{4}-\d\d-\d\d$/.test(b.date)&&b.date>=day(-1)?b:null;if(b&&!booking)root.localStorage.removeItem(VELA())}catch{booking=null}return booking}
  function remember(b){booking=b;try{b?root.localStorage.setItem(VELA(),JSON.stringify(b)):root.localStorage.removeItem(VELA())}catch{}}
  doc.addEventListener('restaurant:reservation',e=>{
    const d=e.detail||{};if(leaving||cfg('modules.momentos.vela.enabled')!==true||!statusOn)return;
    if(d.status==='cancelled'){if(booking?.ref===d.ref){remember(null);sync()}return}
    remember({ref:d.ref,name:String(d.name||'').trim().split(/\s+/)[0].slice(0,18),people:d.party,date:d.date,time:d.time,created:new Date().toISOString(),status:d.status,demo:d.simulated===true});
    /* se avisa al cerrar la reserva, no encima de ella */
    sync().then(()=>{const root2=doc.documentElement,tellIt=()=>{if(box.vela)say('Hemos encendido la vela de tu reserva.',['Ver la vela',()=>box.vela?.scrollIntoView({block:'start',behavior:'smooth'})])};
      if(!root2.classList.contains('rv-lock'))return tellIt();const mo=new MutationObserver(()=>{if(!root2.classList.contains('rv-lock')){mo.disconnect();tellIt()}});mo.observe(root2,{attributes:true,attributeFilter:['class']})});
  });
  /* anula de verdad, por la reserva de la web. Si no lo acepta, la vela sigue encendida y lo dice */
  async function unbook(){leaving=true;const ok=await Promise.resolve(root.RestaurantReservations?.cancel?.(booking?.ref)).catch(()=>false)===true;if(ok)remember(null);leaving=ok;return ok}

  /* ───────── Marcado a Fuego (C38): las visitas son los sellos de su tarjeta. Los pide con lo que ya guarda este navegador: la sesión de
     «Mi cuenta» o el código de socio del QR. Sin nada de eso no pregunta. Aquí solo se recuerda hasta qué día ha marcado ───────── */
  let club=null,asked='';const MARKS=()=>'club-qr-marcas:'+place(),isDay=v=>/^\d{4}-\d\d-\d\d$/.test(v||'');
  async function stamps(goal){
    const id=place();let member='',token='';try{token=root.sessionStorage.getItem('rs-customer-session')||''}catch{}
    try{const c=JSON.parse(root.localStorage.getItem('club-qr:'+id)||'null')?.code;if(/^[0-9A-F]{12}$/.test(c||''))member=c}catch{}
    const key=[id,member,token,goal].join('|');if(key===asked)return club;club=null;if(!id||!(member||token)){asked=key;return null}
    const mine=()=>fetch('/api/orders',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({restaurantId:id,action:'me-sellos'})}).then(r=>r.json()).catch(()=>null);
    let r=token?await mine():null;if(!(r?.ok&&r.card)&&member)r=await post({restaurantId:id,action:'socio-tarjeta',code:member}).catch(()=>null);
    if(r)asked=key;const days=r?.ok&&Array.isArray(r.visits)?r.visits.filter(isDay).slice(0,goal):[];if(!days.length)return null;
    /* la primera vez solo queda por marcar la última: nadie quiere quemar seis seguidas */
    let to='';try{to=root.localStorage.getItem(MARKS())||''}catch{}
    return club={visits:days.map(date=>({id:date,date})),seen:isDay(to)?days.filter(x=>x<=to).length:days.length-1};
  }
  const marked=n=>{club.seen=n;try{root.localStorage.setItem(MARKS(),club.visits[n-1].date)}catch{}};

  const project=()=>root.RestaurantStudioConfig?.previewSnapshot?.()||root.RestaurantStudioConfig?.snapshot?.()||{};
  const keyOf=(k,p)=>JSON.stringify([k==='pizarra'?[p.pizarra.base,live?.menu,p.pizarra.tz]:k==='vela'?[booking?.ref,booking?.date,booking?.time,p.vela.tz]:p[k].opts,has('reserve'),has('menu'),['cuenta','croqueta','mordisco','antojo','oye'].includes(k)&&has('order'),k==='persiana'&&p.settings.persiana.keepHero,k==='invito'&&code,k==='conserva'&&ate,k==='fuego'&&club?.visits]);
  async function syncOnce(){
    const raw=cfg('modules.momentos');
    /* las piezas están escritas en español: en la web en inglés se queda la portada y la carta de siempre */
    if(!KINDS.some(k=>raw?.[k]?.enabled===true)||(doc.documentElement.lang||'es').startsWith('en')){if(Object.keys(box).length)restore();return}
    if(!(await serverOn())){restore();doc.documentElement.dataset.momentosWeb='asleep';return}
    statusOn=true;if(!main()||!doc.getElementById('signature'))return;
    await model();
    if(raw.pizarra?.enabled===true&&!box.pizarra){const b=await board();live=b||null}
    if(raw.vela?.enabled===true)recall();
    const p=root.MomentosLocal.plan(project());if(p.conserva.on)await jarNow(p.conserva.opts.tz);else ate='';if(p.fuego.on&&p.fuego.ready)await stamps(p.fuego.opts.goal);
    const extra={vela:()=>!!booking,conserva:()=>!!ate||!!kept,sobremesa:()=>has('reserve'),fuego:()=>!!club},want=KINDS.filter(k=>p[k].on&&(p[k].ready||(k==='pizarra'&&live))&&(extra[k]?.()??true));
    KINDS.filter(k=>box[k]&&(!want.includes(k)||box[k].dataset.zona!==zoneOf(k,p))).forEach(drop);
    const due=want.filter(k=>keyOf(k,p)!==keys[k]);
    if(due.length){
      await engine(want);
      for(const k of due){const key=keyOf(k,p);inst[k]?.destroy();delete inst[k];const s=box[k]||put(k,zoneOf(k,p));edges();
        const hide=(k==='persiana'&&!p.settings.persiana.keepHero)||(k==='sobremesa'&&p.sobremesa.front);
        inst[k]=await mountPiece(s,k,p,{has,action,live,menu:live?.menu,heading:hide?'h1':'h2',code,link,booking,id:jarId(),visit:ate?{date:ate}:null,visits:club?.visits,seen:club?.seen,onSeen:marked,url:root.location.href.split('#')[0]});keys[k]=key;if(hide)front(k);else if(doc.documentElement.dataset.moPortada===k)front('');if(k==='pizarra')watch()}
      await Promise.race([Promise.all(due.map(k=>inst[k].ready)),new Promise(r=>setTimeout(r,8000))]);
      root.ScrollTrigger?.refresh?.();
      if(code!=null&&due.includes('invito'))box.invito?.scrollIntoView({block:'start',behavior:'instant'});
      if(ate&&due.includes('conserva'))box.conserva?.scrollIntoView({block:'start',behavior:'instant'});
    }
    /* el pedido puede arrancar después: cuando esté, los botones pasan a «pedir» */
    if(cfg('modules.order.enabled')===true&&!root.RestaurantOrder&&!waiting){waiting=true;let n=0;const t=setInterval(()=>{if(root.RestaurantOrder||++n>40){clearInterval(t);waiting=false;if(root.RestaurantOrder)sync()}},500)}
    doc.documentElement.dataset.momentosWeb='awake';
  }
  function sync(){if(busy){again=true;return busy}busy=(async()=>{do{again=false;await syncOnce()}while(again)})().catch(e=>{console.error('[momentos]',e);restore()}).finally(()=>{busy=null});return busy}
  doc.addEventListener('restaurant:config-applied',()=>{sync()});
  root.MomentosWeb=Object.freeze({KINDS,NAMES,serverOn,model,engine,mountPiece,sync,restore,pull,state:()=>({pieces:Object.keys(box),live,seen,booking,code}),inst});
  if(root.RestaurantStudioConfig&&!root.MOMENTOS_VISTA)sync();
})(window);
