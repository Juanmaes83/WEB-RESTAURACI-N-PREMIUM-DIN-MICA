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
  const HM=/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/,DAY=/^\d{4}-\d{2}-\d{2}$/,PIECES=['persiana','vaho','pizarra','cuenta','sobremesa','vela','invito','croqueta','mordisco','antojo','oye','horas','mantel','cuantos','fuego','conserva','retorno','cuchara','mundo','barra'];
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
  /* lote 4: fotos de la plataforma (momentos-horas.html usa las mismas) */
  const G='assets/biblioteca/momentos-horas-grupos/';
  Object.assign(MEDIA,{
    horas:{hour:G+'reloj-aguja-horas.webp',minute:G+'reloj-aguja-minutos.webp',hourBox:{w:222,h:900,pivot:819},minuteBox:{w:117,h:1000,pivot:948},
      wide:{src:k=>`${G}horas-ancha-${k}.webp`,focus:[.6,.42],dial:[.6684,.3345],rim:.141,hour:.071,minute:.108},tall:{src:k=>`${G}horas-alta-${k}.webp`,focus:[.5,.455],dial:[.5026,.2933],rim:.338,hour:.17,minute:.258}},
    mantel:{cloth:{mediodia:G+'mantel-dia.webp',noche:G+'mantel-noche.webp'},plates:['assets/biblioteca/pescados/merluza-verde.webp','assets/biblioteca/tapas/gambas-ajillo.webp'],
      props:[{src:A+'cenital-pan.webp'},{src:A+'cenital-vino.webp'},{src:G+'cenital-vela-apagada.webp',lit:G+'cenital-vela-encendida.webp',ratio:.979},{src:G+'cenital-cubiertos.webp',ratio:.273,flat:true},{src:G+'cenital-cubiertos.webp',ratio:.273,flat:true},{src:A+'cenital-vino.webp'}],
      /* x, y, tamaño y giro: primero los dos platos, luego lo demás, en su orden */
      layout:{wide:[[.33,.62,.76],[.76,.36,.54],[.27,.21,.5,-14],[.53,.3,.21],[.6,.62,.3],[.1,.62,.62],[.94,.42,.55,4],[.8,.74,.21]],tall:[[.34,.63,.88],[.78,.36,.62],[.25,.22,.54,-14],[.52,.27,.23],[.7,.68,.33],[.07,.66,.62],[-1,-1,0],[.88,.6,.23]]}},
    cuantos:{chair:G+'cenital-silla.webp',setting:G+'cenital-servicio.webp',centre:G+'cenital-centro.webp',wine:A+'cenital-vino.webp',table:A+'mesa.webp'}});
  /* lote 5: fotos de la plataforma (momentos-volver.html usa las mismas) */
  const Z='assets/biblioteca/momentos-volver/';
  Object.assign(MEDIA,{fuego:{wood:Z+'tabla-roble.webp',brand:Z+'tabla-diez-marcas.webp',iron:Z+'hierro-marcar.webp',ironRatio:1500/166,ironHead:.47,board:{c:[.49805,.49609],ring:.25}},
    conserva:{jar:Z+'tarro-cena.webp',cork:Z+'corcho-tapon.webp',corkRatio:436/744},retorno:{pass:Z+'barra-pase.webp',cloche:Z+'campana-plata.webp'}});
  /* lote 6: fotos de la plataforma (momentos-oficio.html usa las mismas) */
  const O='assets/biblioteca/momentos-oficio/';
  Object.assign(MEDIA,{cuchara:{spoon:O+'cuchara-plata.webp'},mundo:{table:O+'paella-mesa.webp',whole:O+'paella-entera.webp',near:O+'paella-cerca.webp',men:O+'paella-labradores.webp'},
    barra:{dish:O+'tortilla-barra.webp',dishBox:[.359863,.564706,.290039,.169853],eras:{1926:O+'barra-1926.webp',1958:O+'barra-1958.webp',1986:O+'barra-1986.webp',hoy:O+'barra-hoy.webp'}}});
  /* de dónde sale la foto de un espacio: la subida para él, o una de las cuatro de Media */
  const ROOMPIC={portada:'hero',origen:'origin',ambiente:'atmosphere',chef:'chef'},PER={persona:'por persona',paella:'por paella'};
  const FLOOR={comedor:{floor:G+'suelo-comedor.webp',meters:5},salon:{floor:G+'suelo-salon.webp',meters:6},jardin:{floor:G+'suelo-jardin.webp',meters:7}};
  /* momentos del día: franja habitual, texto y palabras con las que se reconoce un plato suyo. Comida y cena, los principales */
  const HOURS={desayuno:{label:'Desayuno',win:[480,720],text:'Para empezar el día.',re:/desayun|tostad|\bcafes?\b|croissant|cruasan|zumo|bolleria/},vermut:{label:'Vermut',win:[720,810],text:'Algo antes de comer.',re:/vermu|aperitiv|aceitun|olivas|boqueron|anchoa|\bgildas?\b|encurtid/},
    comida:{label:'Comida',win:[810,990],text:'La hora de sentarse.'},merienda:{label:'Merienda',win:[1020,1170],text:'Un alto en la tarde.',re:/meriend|churro|\btartas?\b|bizcocho|gofre|tortitas|chocolate a la taza/},cena:{label:'Cena',win:[1200,1440],text:'Sin prisa.',night:true}};
  const TASTE={crujiente:'Crujiente',meloso:'Meloso',picante:'Picante',fresco:'Fresco'};
  const PHRASES={debo:'Te debo una',porque:'Porque sí',celebrar:'Hay que celebrarlo',tiempo:'Cuánto tiempo sin vernos'};
  const num=(v,a,b)=>v!==''&&v!=null&&Number.isFinite(+v)&&+v>=a&&+v<=b?+(+v).toFixed(4):null;

  function week(raw){
    const o={};for(let d=0;d<7;d++){const l=(Array.isArray(obj(raw)[d])?raw[d]:[]).filter(r=>HM.test(r?.[0])&&HM.test(r?.[1])&&r[0]!==r[1]).slice(0,3).map(r=>[r[0],r[1]]);if(l.length)o[d]=l}return o;
  }
  const mm=t=>+t.slice(0,2)*60+ +t.slice(3),hm=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`,short=t=>t.replace(/^0/,'');
  const idList=(v,n)=>[...new Set((Array.isArray(v)?v:[]).map(txt).filter(Boolean))].slice(0,n);
  const clockOf=o=>HM.test(o?.from)&&HM.test(o?.to)&&o.from!==o.to?{from:o.from,to:o.to}:{from:HM.test(o?.from)?o.from:'',to:HM.test(o?.to)?o.to:''};
  const whole=(v,a,b)=>num(v,a,b)==null?0:Math.round(+v);
  const date=v=>DAY.test(v)&&!Number.isNaN(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().startsWith(v)?v:'';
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
      horas:{enabled:obj(r.horas).enabled===true,...Object.fromEntries(Object.keys(HOURS).map(k=>{const m=obj(obj(r.horas)[k]);return [k,{off:m.off===true,...clockOf(m),dishes:idList(m.dishes,3)}]}))},
      mantel:{enabled:obj(r.mantel).enabled===true,...Object.fromEntries(['mediodia','noche'].map(k=>{const m=obj(obj(r.mantel)[k]);return [k,{...clockOf(m),dishes:idList(m.dishes,4)}]}))},
      cuantos:{enabled:obj(r.cuantos).enabled===true,max:whole(obj(r.cuantos).max,2,200),contact:txt(obj(r.cuantos).contact).slice(0,80),
        rooms:(Array.isArray(r.cuantos?.rooms)?r.cuantos.rooms:[]).slice(0,4).map(q=>({name:txt(q?.name).slice(0,28),max:whole(q?.max,2,200),floor:Object.hasOwn(FLOOR,q?.floor)?q.floor:'comedor'})),
        menu:{name:txt(r.cuantos?.menu?.name).slice(0,40),price:txt(r.cuantos?.menu?.price).slice(0,14),min:whole(r.cuantos?.menu?.min,2,200)}},
      fuego:{enabled:obj(r.fuego).enabled===true,goal:whole(obj(r.fuego).goal,5,10)||10,prize:txt(obj(r.fuego).prize).slice(0,60),how:txt(obj(r.fuego).how).slice(0,80)},
      conserva:{enabled:obj(r.conserva).enabled===true,offer:txt(obj(r.conserva).offer).slice(0,90).replace(/[.\s]+$/,'')},
      retorno:{enabled:obj(r.retorno).enabled===true,dishes:idList(obj(r.retorno).dishes,3),until:Object.fromEntries(Object.entries(obj(obj(r.retorno).until)).slice(0,40).map(([k,v])=>[k,txt(v).slice(0,20)])),
        ends:date(obj(r.retorno).ends),contact:txt(obj(r.retorno).contact).slice(0,80),votes:Object.fromEntries(Object.entries(obj(obj(r.retorno).votes)).slice(0,40).filter(([,v])=>v!==''&&v!=null&&Number.isInteger(+v)&&+v>=0&&+v<=99999).map(([k,v])=>[k,+v])),
        returns:{dish:txt(obj(obj(r.retorno).returns).dish),from:date(obj(obj(r.retorno).returns).from)}},
      cuchara:{enabled:obj(r.cuchara).enabled===true,rooms:[0,1,2].map(i=>{const q=obj(Array.isArray(r.cuchara?.rooms)?r.cuchara.rooms[i]:null);return {name:txt(q.name).slice(0,40),text:txt(q.text).slice(0,160),photo:q.photo==='propia'||Object.hasOwn(ROOMPIC,q.photo)?q.photo:''}})},
      mundo:{enabled:obj(r.mundo).enabled===true,dish:txt(obj(r.mundo).dish),min:whole(obj(r.mundo).min,2,40),per:Object.hasOwn(PER,obj(r.mundo).per)?r.mundo.per:''},
      barra:{enabled:obj(r.barra).enabled===true,dish:txt(obj(r.barra).dish),today:txt(obj(r.barra).today).slice(0,140),
        years:(Array.isArray(r.barra?.years)?r.barra.years:[]).slice(0,5).map(q=>({year:whole(q?.year,1,9999),text:txt(q?.text).slice(0,140),price:txt(q?.price).slice(0,30)}))},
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
  /* con all, también los que el dueño ha ocultado de la carta (off) */
  function dishesOf(project,all=false){
    const off=new Set(obj(project?.modules?.order).unavailable||[]);
    return (Array.isArray(project?.dishes)?project.dishes:[]).filter(d=>d&&(all||d.enabled!==false&&!d.hidden)&&txt(d.name)).map((d,i)=>{const p=photoOf(d);
      return {off:d.enabled===false||!!d.hidden,id:txt(d.id)||`plato-${i+1}`,name:txt(d.name),category:txt(d.category),price:txt(d.price),text:txt(d.short||d.meta),allergens:txt(Array.isArray(d.allergens)?d.allergens.join(', '):d.allergens),image:p.url,own:p.own,sold:off.has(d.id),
        title:plain(d.name),says:plain([d.name,d.short,d.ingredients].join(' ')),words:plain([d.name,d.short,d.ingredients,d.category].join(' '))}});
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
  /* la foto es una paella con gamba, mejillón, almeja y verdura: otra paella no vale. Sin marisco escrito, la elige el dueño */
  const SEA=/marisc|\bmixta\b|gamb|langostin|carabiner|cigal|bogavant|mejill|almej|\bmar\b/,HUERTA=/verdur|veget|vegan|setas|huerta/;
  const isPaella=d=>(/paella/.test(d.title)||/\barro(z|ces)\b/.test(d.title)&&SEA.test(d.says))&&!/negr[oa]|caldos|melos|con leche|valencian|conejo|pollo|vegan|fideu|senyoret|senoret|a banda|croquet|ensalad/.test(d.says)&&!HUERTA.test(d.title)&&(SEA.test(d.says)||!HUERTA.test(d.says));
  const isTortilla=d=>/\btortillas?\b/.test(d.title)&&!/frances|camaron|trigo|maiz|mexican|\bmex\b|wrap|taco|burrit|quesad|sacromonte|bacalao|\bchips?\b|nacho/.test(d.says);
  const isCro=d=>/croquet/.test(d.title),isBurger=d=>/hamburgues|burger/.test(d.title)&&!/vegan|veget|pollo|chicken|pescad|salmon|atun|gamba|heura/.test(d.words);
  /* un plato distinto por hueco: primero lo elegido por el dueño («-» = no enseñar), luego lo que diga la carta */
  function fill(keys,picked,pool,test){
    const used=new Set(),out={};for(const k of keys){const d=pool.find(x=>x.id===picked[k]&&!used.has(x.id));if(d){out[k]={...d,chosen:true};used.add(d.id)}}
    for(const k of keys){if(out[k]||picked[k]==='-')continue;const d=pool.find(x=>!used.has(x.id)&&test(k,x));if(d){out[k]={...d,chosen:false};used.add(d.id)}}
    return keys.filter(k=>out[k]).map(k=>({key:k,...out[k]}));
  }
  /* a qué hora se abre para cenar, según el horario; '' si solo se abre de día */
  function evening(s){let best='';for(const l of Object.values(obj(s?.week)))for(const [a] of l)if(a>='18:30'&&a<='22:00'&&(!best||a<best))best=a;return best||(Object.values(obj(s?.week)).some(l=>l.some(([a,b])=>a<'18:30'&&(b>='23:00'||b<a)))?'20:30':'')}
  /* a qué horas se abre algún día de la semana, todo junto y sin solapes, en minutos. Un cierre de madrugada pasa de 1440 */
  function openings(s){const out=[];for(const [a,b] of Object.values(obj(s?.week)).flat().map(([a,b])=>[mm(a),mm(b)]).map(([a,b])=>[a,b<=a?b+1440:b]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])){const l=out.at(-1);if(l&&a<=l[1])l[1]=Math.max(l[1],b);else out.push([a,b])}return out}
  /* por dónde se pide un grupo grande: lo escrito aquí; si no, el WhatsApp o el teléfono que la web ya enseña */
  const digits=v=>txt(v).replace(/[^\d+]/g,''),phone=v=>/^\+?\d{9,15}$/.test(digits(v))&&!/0{6}$/.test(digits(v));
  function contactOf(P,own){
    if(/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(own))return {type:'mail',value:own,from:'aquí'};if(phone(own))return {type:'tel',value:own,from:'aquí'};
    const w=obj(P.modules?.whatsapp),l=obj(P.modules?.location);
    if(w.enabled===true&&phone(w.phone))return {type:'wa',value:txt(w.phone),from:'WhatsApp'};if(l.enabled===true&&phone(l.phone))return {type:'tel',value:txt(l.phone),from:'Ubicación'};return null;
  }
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
    /* ───────── lote 4 ───────── */
    const byId=id=>live.find(d=>d.id===id),line=({name,price,allergens})=>({name,price,allergens}),opens=openings(sch.value),role=r=>live.filter(d=>D.roleOf(d)===r);
    /* Las Horas de la Casa: un momento existe si el local abre a esa hora Y tiene un plato que poner */
    const meals=[...role('principal'),...role('compartir')],turn=(n,k)=>meals.length?[...new Set([0,1,2].map(i=>meals[(i+n)%meals.length]))].slice(0,k):[];
    const moments=[],lost=[];
    for(const [k,h] of Object.entries(HOURS)){const s=st.horas[k];if(s.off)continue;
      const own=!!(s.from&&s.to),cut=opens.map(([a,b])=>[Math.max(a,h.win[0]),Math.min(b,h.win[1])]).sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]))[0],ok=cut&&cut[1]-cut[0]>=60;
      const mine=s.dishes.map(byId).filter(Boolean),list=mine.length?mine:h.re?live.filter(d=>h.re.test(d.title)||h.re.test(plain(d.category))).slice(0,3):turn(k==='cena'?3:0,3);
      if(!own&&!ok){if(mine.length)lost.push(`${h.label}: tu horario no abre a esa hora`);continue}if(!list.length){if(own)lost.push(`${h.label}: elige sus platos`);continue}
      const from=own?s.from:hm(cut[0]),to=own?s.to:hm(cut[1]);moments.push({key:k,label:h.label,from,to,at:'',text:h.text,...(h.night?{night:true}:{}),dishes:list,chosen:mine.length>0})}
    /* si dos franjas se pisan, manda la primera: el motor quitaría la otra sin decirlo */
    const seen=[];for(const m of moments.sort((a,b)=>mm(a.from)-mm(b.from))){const l=seen.at(-1),end=l?mm(l.to)+(l.to<=l.from?1440:0):-1;if(mm(m.from)<end)lost.push(`${m.label}: se pisa con ${l.label.toLowerCase()}`);else seen.push(m)}
    const horas={on:st.horas.enabled,ready:seen.length>1,pool:live,items:seen,tz:(sch.value||st.schedule).tz,opts:{tz:(sch.value||st.schedule).tz,opens,moments:seen.map(({chosen,...m})=>({...m,dishes:m.dishes.map(line)}))},notes:[
      seen.length>1?note(true,`${seen.map(m=>`${m.label}, de ${short(m.from)} a ${short(m.to)}`).join('. ')}.`):note(false,!sch.value&&!seen.length?'Sin horario no hay reloj: la pieza no se enseña. Escríbelo en La Persiana.':'Hacen falta dos momentos del día con platos tuyos: la pieza no se enseña.'),
      ...(lost.length?[note(false,`No salen: ${lost.join('. ')}.`)]:[]),
      ...(seen.some(m=>!m.chosen)?[note(false,`Platos puestos por la carta, sin elegirlos tú: ${list(seen.filter(m=>!m.chosen).map(m=>m.label.toLowerCase()))}. Revísalos.`)]:[]),
      ...(seen.length?[note(true,'Las franjas son las habituales, recortadas a tu horario de la semana. Cámbialas si las tuyas son otras.'),note(false,'La mesa y los platos de las fotos son de la plataforma. Tu web pone «Imagen orientativa».'),note(false,'No se dice cuántas mesas quedan: tu web todavía no lo sabe hora a hora.')]:[]),...alNote([...new Set(seen.flatMap(m=>m.dishes))])]};
    /* Tirón de Mantel: dos cartas. Cuál es cuál solo lo sabe el dueño: sin elegir los platos de las dos, no se enseña */
    const TURN={mediodia:{title:'Carta de mediodía',text:'',cta:'Reservar para comer',want:'14:00',fit:([a,b])=>a>=660&&a<960&&b<=1080},noche:{title:'Carta de noche',text:'',cta:'Reservar para cenar',want:'21:00',night:true,fit:([a])=>a>=1080}};
    const cards=['mediodia','noche'].map(k=>{const s=st.mantel[k],t=TURN[k],o=opens.find(t.fit),from=s.from&&s.to?s.from:o?hm(o[0]):'',to=s.from&&s.to?s.to:o?hm(o[1]%1440||1440):'';return {key:k,title:t.title,night:!!t.night,cta:t.cta,from,to,hours:from?`De ${short(from)} a ${short(to)}`:'',time:from&&t.want>=from&&(t.want<to||to<from)?t.want:from,dishes:s.dishes.map(byId).filter(Boolean)}});
    const both=cards.every(c=>c.dishes.length),timed=cards.every(c=>c.from),asked=[...new Set(cards.flatMap(c=>c.dishes))];
    /* los platos no se mueven con el tirón: primero los que se sirven en los dos turnos; si no los hay, uno de cada, y se dice */
    const dressed=asked.filter(d=>d.image&&D.roleOf(d)!=='bebida'),twice=d=>cards.every(c=>c.dishes.includes(d)),shown=[...new Set([...dressed.filter(twice),dressed.find(d=>cards[0].dishes.includes(d)),dressed.find(d=>cards[1].dishes.includes(d)&&!cards[0].dishes.includes(d)),...dressed])].filter(Boolean).slice(0,2),plates=shown.length===2?shown:[],odd=plates.filter(d=>!twice(d));
    const mantel={on:st.mantel.enabled,ready:both&&timed,pool:live,cards,opts:{tz:(sch.value||st.schedule).tz,cards:cards.map(c=>({...c,dishes:c.dishes.map(line)})),plates:plates.map(d=>d.image),mixed:odd.length>0},notes:[
      both?note(true,`Mediodía: ${list(cards[0].dishes.map(d=>d.name))}. Noche: ${list(cards[1].dishes.map(d=>d.name))}.`):note(false,`Elige los platos de ${list(cards.filter(c=>!c.dishes.length).map(c=>c.key==='noche'?'la noche':'mediodía'))}: solo tú sabes qué sirves en cada turno. Hasta entonces la pieza no se enseña.`),
      timed?note(true,`Mediodía, de ${short(cards[0].from)} a ${short(cards[0].to)}. Noche, de ${short(cards[1].from)} a ${short(cards[1].to)}.`):note(false,`Falta a qué hora se sirve ${list(cards.filter(c=>!c.from).map(c=>c.key==='noche'?'la carta de noche':'la de mediodía'))}: tu horario no lo deja claro. Escríbelo aquí.`),
      plates.length?note(true,`En la mesa se ven ${list(plates.map(d=>d.name))}, con tu foto. El mejor resultado lo da una foto desde arriba.`):note(false,'Hacen falta dos platos con foto. Mientras, en la mesa salen dos de la plataforma y tu web pone «Imagen orientativa».'),
      ...(odd.length?[note(false,`${list(odd.map(d=>d.name))}: solo en uno de los dos turnos, y en la mesa se ve en los dos. Tu web pone «Imagen orientativa». Se quita eligiendo dos platos con foto que sirvas a mediodía y de noche.`)]:[]),
      ...fichas(plates),note(false,'Los manteles, el pan, las copas y la vela son de la plataforma.'),...alNote(asked)]};
    /* ¿Cuántos Sois?: hasta dónde llega el grupo lo escribe el dueño */
    const cu=st.cuantos,named=cu.rooms.filter(q=>q.name&&q.max),half=cu.rooms.filter(q=>(q.name||q.max)&&!(q.name&&q.max)),top=cu.max||Math.max(0,...named.map(q=>q.max)),online=R.enabled===true?Math.min(40,whole(obj(R.party).max,1,40)||8):6,contact=contactOf(P,cu.contact),price=D.cents(cu.menu.price);
    const cuantos={on:cu.enabled,ready:top>1&&(!!contact||top<=online),opts:{max:top,online,start:Math.min(top,12),contact,brand,rooms:named.length?named.map((q,i)=>({key:'sala'+(i+1),name:q.name,max:q.max,...FLOOR[q.floor]})):[{key:'base',...FLOOR.comedor}],menu:price!=null?{name:cu.menu.name||'Menú de grupo',price:cu.menu.price,min:cu.menu.min||online+1}:null},notes:[
      top>1?note(true,`Grupos de hasta ${top} personas${cu.max?'':', lo que cabe en tu sala más grande'}.`):note(false,'Escribe cuántas personas caben en tu grupo más grande: sin ese número la pieza no se enseña.'),
      top>1&&top<=online?note(true,`Todos los grupos van a tu reserva, que admite hasta ${online} personas.`):contact?note(true,`Hasta ${online} personas, a tu reserva. Más, presupuesto por ${({mail:'correo',tel:'teléfono',wa:'WhatsApp'})[contact.type]}: ${contact.value}${contact.from==='aquí'?'':`, el de ${contact.from}`}. Lo envía el cliente.`):note(false,`Tu reserva admite hasta ${online} personas. Para grupos mayores falta un correo o un teléfono: sin él la pieza no se enseña.`),
      named.length?note(true,`Salas: ${list(named.map(q=>`${q.name}, hasta ${q.max}`))}.`):note(false,'Sin salas escritas: no se dice en cuál cabe el grupo.'),
      ...(half.length?[note(false,'Hay una sala sin nombre o sin aforo: no se enseña.')]:[]),
      price!=null?note(true,`${cu.menu.name||'Menú de grupo'}, ${cu.menu.price} por persona, a partir de ${cu.menu.min||online+1}. Se enseña el total, y se dice que el precio final lo confirmas tú.`):cu.menu.price?note(false,`«${cu.menu.price}» no es un precio cerrado: no se suma ni se enseña.`):note(false,'Sin precio de menú de grupo: no se dice ningún total.'),
      note(false,'Las mesas y las sillas son de la plataforma, no tu plano. Tu web pone «Imagen orientativa».')]};
    /* ───────── lote 5 ───────── */
    const tz=(sch.value||st.schedule).tz;
    /* Marcado a Fuego: el club cuenta puntos de pedidos, no visitas, y no sabe entregar este premio. Se prepara y se ve aquí; en la web no sale */
    /* C38: con la tarjeta de sellos puesta, las visitas son sus sellos, y el premio y el número son los de la tarjeta. Uno solo, no dos */
    const sl=obj(P.modules?.sellos),slGoal=whole(sl.goal,5,12)||10,slPrize=txt(sl.prize).slice(0,60),card=sl.enabled===true&&!!slPrize&&DAY.test(sl.since);
    const fuego=card?{on:st.fuego.enabled,card:true,ready:slGoal<=10,opts:{tz,goal:Math.min(10,slGoal),prize:slPrize,prizeHow:'Abre «Mi cuenta» y enseña tu código en el local.'},notes:[
      note(true,`Cada sello es una marca. Premio a las ${slGoal} visitas: ${slPrize}.`),
      ...(slGoal>10?[note(false,`La tabla tiene sitio para 10 marcas y tu tarjeta pide ${slGoal}: baja el número en «Clientes, puntos y sellos» para poder enseñarla.`)]:[]),
      note(true,'Solo la ve quien ya tiene sellos: un socio del QR en su móvil, o un cliente que acaba de entrar en su cuenta.'),
      note(true,'Marcar es un gesto. Los sellos los pones tú al leer su código, y el premio se entrega en el mismo lector.'),
      note(false,'La madera y el hierro de las fotos son de la plataforma.')]}:{on:false,soon:true,ready:true,opts:{tz,goal:st.fuego.goal,prize:st.fuego.prize,prizeHow:st.fuego.how},notes:[
      note(false,'Todavía no sale en tu web. Tu club cuenta puntos de pedidos, no visitas, y no puede entregar este premio. Lo que escribas aquí queda guardado.'),
      note(false,'Las visitas de la vista previa son de ejemplo.'),
      st.fuego.prize?note(true,`Premio a las ${st.fuego.goal} visitas: ${st.fuego.prize}.`):note(false,'Sin premio escrito: la tabla no promete nada.'),
      note(false,'La madera y el hierro de las fotos son de la plataforma.')]};
    /* La Conserva: la abre el código de la mesa. El cliente elige el plato y se guarda en su navegador */
    const eaten=live.filter(d=>D.roleOf(d)!=='bebida');
    const conserva={on:st.conserva.enabled,ready:!!brand&&eaten.length>0,opts:{tz,place:brand,offer:st.conserva.offer,dishes:eaten.map(d=>d.name)},notes:[
      ...(brand?[]:[note(false,'Falta el nombre del local.')]),
      eaten.length?note(true,`El cliente elige entre ${eaten.length===1?'el único plato':`los ${eaten.length} platos`} de tu carta.`):note(false,'No hay platos en tu carta: la pieza no se enseña.'),
      note(true,'Solo sale a quien abre el código de la mesa, o a quien ya guarda un tarro en ese navegador.'),
      st.conserva.offer?note(true,`Al abrirse propone: «${st.conserva.offer}». La cumples tú. La web no comprueba la visita.`):note(false,'Sin propuesta: al abrirse solo pregunta si repiten.'),
      note(false,'No recibes ningún dato: ni quién guarda un tarro ni cuántos hay. Si el cliente cambia de móvil, lo pierde.'),
      note(false,'El tarro de la foto es de la plataforma. Tu web pone «Imagen orientativa».')]};
    /* El Retorno: platos que el dueño ha ocultado de su carta. El voto es un mensaje que envía el cliente; quien cuenta y decide es el dueño */
    const re=st.retorno,every=dishesOf(P,true),past=every.filter(d=>d.off&&d.image),blind=every.filter(d=>d.off&&!d.image),won=every.find(d=>d.id===re.returns.dish&&d.image),winner=won&&re.returns.from?won:null;
    const chosen=re.dishes.map(id=>every.find(d=>d.id===id&&d.image)).filter(Boolean),back=chosen.filter(d=>!d.off&&d!==winner),base3=(chosen.length?chosen.filter(d=>!back.includes(d)):past).slice(0,3),cast=winner&&!base3.includes(winner)?[winner,...base3].slice(0,3):base3;
    const c5=contactOf(P,re.contact),to=!c5||c5.type==='tel'&&c5.from!=='aquí'?null:c5.type==='tel'?{...c5,type:'wa'}:c5,over=!!re.ends&&re.ends<D.wall(now,tz).date,count=cast.length>0&&cast.every(d=>Object.hasOwn(re.votes,d.id)),openVote=!winner&&!over;
    const retorno={on:re.enabled,ready:cast.length>1&&(!openVote||!!to),pool:past,items:cast,contact:to,opts:{tz,by:to?(to.type==='wa'?'WhatsApp':'tu correo'):'',ends:re.ends||null,returns:winner?{dish:winner.id,from:re.returns.from}:null,votes:count?Object.fromEntries(cast.map(d=>[d.id,re.votes[d.id]])):null,stamp:'recuento del restaurante',
      dishes:cast.map(d=>({id:d.id,name:d.name,note:re.until[d.id]?`En la carta hasta ${re.until[d.id]}`:'',allergens:d.allergens||'Pregunta en sala.',src:d.image}))},notes:[
      cast.length>1?note(true,`Platos: ${list(cast.map(d=>d.name))}.`):note(false,'Hacen falta dos platos con foto que ya no estén en tu carta. En Platos, desmarca «Visible en menú» en vez de borrarlos.'),
      ...(back.length?[note(false,`En tu carta ahora mismo, así que no se pide que ${back.length>1?'vuelvan':'vuelva'}: ${list(back.map(d=>d.name))}.`)]:[]),
      ...(blind.length?[note(false,`Ocultos sin foto, no se pueden elegir: ${list(blind.slice(0,6).map(d=>d.name))}.`)]:[]),
      winner?note(true,`Vuelve ${winner.name}, desde el ${re.returns.from.split('-').reverse().join('/')}. Lo has decidido tú.`):over?note(false,'La votación está cerrada. Di qué plato vuelve y desde qué día.'):to?note(true,`El voto se abre en ${to.type==='wa'?'WhatsApp':'el correo del cliente'}, para ${to.value}${to.from==='aquí'?'':', el de WhatsApp'}. Lo envía él.`):note(false,'Falta un WhatsApp o un correo donde recibir los votos: sin él la pieza no se enseña.'),
      ...(won&&!re.returns.from?[note(false,`Falta desde qué día vuelve ${won.name}: hasta entonces no se anuncia.`)]:[]),
      ...(!winner?[note(false,'Los votos los cuentas tú: nadie impide que una persona escriba dos veces.'),count?note(true,'Tu recuento se enseña a quien vota y al cerrar la votación.'):note(false,'Sin el recuento de todos los platos no se enseña ningún número.')]:[]),
      ...fichas(cast),...alNote(cast),note(false,'Las campanas y la barra son de la plataforma.')]};
    /* ───────── lote 6 ───────── */
    /* La Cuchara: refleja el local. Un espacio existe si tiene nombre y foto; la de la plantilla solo si el dueño la elige, y se dice */
    const q6=st.cuchara.rooms.map((q,i)=>{const m=q.photo==='propia'?M['espacio'+(i+1)]:M[ROOMPIC[q.photo]],src=q.photo==='propia'?own(m):any(m);return {...q,id:'espacio'+(i+1),src,own:!!src&&src===own(m)}});
    const spaces=q6.filter(q=>q.name&&q.src),bare6=q6.filter(q=>q.name&&!q.src),anon=q6.filter(q=>!q.name&&(q.src||q.text)),loan=spaces.filter(q=>!q.own),twin=spaces.length>new Set(spaces.map(q=>q.src)).size;
    const cuchara={on:st.cuchara.enabled,ready:spaces.length>0,rooms:q6,opts:{brand,rooms:spaces.map(({id,name,text,src})=>({id,name,text,src})),loan:loan.length>0},notes:[
      spaces.length?note(true,`En la cuchara se ve${spaces.length>1?'n':''} ${list(spaces.map(q=>q.name))}.`):note(false,'Escribe el nombre de un espacio y ponle su foto: sin eso la pieza no se enseña.'),
      ...(bare6.length?[note(false,`Sin foto, no sale${bare6.length>1?'n':''}: ${list(bare6.map(q=>q.name))}.`)]:[]),...(anon.length?[note(false,'Hay un espacio sin nombre: no se enseña.')]:[]),
      ...(loan.length?[note(false,`La foto de ${list(loan.map(q=>q.name))} es la de la plantilla, no de tu local. Tu web pone «Imagen orientativa». Sube la tuya.`)]:[]),
      ...(twin?[note(false,'Dos espacios llevan la misma foto.')]:[]),
      ...(spaces.length?[note(true,'La mejor foto es apaisada y con todo el espacio a la vista. Si es vertical, se recorta el centro.'),note(false,'La cuchara es de la plataforma.')]:[])]};
    /* Mundo en Miniatura: la foto es una paella de marisco. Solo sale con una paella de su carta */
    const pae=live.filter(isPaella),mu=st.mundo.dish==='-'?null:pae.find(d=>d.id===st.mundo.dish)||pae.find(d=>SEA.test(d.says)),per=/\d/.test(mu?.price||'')?PER[st.mundo.per]||'':'';
    const mundo={on:st.mundo.enabled,ready:!!mu,pool:pae,opts:mu?{brand,dish:{name:mu.name,priceText:mu.price,per,min:st.mundo.min||null,text:mu.text,allergens:mu.allergens||'pregunta en sala'}}:{},notes:[
      mu?note(true,`Es tu plato: ${mu.name}${mu.price?`, ${mu.price}${per?' '+per:''}`:''}.`):pae.length?note(false,`La paella de la foto lleva marisco y tu carta no dice si ${pae[0].name} también. Elígela tú si es así: hasta entonces no se enseña.`):note(false,'No hay una paella de marisco en tu carta (o está agotada): la pieza no se enseña. Una valenciana, de pollo o de verduras no vale: la foto lleva gambas, mejillones y almejas.'),
      ...(mu?[st.mundo.min?note(true,`Mínimo ${st.mundo.min} personas.`):note(false,'No has escrito el mínimo de personas: no se dice.'),...(/\d/.test(mu.price)&&!per?[note(false,'No has dicho si el precio es por persona o por paella: sale solo el número.')]:[]),
        note(false,'La paella de la foto es de la plataforma. Tu web pone «Imagen orientativa» y avisa de que la gente diminuta no va en el plato.'),...alNote([mu])]:[])]};
    /* Una Barra, Cien Años: solo las fechas que escribe el dueño. La tortilla sale si la tiene en la carta */
    const ba=st.barra,year=+D.wall(now,tz).date.slice(0,4),dated=new Set(),past6=ba.years.filter(e=>e.year>=1500&&e.year<=year&&e.text&&!dated.has(e.year)&&dated.add(e.year)).sort((a,b)=>a.year-b.year),off6=ba.years.filter(e=>(e.year||e.text||e.price)&&!past6.includes(e));
    const tor=live.filter(isTortilla),tt=ba.dish==='-'?null:tor.find(d=>d.id===ba.dish)||tor[0],nowToo=!!ba.today&&past6.length>0&&past6.at(-1).year<year,steps=past6.length+(nowToo?1:0),age=past6.length?year-past6[0].year:0;
    const barra={on:ba.enabled,ready:steps>1,pool:tor,dish:tt||null,opts:{brand,dish:tt?.name||'',history:{years:past6.map(({year,text,price})=>({year,text,price:tt?price:''})),today:nowToo?{text:ba.today,price:tt&&D.cents(tt.price)!=null?tt.price:''}:null}},notes:[
      steps>1?note(true,`Se cuentan ${list([...past6.map(e=>e.year===year?'hoy':String(e.year)),...(nowToo?['hoy']:[])])}. El título dice «Una barra, ${age===100?'cien':age} ${age===1?'año':'años'}».`):note(false,'Hacen falta dos momentos de tu casa: dos años con su frase, o un año y cómo es hoy. Hasta entonces la pieza no se enseña.'),
      ...(off6.length?[note(false,'Hay un año que no sale: falta el año o la frase, está repetido o todavía no ha llegado.')]:[]),
      ...(steps>1?[note(true,'Los años y las frases son los que has escrito tú. Nadie los comprueba.'),
        tt?note(true,`La tortilla de la barra acompaña a tu plato: ${tt.name}.${nowToo&&D.cents(tt.price)!=null?` El precio de hoy sale de tu carta: ${tt.price}.`:''}`):note(false,`${tor.length?'Has quitado la tortilla':'No hay tortilla en tu carta'}: la barra sale sin plato y sin precios.`),
        note(false,`La barra${tt?' y la tortilla de las fotos son':' de las fotos es'} de la plataforma. Tu web dice siempre que es una recreación y que no es tu local.`)]:[])]};
    return {cuchara,mundo,barra,fuego,conserva,retorno,horas,mantel,cuantos,settings:st,brand,schedule:sch,state,place,dishes,persiana,vaho,pizarra,cuenta,sobremesa,vela,invito,croqueta,mordisco,antojo,oye};
  }
  return {PIECES,PAINT,A,MEDIA,SOUND,TASTE,HOURS,FLOOR,settings,scheduleOf,placeOf,dishesOf,plan};
});
