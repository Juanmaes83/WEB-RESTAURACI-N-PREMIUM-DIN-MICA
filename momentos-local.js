/* Momentos en Studio (27/12/2026) · del proyecto de un restaurante a lo que necesita cada pieza. Puro: sin DOM y sin red.
   plan(proyecto) → {persiana, vaho, pizarra, cuenta, schedule, place}; cada pieza dice si está puesta (on), si puede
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
  const HM=/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/,DAY=/^\d{4}-\d{2}-\d{2}$/,PIECES=['persiana','vaho','pizarra','cuenta'];
  const PAINT={crema:'#f0e6cf',blanco:'#f4f5f2',amarillo:'#f2c14b',rojo:'#c8372b',verde:'#4f9a72'};
  const num=(v,a,b)=>v!==''&&v!=null&&Number.isFinite(+v)&&+v>=a&&+v<=b?+(+v).toFixed(4):null;

  function week(raw){
    const o={};for(let d=0;d<7;d++){const l=(Array.isArray(obj(raw)[d])?raw[d]:[]).filter(r=>HM.test(r?.[0])&&HM.test(r?.[1])&&r[0]!==r[1]).slice(0,3).map(r=>[r[0],r[1]]);if(l.length)o[d]=l}return o;
  }
  /* lo guardado en modules.momentos, saneado */
  function settings(raw){
    const r=obj(raw),p=obj(r.persiana),v=obj(r.vaho),z=obj(r.pizarra),c=obj(r.cuenta),s=obj(r.schedule),l=obj(r.place),lat=num(l.lat,-90,90),lon=num(l.lon,-180,180);
    return {
      persiana:{enabled:p.enabled===true,tagline:txt(p.tagline).slice(0,28),paint:Object.hasOwn(PAINT,p.paint)?p.paint:'crema',photo:['ambiente','portada','sala'].includes(p.photo)?p.photo:'',keepHero:p.keepHero===true},
      vaho:{enabled:v.enabled===true,written:txt(v.written).slice(0,18),frio:txt(v.frio),templado:txt(v.templado),calor:txt(v.calor)},
      pizarra:{enabled:z.enabled===true,menu:D.normMenu(z.menu)},
      cuenta:{enabled:c.enabled===true,perHead:Math.min(150,Math.max(10,Math.round(+c.perHead)||35)),hidden:Array.isArray(c.hidden)?c.hidden.map(txt).filter(Boolean):[]},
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
        words:plain([d.name,d.short,d.ingredients,d.category].join(' '))}});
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
    return {settings:st,brand,schedule:sch,state,place,dishes,persiana,vaho,pizarra,cuenta};
  }
  return {PIECES,PAINT,A,settings,scheduleOf,placeOf,dishesOf,plan};
});
