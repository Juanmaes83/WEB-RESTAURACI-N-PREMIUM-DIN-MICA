/* Momentos en Studio (27/12/2026) · pestaña «Momentos»: qué piezas enseña la web del local y con qué datos.
   Guarda de forma aditiva en `modules.momentos` con RestaurantStudioConfig (deshacer y autoguardado incluidos). La vista
   previa usa el proyecto abierto. Bajo cada pieza se dice qué es del local, qué pone la plataforma y qué falta.
   «La pizarra de hoy» se escribe aquí o desde el móvil (pizarra.html) y va aparte: no espera a publicar.
   DORMIDO: solo se descarga con el Studio abierto y heroes-status encendido (nunca en Producción). Ver docs/MOMENTOS-EN-STUDIO.md */
(function(){
  'use strict';
  const W=window.MomentosWeb;if(!W||window.RestaurantMomentosStudio)return;
  const C=()=>window.RestaurantStudioConfig,L=()=>window.MomentosLocal,D=()=>window.MomentosDatos;
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const PIECES=[['persiana','La Persiana','Abre tu web: la persiana de tu local sube con el dedo. Si estás cerrado, cede un palmo y dice cuándo abres.'],
    ['vaho','Vaho','Un cristal empañado que se limpia con el dedo. Detrás, un plato de tu carta según el tiempo que hace.'],
    ['pizarra','Pizarra Viva','El menú del día escrito a tiza. Si cambias un plato desde el móvil, se borra y se escribe delante del cliente.'],
    ['cuenta','La Cuenta al Revés','El cliente dice cuántos son y cuánto quieren gastar. Tu carta le pone la mesa, sin pasarse.'],
    ['sobremesa','La Sobremesa al Revés','La mesa cuando todos se han ido. Al bajar la página, la noche vuelve atrás hasta que está puesta, con el nombre del cliente en la tarjeta.'],
    ['vela','La Vela de tu Reserva','Al reservar se enciende una vela con el nombre del cliente. Se consume noche a noche hasta el día de la cena.'],
    ['invito','Te Invito','Tu cliente elige un plato, un día y una frase, y sale un enlace para enviar. Quien lo abre levanta la servilleta y contesta.'],
    ['croqueta','La Última Croqueta','Queda una y se escapa del dedo. A la tercera llueven las demás: son dos raciones.'],
    ['mordisco','Mordisco','Cada toque es un bocado que cruje. Al tercero queda la pregunta.'],
    ['antojo','Antojo','Sin categorías: crujiente, meloso, picante o fresco. Se toca una textura, la cámara se aleja y era un plato tuyo.'],
    ['oye','Se Oye Rico','El plato está a oscuras. Se mantiene el dedo encima, suena, y el sonido lo va dibujando.'],
    ['horas','Las Horas de la Casa','El reloj de la pared, en grande. Se mueve la aguja y cambian la luz, la mesa y los platos de esa hora.'],
    ['mantel','Tirón de Mantel','El truco del mago. Se tira del mantel de mediodía y debajo está la carta de la noche; los platos no se mueven.'],
    ['cuantos','¿Cuántos Sois?','De 2 a 200. Se ponen esas sillas, la cámara se aleja y sale la sala, el menú de grupo y cómo pedirlo.'],
    ['fuego','Marcado a Fuego','La tarjeta del club es una tabla de roble. En cada visita el cliente aprieta y un hierro al rojo deja su marca; con la última sale el premio.'],
    ['conserva','La Conserva','Después de comer, el cliente guarda ese día en un tarro, con su plato y la fecha. Al año se abre y le recuerda qué comió.'],
    ['retorno','El Retorno','Platos que ya no tienes en la carta, bajo campanas de plata. Se levantan y se vota cuál vuelve. Lo decides tú.'],
    ['cuchara','La Cuchara','Una cuchara de plata refleja tu local entero, curvo. Se gira y pasa de un espacio a otro; se entra y la foto se endereza.'],
    ['mundo','Mundo en Miniatura','Un campo amarillo con gente diminuta trabajando. La cámara sube entre nubes de vapor y resulta ser tu paella.'],
    ['barra','Una Barra, Cien Años','La misma barra, año a año. Un rayo de sol la cruza y detrás ha cambiado la época. Los años y las frases son los tuyos.']];
  const GROUPS=[['Para abrir tu web o cerrarla',['persiana','sobremesa']],['Para elegir qué comer',['horas','mantel','vaho','pizarra','cuenta']],['Para dar hambre',['croqueta','mordisco','antojo','oye','mundo']],['Para venir con alguien',['vela','invito','cuantos']],['Para que vuelvan',['fuego','conserva','retorno']],['Para contar quién eres',['cuchara','barra']]];
  const THE={persiana:'la persiana',vaho:'el cristal',pizarra:'la pizarra',cuenta:'la cuenta',sobremesa:'la sobremesa',vela:'la vela',invito:'la invitación',croqueta:'la croqueta',mordisco:'el mordisco',antojo:'los antojos',oye:'los platos que suenan',horas:'el reloj',mantel:'el mantel',cuantos:'los grupos',conserva:'el tarro',retorno:'la votación',cuchara:'la cuchara',mundo:'la miniatura',barra:'la barra'};
  /* momentos de una pieza que en la web dependen del día o del cliente: aquí se eligen para verlos */
  const LOOK={fuego:[['media','A media tabla'],['una','Falta una visita'],['llena','Tabla completa']],conserva:[['nuevo','Al guardarlo'],['cerrado','Ya cerrado'],['abierto','Un año después']]};
  const DAYS=[[1,'Lunes'],[2,'Martes'],[3,'Miércoles'],[4,'Jueves'],[5,'Viernes'],[6,'Sábado'],[0,'Domingo']];
  const css=`
  #studio .mos{font:15px/1.45 system-ui;color:#17140f}#studio .mos h4{font:600 17px/1.2 system-ui;margin:28px 0 8px}#studio .mos p{margin:0 0 10px;max-width:62ch}
  #studio .mos .mos-note{padding:10px 12px;background:#f1ebe0}
  #studio .mos .mos-row{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:0 0 12px}
  #studio .mos label{display:flex;flex-direction:row;gap:8px;align-items:center;width:auto;min-height:44px;margin:0;font:15px/1.3 system-ui;letter-spacing:0;text-transform:none;color:inherit}
  #studio .mos label.mos-f{flex-direction:column;align-items:stretch;gap:4px;min-height:0;flex:1 1 180px}
  #studio .mos input[type=checkbox]{width:22px;height:22px;margin:0;flex:none}
  #studio .mos input[type=text],#studio .mos input[type=number],#studio .mos input[type=time],#studio .mos input[type=date],#studio .mos select{font:15px system-ui;min-height:44px;width:100%;min-width:0;max-width:100%;margin:0;padding:0 10px;border:1px solid #17140f;border-radius:0;background:#fff;color:inherit;box-sizing:border-box}
  #studio .mos .mos-btn{font:600 15px/1.2 system-ui;min-height:44px;padding:0 14px;border:1px solid #17140f;border-radius:0;background:transparent;color:#17140f;cursor:pointer}
  #studio .mos .mos-btn[aria-pressed=true]{background:#17140f;color:#fff}
  #studio .mos .mos-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}
  #studio .mos .mos-group{grid-column:1/-1;margin:8px 0 0;font-weight:600}#studio .mos .mos-group:first-child{margin-top:0}
  #studio .mos .mos-tab{display:block;text-align:left;padding:10px 12px;min-height:60px}#studio .mos .mos-tab small{display:block;font:13px/1.3 system-ui}
  #studio .mos .mos-stage{position:relative;overflow:hidden;background:#17140f;margin:0 auto 14px}#studio .mos .mos-stage iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#120d09}
  #studio .mos ul{margin:0 0 12px;padding:0;list-style:none}#studio .mos .mos-notes li{padding:8px 0 8px 26px;border-top:1px solid rgba(23,20,15,.2);position:relative;max-width:62ch}
  #studio .mos .mos-notes li::before{content:"✓";position:absolute;left:2px;font-weight:700}#studio .mos .mos-notes li[data-ok="0"]::before{content:"!"}#studio .mos .mos-notes li[data-ok="0"]{font-weight:600}
  #studio .mos .mos-day{display:grid;grid-template-columns:6.2rem repeat(2,minmax(0,1fr));gap:6px 10px;align-items:center;padding:8px 0;border-top:1px solid rgba(23,20,15,.2)}#studio .mos .mos-span{display:grid;grid-template-columns:1fr auto 1fr;gap:4px;align-items:center}
  #studio .mos .mos-hide{columns:2 200px}#studio .mos .mos-qr{width:200px;background:#fff}#studio .mos .mos-qr svg{display:block;width:100%;height:auto}#studio .mos .mos-link{overflow-wrap:anywhere}
  #studio .mos .mos-look[hidden],#studio .mos .mos-sky[hidden]{display:none}#studio .mos .mos-dish{margin:12px 0 4px;font-weight:600}
  #studio .mos label.mos-up{display:inline-flex;position:relative}#studio .mos .mos-up input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}#studio .mos .mos-up:focus-within{outline:3px solid #17140f;outline-offset:2px}#studio .mos .mos-said:empty{display:none}
  #studio .mos .pz{max-width:none}
  @media (max-width:560px){#studio .mos .mos-tabs{grid-template-columns:1fr}#studio .mos .mos-day{grid-template-columns:1fr}}`;
  let nav=null,btn=null,panel=null,frame=null,view='mobile',piece='persiana',sky='',look={},timer=0,liveFor='';
  const raw=()=>C()?.get('modules.momentos')||{},set=()=>L().settings(raw());
  const project=()=>C()?.previewSnapshot?.()||C()?.snapshot?.()||{};
  /* se guarda solo lo que se toca: el resto del bloque queda como estaba */
  function save(key,patch){C()?.set('modules.momentos',{...raw(),[key]:{...(raw()[key]||{}),...patch}});render();clearTimeout(timer);timer=setTimeout(preview,350)}
  const check=(k,label,on,fn)=>{const l=el('label'),i=el('input');i.type='checkbox';i.checked=on;i.dataset.mos=k;i.addEventListener('change',()=>fn(i.checked));l.append(i,label);return l};
  const field=(k,label,type,value,fn,extra={})=>{const l=el('label','mos-f',label),i=el('input');Object.assign(i,{type,value:value??'',...extra});i.dataset.mos=k;i.addEventListener('change',()=>fn(i.value));l.append(i);return l};
  const select=(k,label,opts,value,fn)=>{const l=el('label','mos-f',label),s=el('select');opts.forEach(([v,t])=>s.append(new Option(t,v)));s.value=value;s.dataset.mos=k;s.addEventListener('change',()=>fn(s.value));l.append(s);return l};
  const row=(...n)=>{const r=el('div','mos-row');r.append(...n);return r};

  function hours(box,p){
    const s=p.settings.schedule;
    box.append(el('h4','','Horario'),el('p','',p.schedule.from==='sedes'?'Ahora se usa el horario de tu sede en Pedido. Si escribes uno aquí, manda este.':'Lo usa La Persiana para decir si estás abierto, en la hora de tu local. Deja en blanco los días que cierras.'));
    const list=el('ul');
    const put=(d,i,j,v)=>{const w=JSON.parse(JSON.stringify(raw().schedule?.week||{})),r=(w[d]||[]).map(x=>[...x]);while(r.length<=i)r.push(['','']);r[i][j]=v;w[d]=r;while(w[d].length&&w[d].at(-1).every(x=>!x))w[d].pop();if(!w[d].length)delete w[d];save('schedule',{week:w})};
    for(const [d,name] of DAYS){const li=el('li','mos-day');li.append(el('strong','',name));
      for(const i of [0,1]){const r=raw().schedule?.week?.[d]?.[i]||['',''],sp=el('div','mos-span');
        for(const j of [0,1]){const t=el('input');t.type='time';t.value=r[j]||'';t.dataset.mos=`h-${d}-${i}-${j}`;t.setAttribute('aria-label',`${name}, ${i?'segundo':'primer'} turno, ${j?'cierra':'abre'}`);t.addEventListener('change',()=>put(d,i,j,t.value));sp.append(t);if(!j)sp.append(el('span','','a'))}
        li.append(sp)}
      list.append(li)}
    const closed=el('input');closed.type='date';closed.dataset.mos='closed';closed.setAttribute('aria-label','Día que cierras');
    const add=el('button','mos-btn','Cerrar ese día');add.type='button';add.addEventListener('click',()=>{if(closed.value)save('schedule',{closedDates:[...new Set([...s.closedDates,closed.value])].sort()})});
    const dates=s.closedDates.map(d=>{const b=el('button','mos-btn',`${d.split('-').reverse().join('/')} · quitar`);b.type='button';b.addEventListener('click',()=>save('schedule',{closedDates:s.closedDates.filter(x=>x!==d)}));return b});
    const cl=el('label','mos-f','Festivos y vacaciones');cl.style.flex='0 1 200px';cl.append(closed);
    box.append(list,row(cl,add,...dates),row(select('tz','Zona horaria',[['Europe/Madrid','Península y Baleares'],['Atlantic/Canary','Canarias']],s.tz,v=>save('schedule',{tz:v}))));
  }
  function vaho(box,p){
    const v=p.settings.vaho,pics=p.dishes.filter(d=>d.image),opts=k=>[['',p.vaho.scenes[k]?`Lo elige la carta (${p.vaho.scenes[k].name})`:'Lo elige la carta'],...pics.map(d=>[d.id,d.name])];
    box.append(row(field('written','Escrito con el dedo','text',v.written,x=>save('vaho',{written:x}),{maxLength:18,placeholder:'¿Te apetece?'})),
      row(select('frio','Cuando llueve o hace frío',opts('frio'),v.frio,x=>save('vaho',{frio:x})),select('templado','Cuando se está bien',opts('templado'),v.templado,x=>save('vaho',{templado:x})),select('calor','Cuando aprieta el calor',opts('calor'),v.calor,x=>save('vaho',{calor:x}))));
    const l=p.settings.place;
    box.append(el('h4','','Dónde estás'),el('p','','Para pedir la previsión de tu calle. Son las coordenadas del local, no las del cliente. En Google Maps, pulsa con el botón derecho sobre tu local para copiarlas.'),
      row(field('p-name','Ciudad','text',l.name,x=>save('place',{name:x}),{maxLength:40}),field('p-lat','Latitud','number',raw().place?.lat??'',x=>save('place',{lat:x===''?null:+x}),{step:'0.0001',min:'-90',max:'90'}),field('p-lon','Longitud','number',raw().place?.lon??'',x=>save('place',{lon:x===''?null:+x}),{step:'0.0001',min:'-180',max:'180'})));
  }
  /* enlace y código QR para el móvil */
  function qrBox(href,open){
    const link=el('a','mos-link',href),qr=el('div','mos-qr'),show=el('button','mos-btn',open);link.href=href;link.target='_blank';link.rel='noopener';qr.hidden=true;show.type='button';
    show.addEventListener('click',async()=>{if(!qr.hidden){qr.hidden=true;show.textContent=open;return}
      try{const [{qrSvg}]=await Promise.all([import('./studio-qr.mjs'),window.qrcode||new Promise((r,x)=>{const s=el('script');s.src='./vendor/qrcode-generator.js';s.onload=r;s.onerror=x;document.head.append(s)})]);qr.innerHTML=qrSvg(window.qrcode,href);qr.setAttribute('role','img');qr.setAttribute('aria-label','Código QR');qr.hidden=false;show.textContent='Ocultar el código'}catch{show.textContent='No se ha podido crear el código: usa el enlace'}});
    return {link,qr,show};
  }
  /* ───────── la pizarra de hoy: con sesión y local guardado; aparte de publicar ───────── */
  const cloud=()=>{const c=window.RestaurantCloudPreview,id=c?.projectId?.();return id&&c.token?{id,token:c.token}:null};
  async function liveBox(host,p){
    const c=cloud();host.replaceChildren(el('h4','','La pizarra de hoy, en vivo'));
    if(!c){host.append(el('p','','Para cambiarla en vivo hay que entrar con tu cuenta en el Studio y tener la web publicada. Aquí no hay sesión.'));return}
    host.append(el('p','','Lo que escribas aquí sale en tu web en unos segundos, sin publicar nada más. Vale para hoy; mañana vuelve el menú de arriba hasta que escribas otro.'));
    const url=new URL('pizarra.html',location.href);url.search='';url.hash='';url.searchParams.set('local',c.id);
    const {link,qr,show}=qrBox(url.href,'Enseñar el código para tu móvil'),slot=el('div');
    host.append(row(show),qr,el('p','','Entra con tu cuenta. El encargado y el editor también pueden.'),link,el('p'),slot);
    if(!document.querySelector('link[data-pizarra-hoy]')){const l=el('link');l.rel='stylesheet';l.href='pizarra-hoy.css';l.dataset.pizarraHoy='1';document.head.append(l)}
    const {mountBoard}=await import('./pizarra-hoy.mjs');
    const call=async(action,body={})=>{const r=await fetch('/api/kitchen',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await c.token()},body:JSON.stringify({restaurantId:c.id,action,...body})});return {status:r.status,...await r.json().catch(()=>({ok:false}))}};
    mountBoard(slot,{normMenu:D().normMenu,diffMenu:D().diffMenu,base:p.pizarra.base,read:()=>call('pizarra-leer'),save:b=>call('pizarra-guardar',{...b,tz:p.pizarra.tz})});
  }
  function pizarra(box,p){
    const m=raw().pizarra?.menu||{},put=(k,v)=>save('pizarra',{menu:{...m,[k]:v}}),LAB={primeros:'Primeros',segundos:'Segundos',postres:'Postres'};
    box.append(el('h4','','El menú de siempre'),el('p','','Se enseña los días que no cambies la pizarra. Hasta cuatro platos por grupo. Se guarda con el proyecto y sale al publicar.'));
    for(const k of Object.keys(LAB)){const cur=Array.isArray(m[k])?m[k].map(x=>typeof x==='string'?x:x?.name||''):[],r=row();
      for(let i=0;i<4;i++)r.append(field(`${k}.${i}`,i?`${LAB[k]} ${i+1}`:LAB[k],'text',cur[i]||'',v=>{const n=[0,1,2,3].map(j=>j===i?v:cur[j]||'');put(k,n.filter(x=>x.trim()))},{maxLength:42}));box.append(r)}
    box.append(row(field('price','Precio','text',m.price,v=>put('price',v),{maxLength:14,placeholder:'14,50 €'}),field('note','Qué incluye','text',m.note,v=>put('note',v),{maxLength:48,placeholder:'Pan, bebida y postre incluidos'})));
  }
  function cuenta(box,p){
    const c=p.settings.cuenta;
    box.append(row(field('perHead','Euros por persona al empezar','number',c.perHead,v=>save('cuenta',{perHead:+v}),{min:'10',max:'150',step:'1'})),el('h4','','Platos que entran'));
    const ul=el('ul','mos-hide');p.dishes.forEach(d=>{const li=el('li');li.append(check('d-'+d.id,`${d.name} · ${d.price||'sin precio'}`,!c.hidden.includes(d.id),v=>save('cuenta',{hidden:v?c.hidden.filter(x=>x!==d.id):[...c.hidden,d.id]})));ul.append(li)});box.append(ul);
  }
  function persiana(box,p){
    const s=p.settings.persiana;
    box.append(row(field('tagline','Bajo el nombre','text',s.tagline,v=>save('persiana',{tagline:v}),{maxLength:28,placeholder:'Tapas y vinos'}),
      select('paint','Pintura del rótulo',[['crema','Crema'],['blanco','Blanco'],['amarillo','Amarillo'],['rojo','Rojo'],['verde','Verde']],s.paint,v=>save('persiana',{paint:v})),
      select('photo','Detrás de la persiana',[['','Tu foto si la hay; si no, una sala de la plataforma'],['ambiente','La foto de ambiente'],['portada','La foto de portada'],['sala','La sala de la plataforma']],s.photo,v=>save('persiana',{photo:v}))),
      check('keepHero','Dejar también mi portada de siempre, debajo',s.keepHero,v=>save('persiana',{keepHero:v})));
    hours(box,p);
  }
  const pickDish=(key,k,label,auto,pool,value,none)=>select(k,label,[['',auto],...(none?[['-','No enseñar']]:[]),...pool.map(d=>[d.id,d.name])],value,v=>save(key,{[k]:v}));
  function sobremesa(box,p){
    const s=p.settings.sobremesa;
    box.append(row(select('where','Dónde sale',[['final','Al final, antes de reservar'],['portada','Abre mi web; mi portada de siempre se oculta']],s.where,v=>save('sobremesa',{where:v}))));
  }
  function vela(box){box.append(el('p','','No hay nada que rellenar. Arriba ves un ejemplo con una reserva inventada; en tu web lleva los datos de cada cliente y se guarda solo en su navegador.'))}
  function invito(box,p){
    const h=p.settings.invito.hidden;box.append(el('h4','','Platos para invitar'),el('p','','Salen los ocho primeros con foto; antes, los principales.'));
    const ul=el('ul','mos-hide');p.invito.pool.forEach(d=>{const li=el('li');li.append(check('i-'+d.id,d.name,!h.includes(d.id),v=>save('invito',{hidden:v?h.filter(x=>x!==d.id):[...h,d.id]})));ul.append(li)});box.append(ul,el('p','','El enlace de la vista previa es solo para probar. El bueno se crea en tu web.'));
  }
  function croqueta(box,p){
    const s=p.settings.croqueta;if(!p.croqueta.pool.length)return;
    box.append(row(pickDish('croqueta','dish','Qué croquetas',`Las primeras de la carta (${p.croqueta.pool[0].name})`,p.croqueta.pool,s.dish),field('units','Cuántas trae una ración','number',s.units||'',v=>save('croqueta',{units:v===''?0:+v}),{min:'1',max:'24',step:'1'})));
  }
  function mordisco(box,p){if(p.mordisco.pool.length>1)box.append(row(pickDish('mordisco','dish','Qué hamburguesa',`La primera de la carta (${p.mordisco.pool[0].name})`,p.mordisco.pool,p.settings.mordisco.dish)))}
  /* textura o sonido → plato: lo que dice la carta, o lo que elija el dueño */
  const slots=(key,words)=>(box,p)=>{const now=Object.fromEntries(p[key].items.map(d=>[d.key,d]));
    box.append(row(...Object.entries(words()).map(([k,t])=>pickDish(key,k,t,now[k]&&!now[k].chosen?`${now[k].name} (por la carta)`:'Lo que diga la carta',p[key].pool,p.settings[key][k],true))))};
  const antojo=slots('antojo',()=>L().TASTE),oye=slots('oye',()=>Object.fromEntries(Object.entries(L().SOUND).map(([k,s])=>[k,s.word])));
  /* lote 4: una franja (desde, hasta) y hasta N platos elegidos por el dueño */
  function turn(box,p,key,k,{n,auto,from,to}){
    const s=p.settings[key][k],put=x=>save(key,{[k]:{...(raw()[key]?.[k]||{}),...x}}),r=row();
    const list=i=>{const l=[...s.dishes];return v=>{l[i]=v;put({dishes:[...new Set(l.filter(Boolean))]})}};
    for(let i=0;i<Math.min(n,s.dishes.length+1);i++)r.append(select(`${k}.${i}`,i?`Plato ${i+1}`:'Platos',[['',i||!auto?'Ninguno':auto],...p[key].pool.filter(d=>d.id===s.dishes[i]||!s.dishes.includes(d.id)).map(d=>[d.id,d.name])],s.dishes[i]||'',list(i)));
    box.append(row(field(k+'.from',from?`Desde (ahora, ${from})`:'Desde','time',s.from,v=>put({from:v})),field(k+'.to',to?`Hasta (ahora, ${to})`:'Hasta','time',s.to,v=>put({to:v}))),r);
  }
  function horas(box,p){
    box.append(el('p','','Salen los momentos en que abres y en los que hay algo que comer. Deja las horas en blanco para usar las habituales.'));
    for(const [k,h] of Object.entries(L().HOURS)){const s=p.settings.horas[k],now=p.horas.items.find(m=>m.key===k);
      box.append(el('h4','',h.label),check(k+'.on','Enseñar este momento',!s.off,v=>save('horas',{[k]:{...(raw().horas?.[k]||{}),off:!v}})));
      if(!s.off)turn(box,p,'horas',k,{n:3,auto:now&&!now.chosen?`Por la carta: ${now.dishes.map(d=>d.name).join(', ')}`:'Lo que diga la carta',from:now?.from,to:now?.to})}
  }
  function mantel(box,p){
    box.append(el('p','','Dos cartas y dos manteles. Elige qué sirves en cada turno; las horas salen de tu horario si las dejas en blanco.'));
    p.mantel.cards.forEach(c=>{box.append(el('h4','',c.title));turn(box,p,'mantel',c.key,{n:4,from:c.from,to:c.to})});
  }
  function cuantos(box,p){
    const s=p.settings.cuantos,rooms=()=>[0,1,2,3].map(i=>({name:'',max:0,floor:'comedor',...(raw().cuantos?.rooms?.[i]||{})})),put=(i,x)=>{const l=rooms();l[i]={...l[i],...x};while(l.length&&!l.at(-1).name&&!+l.at(-1).max)l.pop();save('cuantos',{rooms:l})},menu=x=>save('cuantos',{menu:{...(raw().cuantos?.menu||{}),...x}});
    box.append(row(field('max','Personas en tu grupo más grande','number',s.max||'',v=>save('cuantos',{max:v===''?0:+v}),{min:'2',max:'200',step:'1'}),field('contact','Correo o teléfono para grupos','text',s.contact,v=>save('cuantos',{contact:v}),{maxLength:80,placeholder:'grupos@turestaurante.es'})),
      el('h4','','Menú de grupo'),row(field('m-name','Nombre','text',s.menu.name,v=>menu({name:v}),{maxLength:40,placeholder:'Menú de grupo'}),field('m-price','Precio por persona','text',s.menu.price,v=>menu({price:v}),{maxLength:14,placeholder:'38 €'}),field('m-min','A partir de cuántas personas','number',s.menu.min||'',v=>menu({min:v===''?0:+v}),{min:'2',max:'200',step:'1'})),
      el('h4','','Tus salas'),el('p','','Hasta cuatro. El suelo es de la plataforma: elige el que más se parezca.'));
    rooms().slice(0,Math.min(4,s.rooms.length+1)).forEach((q,i)=>box.append(row(field(`r-name.${i}`,`Sala ${i+1}`,'text',q.name,v=>put(i,{name:v}),{maxLength:28,placeholder:['Comedor','Salón','Jardín','Reservado'][i]}),field(`r-max.${i}`,'Personas','number',+q.max||'',v=>put(i,{max:v===''?0:+v}),{min:'2',max:'200',step:'1'}),select(`r-floor.${i}`,'Suelo',[['comedor','Comedor'],['salon','Salón'],['jardin','Jardín']],q.floor,v=>put(i,{floor:v})))));
  }
  /* ───────── lote 5 ───────── */
  function fuego(box,p){
    if(p.fuego.card)return void box.append(el('p','mos-note','El premio y el número de visitas son los de tu tarjeta de sellos. Se cambian en «Clientes, puntos y sellos».'));
    const s=p.settings.fuego;
    box.append(row(field('goal','Visitas para el premio','number',s.goal,v=>save('fuego',{goal:+v}),{min:'5',max:'10',step:'1'}),field('prize','Premio','text',s.prize,v=>save('fuego',{prize:v}),{maxLength:60,placeholder:'Postre de la casa para dos'}),field('how','Cómo se recoge','text',s.how,v=>save('fuego',{how:v}),{maxLength:80,placeholder:'Enséñala en el local.'})));
  }
  function conserva(box,p){
    box.append(row(field('offer','Qué propones cuando se abre, al año','text',p.settings.conserva.offer,v=>save('conserva',{offer:v}),{maxLength:90,placeholder:'Si vuelves este mes, la mesa de la ventana es tuya'})),el('h4','','El código de la mesa'));
    const c=cloud();if(!c){box.append(el('p','','Es el código que abre el tarro. Para verlo hay que entrar con tu cuenta en el Studio y tener la web publicada. Aquí no hay sesión.'));return}
    const u=new URL('/',location.href);u.searchParams.set('restaurantSite',c.id);u.hash='tarro';const {link,qr,show}=qrBox(u.href,'Enseñar el código de la mesa');
    box.append(el('p','','Ponlo en la mesa o con la cuenta. Quien lo abre guarda la visita de ese día. Funciona con tu web publicada y esta pieza puesta.'),row(show),qr,link);
  }
  function retorno(box,p){
    const s=p.settings.retorno,r=p.retorno,pool=[...r.pool,...r.items.filter(d=>!r.pool.some(x=>x.id===d.id))];
    if(!pool.length)return;
    const list=i=>v=>{const l=[...s.dishes];l[i]=v;save('retorno',{dishes:[...new Set(l.filter(Boolean))]})},sub=(k,id)=>v=>save('retorno',{[k]:{...(raw().retorno?.[k]||{}),[id]:k==='votes'&&v!==''?+v:v}}),ret=x=>save('retorno',{returns:{...(raw().retorno?.returns||{}),...x}});
    const pick=row();for(let i=0;i<Math.min(3,s.dishes.length+1,pool.length);i++)pick.append(select(`d.${i}`,`Plato ${i+1}`,[['',i||s.dishes.length?'Ninguno':`Los primeros ocultos (${r.items.map(d=>d.name).join(', ')})`],...pool.filter(d=>d.id===s.dishes[i]||!s.dishes.includes(d.id)).map(d=>[d.id,d.name])],s.dishes[i]||'',list(i)));
    box.append(el('h4','','Platos que pueden volver'),pick,el('h4','','La votación'),
      row(field('ends','Último día para votar','date',s.ends,v=>save('retorno',{ends:v})),field('contact','WhatsApp o correo que recibe los votos','text',s.contact,v=>save('retorno',{contact:v}),{maxLength:80,placeholder:'600 000 000'})));
    if(r.items.length>1){
      r.items.forEach(d=>box.append(el('p','mos-dish',d.name),row(field('until.'+d.id,'En la carta hasta','text',s.until[d.id],sub('until',d.id),{maxLength:20,placeholder:'2024'}),field('votes.'+d.id,'Votos que has recibido','number',s.votes[d.id]??'',sub('votes',d.id),{min:'0',max:'99999',step:'1'}))));
      box.append(el('h4','','El que vuelve'),el('p','','Cuando lo decidas, la votación se cierra y se anuncia el plato con su fecha.'),row(select('win','Plato',[['','Todavía no lo he decidido'],...r.items.map(d=>[d.id,d.name])],s.returns.dish,v=>ret({dish:v})),field('from','Desde qué día','date',s.returns.from,v=>ret({from:v}))));
    }
  }
  /* ───────── lote 6 ───────── */
  /* una foto por espacio: se sube aquí, con sesión, y se guarda con el proyecto como las de Media */
  function upload(i,put){
    const l=el('label','mos-btn mos-up','Subir la foto de este espacio'),f=el('input'),say=el('p','mos-said');f.type='file';f.accept='image/jpeg,image/png,image/webp,image/avif';f.dataset.mos=`c-file.${i}`;say.setAttribute('role','status');
    f.addEventListener('change',async()=>{const file=f.files?.[0];if(!file)return;if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)){say.textContent='Usa una foto en JPG, PNG, WebP o AVIF.';return}
      f.disabled=true;say.textContent='Subiendo la foto…';
      try{const {cloudPath}=await window.RestaurantCloudPreview.upload(file);C().set('media.espacio'+(i+1),{type:'image',cloudPath,name:file.name,local:false});put({photo:'propia'})}
      catch(e){say.textContent=e?.message||'No se ha podido subir la foto. Prueba otra vez.';f.disabled=false;f.value=''}});
    l.append(f);return [l,say];
  }
  function cuchara(box,p){
    const s=p.settings.cuchara,M=project().media||{},put=(i,x)=>save('cuchara',{rooms:p.settings.cuchara.rooms.map((q,j)=>({...q,...(raw().cuchara?.rooms?.[j]||{}),...(j===i?x:{})}))}),signed=!!cloud();
    box.append(el('p','','De uno a tres espacios: la sala, la cocina, la terraza… Cada uno con su foto, mejor apaisada y con todo a la vista.'),...(signed?[]:[el('p','','Para subir una foto aquí hay que entrar con tu cuenta en el Studio. Sin sesión puedes usar las cuatro de Media.')]));
    s.rooms.forEach((q,i)=>{
      const mine=!!M['espacio'+(i+1)]?.cloudPath,opts=[['','Sin foto'],...(mine||q.photo==='propia'?[['propia','La que has subido para este espacio']]:[]),['ambiente','La de Media: sala y ambiente'],['portada','La de Media: portada'],['chef','La de Media: cocina o chef'],['origen','La de Media: producto y origen']];
      box.append(el('h4','',q.name||`Espacio ${i+1}`),row(field(`c-name.${i}`,'Nombre','text',q.name,v=>put(i,{name:v}),{maxLength:40,placeholder:['La sala','La cocina','La terraza'][i]}),select(`c-photo.${i}`,'Foto',opts,q.photo,v=>put(i,{photo:v}))),
        row(field(`c-text.${i}`,'Una frase','text',q.text,v=>put(i,{text:v}),{maxLength:160,placeholder:['Doce mesas bajo un arco de piedra.','Abierta y con brasa de encina.','Ocho mesas alrededor del olivo.'][i]})));
      if(signed)box.append(...upload(i,x=>put(i,x)));
    });
  }
  function mundo(box,p){
    const s=p.settings.mundo,l=p.mundo.pool;if(!l.length)return;
    box.append(row(pickDish('mundo','dish','Qué paella',p.mundo.ready&&!s.dish?`Por la carta (${p.mundo.opts.dish.name})`:'Lo que diga la carta',l,s.dish),field('min','Mínimo de personas','number',s.min||'',v=>save('mundo',{min:v===''?0:+v}),{min:'2',max:'40',step:'1'}),
      select('per','El precio de la carta es',[['','No lo digas'],['persona','Por persona'],['paella','Por paella']],s.per,v=>save('mundo',{per:v}))));
  }
  function barra(box,p){
    const s=p.settings.barra,years=()=>[0,1,2,3,4].map(i=>({year:0,text:'',price:'',...(raw().barra?.years?.[i]||{})})),put=(i,x)=>{const l=years();l[i]={...l[i],...x};while(l.length&&!+l.at(-1).year&&!l.at(-1).text&&!l.at(-1).price)l.pop();save('barra',{years:l})},priced=!!p.barra.dish;
    if(p.barra.pool.length)box.append(row(pickDish('barra','dish','La tortilla de la barra',`La de la carta (${p.barra.pool[0].name})`,p.barra.pool,s.dish,true)));
    box.append(el('h4','','Los años de tu casa'),el('p','',`Hasta cinco. Cuenta solo lo que pasó: la web lo da por bueno.${priced?' El precio es el que tenía la tortilla ese año, si lo sabes.':''}`));
    years().slice(0,Math.min(5,s.years.length+1)).forEach((q,i)=>box.append(row(...[field(`y.${i}`,'Año','number',+q.year||'',v=>put(i,{year:v===''?0:+v}),{min:'1500',max:String(new Date().getFullYear()),step:'1'}),field(`y-text.${i}`,'Qué pasó','text',q.text,v=>put(i,{text:v}),{maxLength:140,placeholder:['Mis abuelos abren la casa.','Llega la cafetera de palanca.','Mi madre coge la barra.','Reformamos el comedor.','Entra la cuarta generación.'][i]}),...(priced?[field(`y-price.${i}`,'Precio de entonces','text',q.price,v=>put(i,{price:v}),{maxLength:30,placeholder:'6 pesetas'})]:[])])));
    box.append(el('h4','','Hoy'),row(field('today','Cómo es ahora','text',s.today,v=>save('barra',{today:v}),{maxLength:140,placeholder:'La misma barra, la misma receta.'})));
  }
  function render(){
    if(!panel||!L())return;
    const p=L().plan(project()),tabs=panel.querySelector('.mos-tabs'),box=panel.querySelector('.mos-form'),live=panel.querySelector('.mos-live'),act=document.activeElement?.dataset?.mos;
    const state=id=>p[id].soon?'Solo vista previa':!p[id].on?'Sin poner':!p[id].ready?(id==='pizarra'?'Sale los días que la escribas':'Puesta, pero le faltan datos'):id==='vela'?'Sale cuando alguien reserva':id==='conserva'?'Sale con el código de la mesa':id==='fuego'?'Sale a quien tiene sellos':'En tu web';
    const tab=id=>{const name=PIECES.find(x=>x[0]===id)[1],b=el('button','mos-btn mos-tab',name);b.type='button';b.dataset.mos='t-'+id;b.setAttribute('aria-pressed',String(id===piece));b.append(el('small','',state(id)));b.addEventListener('click',()=>{piece=id;render();preview()});return b};
    tabs.replaceChildren(...GROUPS.flatMap(([t,ids])=>[el('p','mos-group',t),...ids.map(tab)]));
    const [id,,text]=PIECES.find(x=>x[0]===piece);
    box.replaceChildren(el('p','',text),p[id].soon?el('p','mos-note','Aún no se puede poner en tu web: falta que tu club cuente visitas. Enciende la tarjeta de sellos en «Clientes, puntos y sellos». Mientras, puedes prepararla y verla aquí.'):check('on',`Enseñar ${THE[id]} en mi web`,p[id].on,v=>save(id,{enabled:v})));
    ({persiana,vaho,pizarra,cuenta,sobremesa,vela,invito,croqueta,mordisco,antojo,oye,horas,mantel,cuantos,fuego,conserva,retorno,cuchara,mundo,barra})[id](box,p);
    const ul=el('ul','mos-notes');p[id].notes.forEach(n=>{const li=el('li','',n.text);li.dataset.ok=n.ok?'1':'0';ul.append(li)});box.append(el('h4','','Qué es tuyo y qué falta'),ul);
    /* el formulario en vivo no se repinta con cada tecla: se perdería lo que se está escribiendo */
    live.hidden=id!=='pizarra';const key=cloud()?.id||'-';if(id==='pizarra'&&liveFor!==key){liveFor=key;liveBox(live,p).catch(()=>{liveFor='';live.append(el('p','','No se ha podido abrir la pizarra en vivo.'))})}
    panel.querySelector('.mos-sky').hidden=id!=='vaho';
    const lk=panel.querySelector('.mos-look'),ls=lk.querySelector('select');lk.hidden=!LOOK[id];if(LOOK[id]&&ls.dataset.piece!==id){ls.replaceChildren(...LOOK[id].map(([v,t])=>new Option(t,v)));ls.dataset.piece=id;ls.value=look[id]||LOOK[id][0][0]}
    if(act)panel.querySelector(`[data-mos="${CSS.escape(act)}"]`)?.focus({preventScroll:true});
  }
  function size(){
    const st=panel.querySelector('.mos-stage'),w=Math.max(240,st.parentElement.clientWidth),[fw,fh]=view==='mobile'?[390,780]:[1280,800],k=view==='mobile'?Math.min(1,w/fw,620/fh):w/fw;
    Object.assign(st.style,{width:Math.round(fw*k)+'px',height:Math.round(fh*k)+'px'});Object.assign(frame.style,{width:fw+'px',height:fh+'px',transform:`scale(${k.toFixed(4)})`});
  }
  function preview(){if(!panel||panel.hidden)return;if(!frame.src)frame.src='momentos-vista.html';else frame.contentWindow?.vistaDraw?.(piece,{sky:piece==='vaho'?sky:'',view,show:LOOK[piece]?look[piece]||LOOK[piece][0][0]:''});size()}
  function show(){
    nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('#studio .studio-panel').forEach(p=>{p.hidden=p!==panel});
    W.model().then(()=>{render();preview()});const sc=document.querySelector('#studio-scroll');if(sc)sc.scrollTop=0;
  }
  function install(){
    nav=document.querySelector('#studio .studio-nav');const scroll=document.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;
    document.head.append(Object.assign(el('style'),{id:'momentos-studio-styles',textContent:css}));
    panel=el('section','studio-panel mos');panel.dataset.panel='momentos';panel.hidden=true;
    const intro=el('div','panel-intro');intro.append(el('h3','','Momentos'),el('p','','Veinte piezas para tu web hechas con lo tuyo: tu nombre, tu horario, tu carta y tus precios. Con una o dos basta: cada una alarga la página.'));
    const tools=el('div','mos-row');for(const [id,t] of [['mobile','Móvil'],['desktop','Escritorio']]){const b=el('button','mos-btn',t);b.type='button';b.dataset.mosView=id;b.setAttribute('aria-pressed',String(id===view));b.addEventListener('click',()=>{view=id;tools.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));preview()});tools.append(b)}
    const sk=el('label','mos-sky','Tiempo'),ss=el('select');[['','El de ahora'],['lluvia','Lluvia'],['frio','Frío'],['templado','Templado'],['calor','Calor']].forEach(([v,t])=>ss.append(new Option(t,v)));ss.style.width='auto';ss.addEventListener('change',()=>{sky=ss.value;preview()});sk.append(ss);tools.append(sk);
    const lk=el('label','mos-look','Ver'),lo=el('select');lo.dataset.mos='look';lo.style.width='auto';lo.addEventListener('change',()=>{look[piece]=lo.value;preview()});lk.append(lo);tools.append(lk);
    const stage=el('div','mos-stage');frame=el('iframe');frame.title='Vista previa de la pieza';stage.append(frame);
    const live=el('div','mos-live');live.hidden=true;
    panel.append(intro,el('p','mos-note','En ensayo: solo se ve en esta Preview. En Producción tu web sigue igual aunque las marques.'),el('div','mos-tabs'),tools,stage,el('div','mos-form'),live);
    scroll.append(panel);btn=el('button','','Momentos');btn.type='button';btn.dataset.panel='momentos';nav.append(btn);btn.addEventListener('click',show);
    addEventListener('momentos:vista',preview);addEventListener('resize',()=>{if(!panel.hidden)size()});
    /* deshacer, otro panel o cargar el proyecto cambian los datos: se repinta si está a la vista y nadie escribe */
    document.addEventListener('restaurant:config-applied',()=>{if(!panel.hidden&&!panel.contains(document.activeElement)){render();clearTimeout(timer);timer=setTimeout(preview,350)}});
    document.documentElement.dataset.momentosStudio='ready';return true;
  }
  window.RestaurantMomentosStudio=Object.freeze({show,render,pick(id){piece=id;render();preview()},get frame(){return frame}});
  if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}
})();
