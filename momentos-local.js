/* Momentos en Studio (27/12/2026) · del proyecto de un restaurante a lo que necesita cada pieza. Puro: sin DOM y sin red.
   plan(proyecto) → {una por pieza (PIECES), schedule, place}; cada pieza dice si está puesta (on), si puede
   enseñarse con lo que hay (ready) y qué sale del local, qué es de la plataforma y qué falta (notes).
   Regla: los datos son los del proyecto. Si falta uno, la pieza lo calla o no se enseña; no se rellena con ejemplos.
   Guarda en `modules.momentos` (aditivo). Ver docs/MOMENTOS-EN-STUDIO.md */
(function(root,factory){
  const node=typeof module==='object'&&module.exports,api=factory(node?require('./momentos-datos.js'):root.MomentosDatos);
  if(node)module.exports=api;else root.MomentosLocal=api;
})(typeof self!=='undefined'?self:this,function(D){
  'use strict';
  const A='assets/momentos/',txt=v=>String(v??'').replace(/\s+/g,' ').trim(),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  const plain=s=>txt(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const HM=/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/,DAY=/^\d{4}-\d{2}-\d{2}$/,PIECES=['persiana','vaho','pizarra','cuenta','sobremesa','vela','invito','croqueta','mordisco','antojo','oye'];
  const PAINT={crema:'#f0e6cf',blanco:'#f4f5f2',amarillo:'#f2c14b',rojo:'#c8372b',verde:'#4f9a72'};
  /* fotos y sonidos de la plataforma para los lotes 2 y 3 (momentos-antojo.html usa los mismos). Contorno: 72 radios medidos en cada foto */
  const B='assets/biblioteca/momentos-antojo/',S='assets/biblioteca/sonidos/';
  const SOUND={
    pan:{word:'Pan',caption:'Así suena la corteza.',src:B+'hogaza-masa-madre.webp',sound:{src:S+'pan-crujiente.mp3',loop:[0.1,5.0]},outline:[0.439,0.437,0.435,0.434,0.434,0.433,0.433,0.432,0.432,0.433,0.433,0.433,0.434,0.435,0.435,0.435,0.434,0.433,0.433,0.433,0.434,0.434,0.433,0.432,0.431,0.43,0.429,0.429,0.431,0.432,0.434,0.434,0.434,0.433,0.433,0.434,0.433,0.432,0.43,0.429,0.431,0.433,0.435,0.436,0.437,0.438,0.44,0.444,0.447,0.45,0.452,0.453,0.453,0.452,0.451,0.451,0.452,0.452,0.453,0.454,0.454,0.454,0.454,0.453,0.452,0.45,0.447,0.445,0.443,0.442,0.442,0.441]},
    brasa:{word:'Brasa',caption:'Así suena la brasa.',src:B+'chuleta-a-la-brasa.webp',sound:{src:S+'brasa-chisporroteo.mp3',loop:[0.1,6.0]},outline:[0.274,0.297,0.33,0.379,0.438,0.478,0.485,0.464,0.432,0.423,0.433,0.45,0.475,0.49,0.489,0.448,0.389,0.354,0.341,0.334,0.332,0.328,0.324,0.321,0.317,0.315,0.308,0.304,0.312,0.321,0.324,0.326,0.332,0.332,0.33,0.335,0.345,0.357,0.372,0.388,0.402,0.414,0.425,0.433,0.439,0.44,0.435,0.436,0.451,0.466,0.465,0.451,0.438,0.418,0.391,0.379,0.385,0.395,0.386,0.346,0.302,0.274,0.256,0.244,0.235,0.23,0.228,0.229,0.232,0.237,0.245,0.257]},
    arroz:{word:'Arroz',caption:'Así suena al hervir.',src:B+'arroz-caldoso-hirviendo.webp',sound:{src:S+'arroz-hirviendo.mp3',loop:[0.1,6.0]},outline:[0.473,0.459,0.454,0.453,0.453,0.453,0.453,0.453,0.454,0.454,0.455,0.455,0.456,0.456,0.456,0.456,0.456,0.455,0.454,0.454,0.453,0.452,0.45,0.45,0.454,0.468,0.489,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.477,0.459,0.452,0.452,0.452,0.453,0.453,0.453,0.453,0.454,0.455,0.455,0.456,0.457,0.458,0.459,0.46,0.46,0.461,0.461,0.462,0.462,0.462,0.462,0.465,0.478,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49]}};
  const MEDIA={
    sobremesa:{wide:{src:k=>`${A}noche-ancha-${k}.webp`,fire:[.4935,.226],card:{u:.517,v:.781,w:.118}},tall:{src:k=>`${A}noche-alta-${k}.webp`,fire:[.444,.22],card:{u:.543,v:.806,w:.31}}},
    vela:{candle:{src:A+'vela.webp',w:420,h:1703,bx:83,bw:257,rim:1489,cap:112,wick:[216,25]},media:{wide:{src:A+'vela-fondo-ancho.webp',base:.80},tall:{src:A+'vela-fondo-alto.webp',base:.765}}},
    invito:{table:A+'mesa.webp',napkin:A+'servilleta.webp',wine:A+'cenital-vino.webp'},
    croqueta:{table:A+'mesa.webp',plate:B+'plato-con-migas.webp',ones:[1,2,3].map(n=>`${B}croqueta-${n}.webp`)},
    mordisco:{sound:{src:S+'mordisco-crujiente.mp3',gain:.9},media:{frames:['entera','un-mordisco','dos-mordiscos','ultimo-trozo'].map(n=>`${B}hamburguesa-${n}.webp`),bites:[[.33,.52],[.26,.36],[.44,.5]],floor:.79}}};
  const TASTE={crujiente:'Crujiente',meloso:'Meloso',picante:'Picante',fresco:'Fresco'};
  const PHRASES={debo:'Te debo una',porque:'Porque sí',celebrar:'Hay que celebrarlo',tiempo:'Cuánto tiempo sin vernos'};
  const num=(v,a,b)=>v!==''&&v!=null&&Number.isFinite(+v)&&+v>=a&&+v<=b?+(+v).toFixed(4):null;

  function week(raw){
    const o={};for(let d=0;d<7;d++){const l=(Array.isArray(obj(raw)[d])?raw[d]:[]).filter(r=>HM.test(r?.[0])&&HM.test(r?.[1])&&r[0]!==r[1]).slice(0,3).map(r=>[r[0],r[1]]);if(l.length)o[d]=l}return o;
  }
  /* lo guardado en modules.momentos, saneado */
  function settings(raw){
    const r=obj(raw),so=obj(r.sobremesa),cr=obj(r.croqueta),ids=(o,ks)=>Object.fromEntries(ks.map(k=>[k,txt(o[k])])),p=obj(r.persiana),v=obj(r.vaho),z=obj(r.pizarra),c=obj(r.cuenta),s=obj(r.schedule),l=obj(r.place),lat=num(l.lat,-90,90),lon=num(l.lon,-180,180);
    return {
      persiana:{enabled:p.enabled===true,tagline:txt(p.tagline).slice(0,28),paint:Object.hasOwn(PAINT,p.paint)?p.paint:'crema',photo:['ambiente','portada','sala'].includes(p.photo)?p.photo:'',keepHero:p.keepHero===true},
      vaho:{enabled:v.enabled===true,written:txt(v.written).slice(0,18),frio:txt(v.frio),templado:txt(v.templado),calor:txt(v.calor)},
      pizarra:{enabled:z.enabled===true,menu:D.normMenu(z.menu)},
      cuenta:{enabled:c.enabled===true,perHead:Math.min(150,Math.max(10,Math.round(+c.perHead)||35)),hidden:Array.isArray(c.hidden)?c.hidden.map(txt).filter(Boolean):[]},
      sobremesa:{enabled:so.enabled===true,where:so.where==='portada'?'portada':'final'},
      vela:{enabled:obj(r.vela).enabled===true},
      invito:{enabled:obj(r.invito).enabled===true,hidden:Array.isArray(r.invito?.hidden)?r.invito.hidden.map(txt).filter(Boolean):[]},
      croqueta:{enabled:cr.enabled===true,dish:txt(cr.dish),units:num(cr.units,1,24)==null?0:Math.round(+cr.units)},
      mordisco:{enabled:obj(r.mordisco).enabled===true,dish:txt(r.mordisco?.dish)},
      antojo:{enabled:obj(r.antojo).enabled===true,...ids(obj(r.antojo),Object.keys(TASTE))},
      oye:{enabled:obj(r.oye).enabled===true,...ids(obj(r.oye),Object.keys(SOUND))},
      schedule:{tz:txt(s.tz)||'Europe/Madrid',week:week(s.week),closedDates:(Array.isArray(s.closedDates)?s.closedDates:[]).filter(d=>DAY.test(d)).slice(0,60)},
      place:{name:txt(l.name).slice(0,40),lat:lat!=null&&lon!=null?lat:null,lon:lat!=null&&lon!=null?lon:null}
    };
  }
  /* horario: el escrito aquí; si no, el de la primera sede (Pedido › sedes). Sin ninguno, no se afirma nada. */
  function scheduleOf(project,st=settings(project?.modules?.momentos)){
    if(Object.keys(st.schedule.week).length)return {from:'momentos',value:st.schedule};
    const s=(Array.isArray(project?.modules?.storefront?.locations)?project.modules.storefront.locations:[]).find(x=>x&&Object.keys(obj(x.hours)).length);
    if(!s)return {from:'',value:null};
    const w=week(Object.fromEntries(['sun','mon','tue','wed','thu','fri','sat'].map((k,i)=>[i,s.hours[k]])));
    const ex=(Array.isArray(s.exceptions)?s.exceptions:[]).filter(e=>DAY.test(e?.date));
    return Object.keys(w).length?{from:'sedes',name:txt(s.name),value:{tz:txt(s.timezone)||'Europe/Madrid',week:w,closedDates:ex.filter(e=>e.closed===true||!e.hours?.length).map(e=>e.date),
      special:Object.fromEntries(ex.filter(e=>e.closed!==true&&e.hours?.length).map(e=>[e.date,e.hours]))}}:{from:'',value:null};
  }
  function placeOf(project,st=settings(project?.modules?.momentos)){
    const R=obj(project?.modules?.reservations),w=obj(R.weather),src=(from,o)=>{const lat=num(o.lat,-90,90),lon=num(o.lon,-180,180);return lat!=null&&lon!=null?{from,lat,lon,name:st.place.name||txt(o.place??o.city)}:null};
    const base=(st.place.lat!=null&&{from:'momentos',...st.place})||(R.enabled===true&&src('reservas',w))||src('sedes',obj((project?.modules?.storefront?.locations||[])[0]))||{from:'',lat:null,lon:null,name:st.place.name};
    /* el proveedor ya elegido en Reservas se respeta; por defecto, el gratuito para uso comercial */
    return {...base,provider:w.provider==='open-meteo'&&R.enabled===true?'open-meteo':'met-norway',endpoint:R.enabled===true?txt(w.endpoint):''};
  }
  /* la foto del plato: subida por el local (cloudPath, ya resuelta a su dirección) o la que trae la ficha */
  function photoOf(d){
    const u=txt(typeof d?.image==='string'?d.image:d?.image?.src);
    if(d?.localMedia===true&&!d.cloudPath)return {url:'',own:false,local:true};
    return {url:u,own:!!d?.cloudPath&&!!u};
  }
  function dishesOf(project){
    const off=new Set(obj(project?.modules?.order).unavailable||[]);
    return (Array.isArray(project?.dishes)?project.dishes:[]).filter(d=>d&&d.enabled!==false&&!d.hidden&&txt(d.name)).map((d,i)=>{const p=photoOf(d);
      return {id:txt(d.id)||`plato-${i+1}`,name:txt(d.name),category:txt(d.category),price:txt(d.price),text:txt(d.short||d.meta),allergens:txt(Array.isArray(d.allergens)?d.allergens.join(', '):d.allergens),image:p.url,own:p.own,sold:off.has(d.id),
        title:plain(d.name),words:plain([d.name,d.short,d.ingredients,d.category].join(' '))}});
  }
  /* qué plato va con cada tiempo, si el local no lo ha elegido: por palabras escritas en SU carta */
  const SCENE={frio:/cocido|guiso|estofad|sopa|caldo|lentej|fabada|ramen|carriller|rabo|asad|brasa|horno|risotto|arroz|curry|chocolate|stew|soup|roast|charcoal/,
    calor:/ensalad|gazpacho|salmorejo|tartar|ceviche|carpaccio|tataki|helad|sorbete|burrata|ostra|melon|sandia|spritz|limonada|sashimi|sushi|poke|crudo|salad|raw|citrus|citric/,templado:/$^/};
  function sceneDishes(st,dishes){
    const pics=dishes.filter(d=>d.image&&!d.sold),used=new Set(),out={};
    for(const k of ['frio','calor','templado']){const d=pics.find(x=>x.id===st.vaho[k]);if(d){out[k]={...d,chosen:true};used.add(d.id)}}
    for(const k of ['frio','calor','templado']){if(out[k])continue;const free=pics.filter(d=>!used.has(d.id)),d=free.find(x=>SCENE[k].test(x.words))||free[0]||pics[0];if(d){out[k]={...d,chosen:false};used.add(d.id)}}
    return out;
  }
  /* textura y sonido: solo si la palabra está escrita en SU carta. Lo que no se sabe no se adivina: el dueño puede elegirlo */
  const TASTES={crujiente:/crujient|crispy|crunch|\bfrit[oa]s?\b|tempura|rebozad|empanad|croquet|chicharr|torrezn/,meloso:/melos[oa]|cremos[oa]|guis[oa]|estofad|carriller|rabo de|risotto|confitad|canelon|lasan/,
    picante:/picant|\bbravas?\b|spicy|\bchil[ei]\b|jalapen|guindill|kimchi/,fresco:/ceviche|tartar|ensalad|gazpacho|salmorejo|carpaccio|sashimi|\bpoke\b|helad|sorbete|granizad/};
  const HEARD={pan:d=>/\bpan\b|hogaza|focaccia|baguette|\bcoca\b/.test(d.title),brasa:d=>/brasa|parrilla|chulet[ao]/.test(d.title)||/a la (brasa|parrilla)/.test(d.words),arroz:d=>/arro(z|ces)|paella|risotto/.test(d.title)&&!/con leche/.test(d.title)};
  const isCro=d=>/croquet/.test(d.title),isBurger=d=>/hamburgues|burger/.test(d.title)&&!/vegan|veget|pollo|chicken|pescad|salmon|atun|gamba|heura/.test(d.words);
  /* un plato distinto por hueco: primero lo elegido por el dueño («-» = no enseñar), luego lo que diga la carta */
  function fill(keys,picked,pool,test){
    const used=new Set(),out={};for(const k of keys){const d=pool.find(x=>x.id===picked[k]&&!used.has(x.id));if(d){out[k]={...d,chosen:true};used.add(d.id)}}
    for(const k of keys){if(out[k]||picked[k]==='-')continue;const d=pool.find(x=>!used.has(x.id)&&test(k,x));if(d){out[k]={...d,chosen:false};used.add(d.id)}}
    return keys.filter(k=>out[k]).map(k=>({key:k,...out[k]}));
  }
  /* a qué hora se abre para cenar, según el horario; '' si solo se abre de día */
  function evening(s){let best='';for(const l of Object.values(obj(s?.week)))for(const [a] of l)if(a>='18:30'&&a<='22:00'&&(!best||a<best))best=a;return best||(Object.values(obj(s?.week)).some(l=>l.some(([a,b])=>a<'18:30'&&(b>='23:00'||b<a)))?'20:30':'')}
  const later=(t,m)=>{const v=(+t.slice(0,2)*60+ +t.slice(3)+m)%1440;return `${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`};
  const own=m=>m&&m.cloudPath&&m.type!=='video'&&txt(m.url)?txt(m.url):'';
  const any=m=>m&&m.type!=='video'&&!m.local&&txt(m.url)?txt(m.url):'';
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];

  function plan(project,{now=new Date()}={}){
    const P=obj(project),st=settings(P.modules?.momentos),brand=txt(P.brand?.name),dishes=dishesOf(P),sch=scheduleOf(P,st),place=placeOf(P,st),M=obj(P.media);
    const note=(ok,text)=>({ok,text});
    /* La Persiana */
    const want=st.persiana.photo,pick=want==='ambiente'?any(M.atmosphere):want==='portada'?any(M.hero):want==='sala'?'':own(M.atmosphere)||own(M.hero),mine=!!pick&&[own(M.atmosphere),own(M.hero)].includes(pick);
    const state=D.openState(sch.value,now);
    const persiana={on:st.persiana.enabled,ready:!!brand,photo:pick,opts:{brand,tagline:st.persiana.tagline,paint:PAINT[st.persiana.paint],schedule:sch.value,media:{shutter:A+'persiana.webp',wide:pick||A+'sala-ancha.webp',tall:pick||A+'sala-alta.webp'}},notes:[
      brand?note(true,`El rótulo es el nombre de tu local: ${brand}.`):note(false,'Falta el nombre del local: sin él no hay rótulo y la pieza no se enseña.'),
      sch.value?note(true,`Horario ${sch.from==='sedes'?'de tu sede'+(sch.name?` ${sch.name}`:''):'escrito aquí'}. Ahora mismo: ${D.openText(state)||'sin datos'}.`):note(false,'Sin horario: la persiana sube igual, pero no dice si está abierto ni cuándo abre.'),
      mine?note(true,'Detrás de la persiana se ve tu foto.'):pick?note(false,'La foto de detrás es la de la plantilla. Sube la de tu sala en Media.'):note(false,'Detrás se ve una sala de la plataforma, que no es la tuya. Sube tu foto de ambiente en Media.')]};
    /* Vaho */
    const sc=sceneDishes(st,dishes),scenes=['frio','templado','calor'].filter(k=>sc[k]),KICK={frio:'Para los días de frío',templado:'Para un día como hoy',calor:'Para los días de calor'};
    const vaho={on:st.vaho.enabled,ready:scenes.length===3,scenes:sc,opts:{weather:{lat:place.lat,lon:place.lon,place:place.name,provider:place.provider,endpoint:place.endpoint},words:Object.fromEntries(Object.entries(KICK).map(([k,kicker])=>[k,{kicker}])),
      dishes:Object.fromEntries(scenes.map(k=>[k,{name:sc[k].name,text:sc[k].text,price:sc[k].price,image:sc[k].image,written:st.vaho.written||'¿Te apetece?',focus:[.5,.5]}]))},notes:[
      scenes.length?note(true,`Platos de tu carta: ${list([...new Set(scenes.map(k=>sc[k].name))])}.`):note(false,'Ningún plato de tu carta tiene foto: el cristal no se enseña.'),
      ...(scenes.length&&scenes.some(k=>!sc[k].own)?[note(false,`Sin foto subida por ti: ${list([...new Set(scenes.filter(k=>!sc[k].own).map(k=>sc[k].name))])}. Se usa la que trae la ficha del plato.`)]:[]),
      place.lat!=null?note(true,`El tiempo es la previsión real${place.name?` en ${place.name}`:' de tu ubicación'}.`):note(false,'Sin ubicación: el cristal sigue la estación del año, y lo dice.')]};
    /* Pizarra Viva */
    const m=st.pizarra.menu,base=['primeros','segundos','postres'].some(k=>m[k].length)?m:null;
    const pizarra={on:st.pizarra.enabled,ready:!!base,base,tz:(sch.value||st.schedule).tz,opts:{media:{slate:A+'pizarra.webp',hand:A+'mano-tiza.webp',cloth:A+'mano-trapo.webp'}},notes:[
      base?note(true,'Menú escrito aquí: se enseña mientras no cambies la pizarra desde el móvil.'):note(false,'No hay menú escrito aquí: la pizarra solo se enseña los días que la escribas desde el móvil.')]};
    /* La Cuenta al Revés */
    const hid=new Set(st.cuenta.hidden),table=dishes.filter(d=>!hid.has(d.id)&&!d.sold),shut=table.filter(d=>D.cents(d.price)!=null),mains=shut.filter(d=>D.roleOf(d)==='principal'),noCat=shut.length>0&&!shut.some(d=>d.category),noAl=shut.filter(d=>!d.allergens);
    const low=Math.min(...shut.map(d=>D.cents(d.price)/100),150);
    const cuenta={on:st.cuenta.enabled,ready:shut.length>=3,opts:{brand,party:{start:4,min:1,max:12},perHead:{start:st.cuenta.perHead,min:Math.max(5,Math.min(12,Math.ceil(low))),max:Math.max(90,Math.min(200,st.cuenta.perHead+60))},media:{table:A+'mesa.webp'},
      dishes:table.map(({id,name,category,price,allergens,image})=>({id,name,category,price,allergens,image}))},notes:[
      shut.length>=3?note(true,`${shut.length} platos con precio cerrado entran en la cuenta.`):note(false,`Solo ${shut.length} ${shut.length===1?'plato tiene':'platos tienen'} precio cerrado. Hacen falta tres para poner la mesa.`),
      ...(table.length>shut.length?[note(false,`Sin precio cerrado, fuera de la suma: ${list(table.filter(d=>D.cents(d.price)==null).map(d=>d.name))}.`)]:[]),
      ...(noCat?[note(false,'Tus platos no tienen categoría: todos cuentan como principales. Escribe «Entrantes», «Principales», «Postres» o «Bebidas» en Platos.')]:shut.length&&!mains.length?[note(false,'Ningún plato cuenta como principal: revisa las categorías en Platos.')]:[]),
      ...(noAl.length?[note(false,`Sin alérgenos escritos; la cuenta manda preguntar en sala: ${list(noAl.map(d=>d.name))}.`)]:[])]};
    /* ───────── lotes 2 y 3 ───────── */
    const live=dishes.filter(d=>!d.sold),pics=live.filter(d=>d.image),slim=({id,name,price,allergens})=>({id,name,price,allergens}),R=obj(P.modules?.reservations);
    const alNote=l=>{const n=l.filter(d=>!d.allergens);return n.length?[note(false,`Sin alérgenos escritos; se manda preguntar en sala: ${list(n.map(d=>d.name))}.`)]:[]};
    const fichas=l=>{const n=l.filter(d=>!d.own);return n.length?[note(false,`Sin foto subida por ti: ${list(n.map(d=>d.name))}. Se usa la que trae la ficha del plato.`)]:[]};
    /* La Sobremesa al Revés */
    const dusk=sch.value?evening(sch.value):'20:30',front=st.sobremesa.where==='portada'&&!st.persiana.enabled;
    const sobremesa={on:st.sobremesa.enabled,ready:!!dusk&&!!brand,front,opts:dusk?{heading:front?brand||'La sobremesa al revés':'La sobremesa al revés',cta:'Reservar esta mesa',timed:!!sch.value,frames:[[262,'Nadie quería irse.'],[185,'El postre, con dos cucharas.'],[110,'¿Me das un poco del tuyo?'],[40,'Pan, vino y lo primero.'],[0,'Esta mesa puede ser la tuya.']].map(([m,text],i)=>({key:i+1,time:later(dusk,m),text}))}:{},notes:[
      ...(brand?[]:[note(false,'Falta el nombre del local.')]),
      !dusk?note(false,'Tu horario es solo de día. Esta pieza cuenta una cena: no se enseña.'):sch.value?note(true,`La noche termina a las ${later(dusk,0)}, cuando abres para cenar.`):note(false,'Sin horario: la noche termina a las 20:30, que es un ejemplo, y esa hora no pasa a la reserva.'),
      note(true,'El nombre que escribe el cliente pasa a tu reserva. Desde aquí no se envía nada.'),
      note(false,'La mesa de las fotos es de la plataforma, no la tuya.'),
      ...(st.sobremesa.where==='portada'&&st.persiana.enabled?[note(false,'La Persiana ya abre tu web: esta pieza sale al final, antes de reservar.')]:[])]};
    /* La Vela de tu Reserva: solo existe con una reserva hecha en este navegador */
    const demo=obj(R.provider).type!=='server';
    const vela={on:st.vela.enabled,ready:R.enabled===true,tz:(sch.value||st.schedule).tz,opts:{},notes:[
      R.enabled===true?note(true,'Se enciende cuando alguien reserva en tu web, y solo la ve esa persona en ese móvil u ordenador.'):note(false,'Hace falta la reserva con elección de mesa: enciéndela en Reservas.'),
      ...(R.enabled===true&&demo?[note(false,'Tu reserva está en modo demostración: la vela lo dice, porque no hay mesa guardada de verdad.')]:[]),
      note(true,'Se puede anular desde la vela, con la misma anulación de tu reserva.'),
      note(false,'Cambiar la hora y avisar de un retraso no se ofrecen: tu reserva todavía no los recibe desde la web. La vela dice que llamen.')]};
    /* Te Invito */
    const gone=new Set(st.invito.hidden),food=pics.filter(d=>D.roleOf(d)!=='bebida'),rank=d=>({principal:0,compartir:1}[D.roleOf(d)]??2),offer=food.filter(d=>!gone.has(d.id)).map((d,i)=>[d,i]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).slice(0,8).map(x=>x[0]);
    const inv=d=>({...slim(d),image:d.image});
    /* un día que tu reserva no admite no se puede proponer, aunque el local abra */
    const noBook=R.enabled===true&&Array.isArray(R.service?.closed)?R.service.closed.map(Number).filter(d=>sch.value?.week?.[d]?.length):[];
    const when=sch.value&&noBook.length?{...sch.value,week:Object.fromEntries(Object.entries(sch.value.week).map(([d,l])=>[d,noBook.includes(+d)?[]:l]))}:sch.value,free=Object.values(obj(when?.week)).some(l=>l.length);
    const invito={on:st.invito.enabled,ready:free&&offer.length>0,pool:food,opts:{schedule:when,phrases:PHRASES,dishes:offer.map(inv),all:food.map(inv)},notes:[
      offer.length?note(true,`Platos de tu carta para invitar: ${list(offer.map(d=>d.name))}.`):note(false,'Ningún plato de tu carta tiene foto: no hay a qué invitar.'),
      ...fichas(offer),
      free?note(true,`Los días y las horas salen de tu horario${noBook.length?', sin los días que tu reserva cierra':''}.`):sch.value?note(false,'Tu reserva cierra todos los días en que abres: la pieza no se enseña. Revísalo en Reservas.'):note(false,'Sin horario no se puede elegir día: la pieza no se enseña. Escríbelo en La Persiana.'),
      note(true,'La invitación viaja en el enlace que envía tu cliente. No se guarda nada, y quien la recibe no ve el precio.'),
      ...alNote(offer)]};
    /* La Última Croqueta */
    const cros=live.filter(isCro),cq=cros.find(d=>d.id===st.croqueta.dish)||cros[0],units=st.croqueta.units;
    const croqueta={on:st.croqueta.enabled,ready:!!cq,pool:cros,opts:cq?{dish:{...slim(cq),sample:true},units}:{},notes:[
      cq?note(true,`Es tu plato: ${cq.name}${cq.price?`, ${cq.price}`:''}.`):note(false,'No hay croquetas en tu carta (o están agotadas): la pieza no se enseña.'),
      ...(cq?[units?note(true,`Dos raciones son ${units*2} croquetas.`):note(false,'No has escrito cuántas trae la ración: no se dice ningún número.'),note(false,'Las croquetas de las fotos son de la plataforma. Tu web pone «Imagen orientativa».'),...alNote([cq])]:[])]};
    /* Mordisco */
    const burs=live.filter(isBurger),bg=burs.find(d=>d.id===st.mordisco.dish)||burs[0];
    const mordisco={on:st.mordisco.enabled,ready:!!bg,pool:burs,opts:bg?{dish:{...slim(bg),sample:true}}:{},notes:[
      bg?note(true,`Es tu plato: ${bg.name}${bg.price?`, ${bg.price}`:''}.`):note(false,'No hay una hamburguesa de carne en tu carta (o está agotada): la pieza no se enseña.'),
      ...(bg?[note(false,'La hamburguesa de las fotos, con queso y sésamo, es de la plataforma. Tu web pone «Imagen orientativa».'),note(false,'El crujido es un sonido de la plataforma.'),...alNote([bg])]:[])]};
    /* Antojo */
    const tas=fill(Object.keys(TASTE),st.antojo,pics,(k,d)=>TASTES[k].test(d.words));
    const antojo={on:st.antojo.enabled,ready:tas.length>1,pool:pics,items:tas,opts:{menu:tas.map(slim),items:tas.map(d=>({key:d.key,word:TASTE[d.key],dish:d.id,image:d.image}))},notes:[
      tas.length?note(tas.length>1,`${tas.map(d=>`${TASTE[d.key]}: ${d.name}`).join('. ')}.${tas.length>1?'':' Hacen falta dos texturas.'}`):note(false,'Tu carta no dice qué es crujiente, meloso, picante o fresco. Elige tú los platos: hacen falta dos.'),
      ...(tas.some(d=>!d.chosen)?[note(true,'Sin elegir, la textura sale de las palabras de tu carta. Revísala.')]:[]),
      ...(tas.length?[note(true,'El detalle a pantalla completa es un trozo de tu misma foto: con 1.500 píxeles de lado se ve nítido.')]:[]),...fichas(tas),...alNote(tas)]};
    /* Se Oye Rico */
    const son=fill(Object.keys(SOUND),st.oye,live,(k,d)=>HEARD[k](d));
    const oye={on:st.oye.enabled,ready:son.length>0,pool:live,items:son,opts:{menu:son.map(slim),items:son.map(d=>({key:d.key,dish:d.id,word:SOUND[d.key].word,caption:SOUND[d.key].caption,sound:SOUND[d.key].sound,...(d.image?{image:d.image,outline:Array(72).fill(.44)}:{src:SOUND[d.key].src,outline:SOUND[d.key].outline,sample:true})}))},notes:[
      son.length?note(true,`${son.map(d=>`${SOUND[d.key].word}: ${d.name}`).join('. ')}.`):note(false,'No hay pan, brasa ni arroz en tu carta. Elige tú un plato que suene a eso.'),
      ...(son.length?[note(false,'Los sonidos son grabaciones de la plataforma, no de tu cocina. Nada suena hasta que el cliente lo toca.')]:[]),
      ...(son.some(d=>!d.image)?[note(false,`Sin foto en tu carta: ${list(son.filter(d=>!d.image).map(d=>d.name))}. Se usa una de la plataforma, con «Imagen orientativa».`)]:[]),...alNote(son)]};
    return {settings:st,brand,schedule:sch,state,place,dishes,persiana,vaho,pizarra,cuenta,sobremesa,vela,invito,croqueta,mordisco,antojo,oye};
  }
  return {PIECES,PAINT,A,MEDIA,SOUND,TASTE,settings,scheduleOf,placeOf,dishesOf,plan};
});
