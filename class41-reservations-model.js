/* CLASS 41 — RESERVAS CON ELECCIÓN DE MESA · MODELO PURO

   Un único plano por restaurante (zonas, mesas y su geometría) del que salen el plano 2D,
   la lista accesible y la vista 3D: los tres señalan siempre la misma mesa porque leen la
   misma lista. Este archivo no toca el DOM ni la red: normaliza `modules.reservations`,
   genera fechas y horas de servicio, decide el estado de cada mesa para una fecha, hora y
   número de comensales, y simula la disponibilidad de la demo de forma determinista.

   Estados de una mesa para (fecha, hora, comensales):
     free      libre y reservable;
     busy      ocupada (reserva o retención de otra persona);
     capacity  no cabe el grupo (o es demasiado grande para él);
     closed    no se reserva en línea (mesa o zona cerrada por el restaurante).
   Fases de la selección (motor): selected → holding → confirmed | expired; o
   selected → requested (la asignación la hace el personal).

   Preferencias del cliente (junto a la ventana, cerca de la barra, rincón tranquilo, al aire
   libre): salen del PLANO, midiendo la distancia de cada mesa a las ventanas, la barra, la
   cocina y la puerta dibujadas. Cada mesa puede añadir (`tags`) o quitar (`notTags`) a mano.
   Las zonas pueden ser rectangulares o redondas (`shape`), en el plano y en la vista 3D.
*/
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantReservationsModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const str=(v,d='')=>typeof v==='string'&&v.trim()?v.trim():d;
  const num=(v,d)=>{const n=typeof v==='string'&&v.trim()!==''?Number(v.replace(',','.')):v;return typeof n==='number'&&Number.isFinite(n)?n:d};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const int=(v,d,a,b)=>clamp(Math.round(num(v,d)),a,b);
  const slug=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const MAX_TABLES=40,MAX_ZONES=8;
  const KINDS=['sala','terraza','reservado','barra'];
  const SHAPES=['round','rect'];
  const MODES=['book','request'];
  const PREFS=['ventana','barra','tranquila','terraza'];
  const STATUSES=['free','busy','capacity','closed'];

  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Reservas',
    title:'Elige tu mesa',
    lead:'',
    labels:{
      date:'Fecha',time:'Hora',party:'Comensales',zones:'Zona',all:'Todas',
      plan:'Plano',view3d:'Vista 3D',list:'Mesas',photo:'Vista desde la mesa',
      book:'Reservar esta mesa',request:'Solicitar esta mesa',confirm:'Confirmar reserva',
      sendRequest:'Enviar solicitud',cancel:'Cancelar la reserva',release:'Soltar la mesa',retry:'Volver a retener',
      free:'Libre',busy:'Ocupada',capacity:'No cabe el grupo',closed:'No se reserva en línea',
      selected:'Mesa seleccionada',holding:'Retenida para ti',requested:'Solicitud enviada: el restaurante confirmará la mesa',
      confirmed:'Reserva confirmada',expired:'La retención ha caducado: vuelve a retener la mesa',
      taken:'Otra persona acaba de retener esta mesa. Elige otra o prueba en unos minutos.',
      gone:'La mesa ya no está disponible con esos datos: elige otra.',
      demo:'Disponibilidad SIMULADA (demo): no se reserva nada real.',
      server:'Disponibilidad del servidor de reservas.',
      requestHelp:'El personal asigna esta mesa: tu solicitud queda pendiente hasta que la confirmen.',
      name:'Nombre',email:'Email',phone:'Teléfono',notes:'Notas',none:'No hay mesas libres con esos datos.',
      prefs:'Prefiero',anyPref:'Me da igual',ventana:'Junto a la ventana',barra:'Cerca de la barra',tranquila:'Rincón tranquilo',terraza:'Al aire libre',
      noPref:'Ninguna mesa libre con esa preferencia a esta hora: prueba otra hora o zona.',
      weather:'Previsión',weatherFar:'Aún no hay previsión para ese día: llega {dias} días antes.',
      weatherRain:'Probable lluvia a esa hora: la terraza podría no abrir.',weatherSource:'Previsión de Open-Meteo',
      steps:'Cuándo|Tu mesa|Tus datos',coverDemo:'Imagen de demostración'
    },
    provider:{type:'demo',endpoint:'',restaurantId:'',exactTable:true,holdMinutes:5},
    service:{days:21,times:['13:30','14:00','14:30','15:00','20:30','21:00','21:30','22:00'],closed:[],duration:105},
    party:{min:1,max:8,start:2},
    plan:{width:100,height:64,zones:[],features:[]},
    tables:[],
    start:'',
    view3d:true,
    cover:null,coverDemo:false,
    /* el tiempo del día y la hora elegidos, en las coordenadas DEL RESTAURANTE. Fuente de serie:
       MET Norway (gratis también para uso comercial); Open-Meteo, a elegir en el Studio */
    weather:{enabled:false,lat:null,lon:null,place:'',endpoint:'',provider:'met-norway'},
    demo:{busy:[],free:[],rate:28,holdSeconds:0}
  });

  function zoneOf(z,i){
    const id=str(z?.id)||`zona-${i+1}`;
    return {id:slug(id)||`zona-${i+1}`,name:str(z?.name)||`Zona ${i+1}`,kind:KINDS.includes(z?.kind)?z.kind:'sala',
      x:num(z?.x,0),y:num(z?.y,0),w:Math.max(1,num(z?.w,10)),h:Math.max(1,num(z?.h,10)),bookable:z?.bookable!==false,
      shape:z?.shape==='round'?'round':'rect'};
  }
  const tagList=v=>[...new Set((Array.isArray(v)?v:typeof v==='string'?v.split(/[,\s]+/):[]).map(x=>slug(x)).filter(x=>PREFS.includes(x)))];
  function tableOf(t,i,zones,W,H){
    const zone=zones.find(z=>z.id===slug(t?.zone))||zones[0];
    let min=int(t?.seats?.min??t?.min,1,1,40),max=int(t?.seats?.max??t?.max??t?.seats,Math.max(2,min),1,40);
    if(max<min)[min,max]=[max,min];
    const w=clamp(num(t?.w,6),1,W),h=clamp(num(t?.h,t?.shape==='rect'?4:6),1,H);
    return {
      id:slug(str(t?.id))||`mesa-${i+1}`,name:str(t?.name)||`Mesa ${i+1}`,zone:zone?zone.id:'',
      seats:{min,max},shape:SHAPES.includes(t?.shape)?t.shape:'round',
      x:clamp(num(t?.x,0),0,W-w),y:clamp(num(t?.y,0),0,H-h),w,h,rot:num(t?.rot,0)%360,
      mode:MODES.includes(t?.mode)?t.mode:'book',bookable:t?.bookable!==false,
      provider:{tableId:str(String(t?.provider?.tableId??'')),sectionId:str(String(t?.provider?.sectionId??''))},
      photo:media(t?.photo),photoDemo:!!media(t?.photo)&&t?.photoDemo===true,photoCaption:str(t?.photoCaption),note:str(t?.note),
      tags:tagList(t?.tags),notTags:tagList(t?.notTags)
    };
  }

  function weatherOf(w){
    const o=w&&typeof w==='object'?w:{};
    const lat=num(o.lat,NaN),lon=num(o.lon,NaN),ok=Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
    const ep=str(o.endpoint);
    return {enabled:o.enabled===true&&ok,lat:ok?+lat.toFixed(4):null,lon:ok?+lon.toFixed(4):null,place:str(o.place),
      endpoint:/^https:\/\/[^\s]+$/.test(ep)?ep.replace(/\/+$/,''):'',
      provider:o.provider==='open-meteo'?'open-meteo':'met-norway'};
  }
  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{},D=DEFAULTS;
    const LB=r.labels||{},P=r.provider||{},S=r.service||{},PA=r.party||{},PL=r.plan||{},DM=r.demo||{};
    const W=clamp(num(PL.width,D.plan.width),20,400),H=clamp(num(PL.height,D.plan.height),20,400);
    const zones=[];(Array.isArray(PL.zones)?PL.zones:[]).slice(0,MAX_ZONES).forEach((z,i)=>{const n=zoneOf(z,i);let id=n.id,k=2;while(zones.some(x=>x.id===id))id=`${n.id}-${k++}`;zones.push({...n,id})});
    const tables=[];(Array.isArray(r.tables)?r.tables:[]).slice(0,MAX_TABLES).forEach((t,i)=>{const n=tableOf(t,i,zones,W,H);let id=n.id,k=2;while(tables.some(x=>x.id===id))id=`${n.id}-${k++}`;tables.push({...n,id})});
    const times=(Array.isArray(S.times)?S.times:typeof S.times==='string'?S.times.split(/[,\s]+/):D.service.times)
      .map(t=>String(t).trim()).filter(t=>/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)).map(t=>t.padStart(5,'0'));
    const pmin=int(PA.min,D.party.min,1,40),pmax=Math.max(pmin,int(PA.max,D.party.max,1,40));
    const type=P.type==='server'?'server':'demo';
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,str(LB[k])||D.labels[k]])),
      provider:{type,endpoint:str(P.endpoint).replace(/\/+$/,''),restaurantId:str(String(P.restaurantId??'')),
        exactTable:P.exactTable!==false,holdMinutes:clamp(num(P.holdMinutes,D.provider.holdMinutes),1,30)},
      service:{days:int(S.days,D.service.days,1,120),times:[...new Set(times.length?times:D.service.times)].sort(),
        closed:[...new Set((Array.isArray(S.closed)?S.closed:[]).map(Number).filter(d=>d>=0&&d<=6))],duration:int(S.duration,D.service.duration,30,300)},
      party:{min:pmin,max:pmax,start:int(PA.start,D.party.start,pmin,pmax)},
      plan:{width:W,height:H,zones,features:(Array.isArray(PL.features)?PL.features:[]).slice(0,30).map(f=>({type:['bar','window','door','kitchen','label','plant'].includes(f?.type)?f.type:'label',
        x:num(f?.x,0),y:num(f?.y,0),w:Math.max(0,num(f?.w,0)),h:Math.max(0,num(f?.h,0)),label:str(f?.label)}))},
      tables,
      start:tables.some(t=>t.id===slug(r.start))?slug(r.start):'',
      view3d:r.view3d!==false,
      cover:media(r.cover),coverDemo:!!media(r.cover)&&r.coverDemo===true,
      weather:weatherOf(r.weather),
      demo:{busy:(Array.isArray(DM.busy)?DM.busy:[]).map(slug),free:(Array.isArray(DM.free)?DM.free:[]).map(slug),
        rate:clamp(num(DM.rate,D.demo.rate),0,100),holdSeconds:clamp(num(DM.holdSeconds,0),0,3600)}
    };
  }
  const ready=s=>!!(s&&s.enabled&&s.tables.length&&s.service.times.length&&(s.provider.type==='demo'||s.provider.endpoint));
  /* el proveedor puede confirmar la mesa EXACTA: sólo entonces «Reservar esta mesa» */
  const canBook=(s,t)=>!!t&&t.mode==='book'&&(s.provider.type==='demo'||s.provider.exactTable);

  /* ---------------------------------------------------------------- fechas y horas */
  const pad=n=>String(n).padStart(2,'0');
  const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const parse=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||''));return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  /* los días de servicio desde hoy (sin los cerrados) */
  function dates(s,now=new Date()){
    const out=[],d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    for(let i=0;i<s.service.days;i++){const x=new Date(d);x.setDate(d.getDate()+i);if(!s.service.closed.includes(x.getDay()))out.push(iso(x))}
    return out;
  }
  /* las horas de un día: hoy, sólo las que aún no han pasado (con 30 min de margen) */
  function times(s,date,now=new Date()){
    if(date!==iso(now))return s.service.times.slice();
    const mins=now.getHours()*60+now.getMinutes()+30;
    return s.service.times.filter(t=>{const [h,m]=t.split(':').map(Number);return h*60+m>=mins});
  }
  const DAYS=['dom','lun','mar','mié','jue','vie','sáb'],MONTHS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  function dateLabel(v){const d=parse(v);return d?`${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`:''}
  const at=(date,time)=>{const d=parse(date);if(!d)return NaN;const [h,m]=String(time).split(':').map(Number);d.setHours(h,m,0,0);return d.getTime()};
  /* dos reservas de la misma mesa se pisan si sus franjas se solapan */
  const overlaps=(a,b,durMin)=>Math.abs(at(a.date,a.time)-at(b.date,b.time))<durMin*60000;

  /* ---------------------------------------------------------------- estado de una mesa */
  function fits(t,party){
    if(party>t.seats.max)return 'small';
    if(party<t.seats.min)return 'big';
    return 'ok';
  }
  function zoneOpen(s,t){const z=s.plan.zones.find(z=>z.id===t.zone);return !z||z.bookable}
  /* busy: Set de ids de mesa ocupadas para esa franja (de la demo o del servidor) */
  function statusOf(s,t,party,busy){
    if(!t.bookable||!zoneOpen(s,t))return 'closed';
    if(fits(t,party)!=='ok')return 'capacity';
    if(busy&&busy.has(t.id))return 'busy';
    return 'free';
  }
  function statuses(s,party,busy){return Object.fromEntries(s.tables.map(t=>[t.id,statusOf(s,t,party,busy)]))}
  /* el motivo, con palabras, de que una mesa no se pueda elegir */
  function reason(s,t,party,status){
    const L=s.labels;
    if(status==='capacity')return fits(t,party)==='small'?`${L.capacity}: hasta ${t.seats.max}`:`${L.capacity}: desde ${t.seats.min}`;
    return L[status]||'';
  }
  const seatsText=t=>t.seats.min===t.seats.max?`${t.seats.max} personas`:`${t.seats.min}–${t.seats.max} personas`;
  function describe(s,t,party,status){
    const z=s.plan.zones.find(z=>z.id===t.zone);
    return [t.name,z?.name,seatsText(t),status==='free'?s.labels.free:reason(s,t,party,status)].filter(Boolean).join(' · ');
  }
  /* al cambiar fecha, hora o comensales: ¿sigue valiendo la mesa elegida? */
  function revalidate(s,selected,party,busy){
    const t=s.tables.find(x=>x.id===selected);
    if(!t)return {keep:false,why:''};
    const st=statusOf(s,t,party,busy);
    return {keep:st==='free',why:st==='free'?'':s.labels.gone,status:st};
  }
  /* ---------------------------------------------------------------- preferencias */
  /* distancia (en unidades del plano) entre la caja de la mesa y la de un elemento */
  function gap(t,f){
    const dx=Math.max(f.x-(t.x+t.w),t.x-(f.x+(f.w||0)),0),dy=Math.max(f.y-(t.y+t.h),t.y-(f.y+(f.h||0)),0);
    return Math.hypot(dx,dy);
  }
  /* las preferencias que cumple una mesa: ventana a menos del 8 % del plano; barra en su zona o a
     menos del 12 %; tranquila si no tiene cerca (14 %) barra ni cocina, ni la puerta (8 %), y no es
     terraza ni barra; terraza si su zona lo es. Lo que la mesa diga a mano manda. */
  function prefsOf(s,t){
    if(!t)return [];
    const z=s.plan.zones.find(x=>x.id===t.zone),F=s.plan.features,R=Math.max(s.plan.width,s.plan.height);
    const near=(types,k)=>F.some(f=>types.includes(f.type)&&gap(t,f)<=R*k);
    const out=new Set();
    if(near(['window'],.08))out.add('ventana');
    if(z?.kind==='barra'||near(['bar'],.12))out.add('barra');
    if(z?.kind==='terraza')out.add('terraza');
    if(z?.kind!=='terraza'&&z?.kind!=='barra'&&!near(['bar','kitchen'],.14)&&!near(['door'],.08))out.add('tranquila');
    (t.tags||[]).forEach(x=>out.add(x));(t.notTags||[]).forEach(x=>out.delete(x));
    return PREFS.filter(p=>out.has(p));
  }
  /* las preferencias que tiene al menos una mesa (sólo esas se ofrecen) */
  const prefsOffered=s=>PREFS.filter(p=>s.tables.some(t=>prefsOf(s,t).includes(p)));
  const matches=(s,t,pref)=>!pref||pref==='any'||prefsOf(s,t).includes(pref);

  /* filtro por zona: 'all' o id de zona */
  const visible=(s,zone)=>s.tables.filter(t=>zone==='all'||!zone||t.zone===zone);

  /* ---------------------------------------------------------------- demo determinista */
  function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function demoBusy(s,date,time,id){
    if(s.demo.free.includes(id))return false;
    if(s.demo.busy.includes(id))return true;
    return hash(`${date}|${time}|${id}`)%100<s.demo.rate;
  }
  const holdMs=s=>s.demo.holdSeconds?s.demo.holdSeconds*1000:s.provider.holdMinutes*60000;
  const countdown=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(t/60)}:${pad(t%60)}`};

  /* ---------------------------------------------------------------- vecinos para el teclado del plano */
  /* la mesa más cercana en la dirección de la flecha (en el plano), o null */
  function neighbour(list,from,key){
    const a=list.find(t=>t.id===from);if(!a)return list[0]?.id||null;
    const ax=a.x+a.w/2,ay=a.y+a.h/2,dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[key];
    if(!dir)return null;
    let best=null,score=Infinity;
    for(const t of list){if(t.id===from)continue;
      const dx=t.x+t.w/2-ax,dy=t.y+t.h/2-ay,along=dx*dir[0]+dy*dir[1];if(along<=.5)continue;
      const across=Math.abs(dx*dir[1]-dy*dir[0]),sc=along+across*2.2;if(sc<score){score=sc;best=t.id}}
    return best;
  }


  /* ---------------------------------------------------------------- sillas y rótulo corto */
  /* posiciones de las sillas en % de la caja de la mesa (iguales en plano y 3D):
     redonda → en círculo; rectangular → en los lados largos; en la barra → todas de un lado */
  function chairs(t,kind=''){
    const n=Math.min(t.seats.max,12),out=[];
    if(t.shape==='round'){for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2;out.push({x:+(50+Math.cos(a)*62).toFixed(2),y:+(50+Math.sin(a)*62).toFixed(2)})}return out}
    const wide=t.w>=t.h,one=kind==='barra',A=one?n:Math.ceil(n/2),B=n-A;
    const side=(c,k,pos)=>{for(let i=0;i<c;i++){const f=+(((i+.5)/c)*84+8).toFixed(2);out.push(wide?{x:f,y:pos}:{x:pos,y:f})}};
    side(A,0,one?118:-16);if(B)side(B,1,116);
    return out;
  }
  /* rótulo corto para el tablero: «Mesa 12» → 12; «Terraza 3» → T3; «Reservado» → R */
  function short(t){
    const name=String(t?.name||''),d=name.match(/\d+/)?.[0]||'';
    if(/^mesa\b/i.test(name))return d||'M';
    const first=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]/i)?.[0]?.toUpperCase()||'';
    return `${first}${d}`||'·';
  }

  return Object.freeze({DEFAULTS,MAX_TABLES,MAX_ZONES,KINDS,SHAPES,MODES,STATUSES,PREFS,clamp,slug,media,normalize,ready,canBook,prefsOf,prefsOffered,matches,
    iso,parse,dates,times,dateLabel,at,overlaps,fits,statusOf,statuses,reason,describe,seatsText,revalidate,visible,
    hash,demoBusy,holdMs,countdown,neighbour,chairs,short});
});
