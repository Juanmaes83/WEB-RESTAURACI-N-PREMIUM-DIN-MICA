/* CLASS 41 — RESERVAS · EL TIEMPO PREVISTO PARA ESE DÍA Y ESA HORA

   Cuando el cliente elige fecha y hora, el diálogo de reservas le dice qué tiempo se
   prevé en el restaurante a esa hora: icono, temperatura, cielo y probabilidad de
   lluvia. Útil sobre todo para decidir terraza o sala.

   · Fuentes (la elige el restaurante en el Studio; la atribución aparece junto al dato):
       - MET Norway (api.met.no, Instituto Meteorológico de Noruega), la de serie: gratis y sin
         clave TAMBIÉN para uso comercial, datos CC BY 4.0 / NLOD. Previsión mundial a ~9 días.
         Se identifica con la cabecera Origin que pone el navegador (petición simple, sin
         cabeceras propias, como piden sus condiciones para webs de poco tráfico).
       - Open-Meteo (open-meteo.com): su API gratuita es sólo para uso NO comercial. Su código
         es abierto (AGPL): un servidor Open-Meteo propio se pone en «Servidor de la previsión».
     Es una PREVISIÓN y se dice así. Más allá de lo que da la fuente no se inventa nada: se
     dice que aún no hay previsión.
   · Privacidad: la petición sólo lleva las coordenadas DEL RESTAURANTE y la fecha. Nada
     del cliente. Se hace al abrir el diálogo, nunca al cargar la página.
   · Una petición por restaurante y día (se guarda en memoria). Si falla o tarda más de
     6 s, el dato no aparece y la reserva sigue igual.

   API: RestaurantReservationsWeather.forecast({lat,lon,date:'AAAA-MM-DD',time:'HH:MM',endpoint,provider})
        → Promise<{kind:'forecast',temp,code,text,icon,rain,mm,wind,hour,provider}|{kind:'far'}|null>
        provider: 'open-meteo' (si no se indica, por compatibilidad) | 'met-norway'
        describe(code) → {text,icon} · source(provider) → {name,text,href,horizon}
*/
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantReservationsWeather=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const ENDPOINT='https://api.open-meteo.com/v1/forecast';
  const HORIZON_DAYS=16;
  const PROVIDERS=Object.freeze({
    'open-meteo':{name:'Open-Meteo',endpoint:ENDPOINT,horizon:HORIZON_DAYS,text:'Previsión de Open-Meteo',href:'https://open-meteo.com/'},
    'met-norway':{name:'MET Norway',endpoint:'https://api.met.no/weatherapi/locationforecast/2.0/compact',horizon:9,
      text:'Datos de MET Norway (CC BY 4.0)',href:'https://api.met.no/'}
  });
  const source=p=>PROVIDERS[p]||PROVIDERS['open-meteo'];
  /* Códigos WMO que usa Open-Meteo → texto en castellano e icono */
  const CODES=[
    [[0],'Despejado','sun'],[[1],'Casi despejado','sun-cloud'],[[2],'Parcialmente nuboso','sun-cloud'],[[3],'Nublado','cloud'],
    [[45,48],'Niebla','fog'],[[51,53,55],'Llovizna','drizzle'],[[56,57],'Llovizna helada','drizzle'],
    [[61],'Lluvia débil','rain'],[[63],'Lluvia','rain'],[[65],'Lluvia fuerte','rain'],[[66,67],'Lluvia helada','rain'],
    [[71,73,75,77],'Nieve','snow'],[[80],'Chubascos débiles','rain'],[[81],'Chubascos','rain'],[[82],'Chubascos fuertes','rain'],
    [[85,86],'Chubascos de nieve','snow'],[[95],'Tormenta','storm'],[[96,99],'Tormenta con granizo','storm']
  ];
  /* Símbolos de MET Norway (sin sufijo _day/_night) → texto, icono y el código WMO equivalente,
     para que el aviso de lluvia en terraza funcione igual con las dos fuentes */
  const MET=[
    ['clearsky','Despejado','sun',0],['fair','Casi despejado','sun-cloud',1],['partlycloudy','Parcialmente nuboso','sun-cloud',2],
    ['cloudy','Nublado','cloud',3],['fog','Niebla','fog',45],
    ['lightrainshowers','Chubascos débiles','rain',80],['heavyrainshowers','Chubascos fuertes','rain',82],['rainshowers','Chubascos','rain',81],
    ['lightrain','Lluvia débil','rain',61],['heavyrain','Lluvia fuerte','rain',65],['rain','Lluvia','rain',63],
    ['sleet','Aguanieve','snow',68],['snowshowers','Chubascos de nieve','snow',85],['snow','Nieve','snow',73]
  ];
  function describeMet(symbol){
    const s=String(symbol||'').replace(/_(day|night|polartwilight)$/,'');
    if(/thunder/.test(s))return {text:'Tormenta',icon:'storm',code:95};
    const hit=MET.find(([k])=>s===k)||MET.find(([k])=>s.endsWith(k));
    return hit?{text:hit[1],icon:hit[2],code:hit[3]}:{text:'Previsión',icon:'cloud',code:null};
  }
  function describe(code){
    const c=Number(code);
    const hit=CODES.find(([list])=>list.includes(c));
    return hit?{text:hit[1],icon:hit[2]}:{text:'Previsión',icon:'cloud'};
  }
  const pad=n=>String(n).padStart(2,'0');
  function daysAhead(date,now=new Date()){
    const [y,m,d]=String(date).split('-').map(Number);if(!y||!m||!d)return NaN;
    const a=Date.UTC(y,m-1,d),b=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    return Math.round((a-b)/864e5);
  }
  const cache=new Map();
  async function day({lat,lon,date,endpoint=ENDPOINT,fetchImpl}){
    const key=`${endpoint}|${(+lat).toFixed(3)},${(+lon).toFixed(3)},${date}`;   // con la dirección: cambiarla en el Studio vuelve a pedir
    if(cache.has(key))return cache.get(key);
    /* una dirección propia puede traer ya sus parámetros (?x=…): se añade con «&» */
    const url=`${endpoint}${endpoint.includes('?')?'&':'?'}latitude=${(+lat).toFixed(4)}&longitude=${(+lon).toFixed(4)}`+
      `&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&timezone=auto&start_date=${date}&end_date=${date}`;
    const p=(async()=>{
      const ctl=typeof AbortController!=='undefined'?new AbortController():null;
      const t=ctl?setTimeout(()=>ctl.abort(),6000):0;
      try{
        const r=await (fetchImpl||fetch)(url,{signal:ctl?.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!r.ok)throw new Error(`open-meteo ${r.status}`);
        const j=await r.json();
        if(!j?.hourly?.time?.length)throw new Error('open-meteo sin datos');
        return j.hourly;
      }finally{clearTimeout(t)}
    })();
    cache.set(key,p);
    p.catch(()=>cache.delete(key));
    return p;
  }
  async function get(url,fetchImpl,what){
    const ctl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctl?setTimeout(()=>ctl.abort(),6000):0;
    try{
      /* petición simple: sin cabeceras propias ni credenciales (MET Norway no admite preflight) */
      const r=await (fetchImpl||fetch)(url,{signal:ctl?.signal,credentials:'omit'});
      if(!r.ok)throw new Error(`${what} ${r.status}`);
      return await r.json();
    }finally{clearTimeout(t)}
  }
  /* MET Norway: una petición trae todos los días; se guarda por restaurante */
  function metSeries({lat,lon,endpoint,fetchImpl}){
    const key=`met|${endpoint}|${(+lat).toFixed(4)},${(+lon).toFixed(4)}`;
    if(cache.has(key))return cache.get(key);
    const url=`${endpoint}${endpoint.includes('?')?'&':'?'}lat=${(+lat).toFixed(4)}&lon=${(+lon).toFixed(4)}`;
    const p=get(url,fetchImpl,'met-norway').then(j=>{
      const ts=j?.properties?.timeseries;if(!Array.isArray(ts)||!ts.length)throw new Error('met-norway sin datos');
      return ts;
    });
    cache.set(key,p);p.catch(()=>cache.delete(key));
    return p;
  }
  /* la hora pedida es la del reloj de quien reserva (la misma que la del restaurante en casi
     todas las reservas); MET da horas UTC: se busca la entrada más cercana, a 3 h como mucho */
  async function forecastMet({lat,lon,date,time,endpoint,fetchImpl}){
    const ts=await metSeries({lat,lon,endpoint,fetchImpl});
    const hh=pad(Math.min(23,parseInt(String(time).split(':')[0],10)||0));
    const [y,m,d]=String(date).split('-').map(Number);
    const target=new Date(y,m-1,d,+hh,0,0).getTime();
    let best=null,gap=Infinity;
    for(const e of ts){const g=Math.abs(Date.parse(e.time)-target);if(g<gap){gap=g;best=e}}
    if(!best||gap>3*36e5)return {kind:'far',days:daysAhead(date)};
    const x=best.data||{},det=x.instant?.details||{},next=x.next_1_hours||x.next_6_hours||x.next_12_hours||{};
    const temp=det.air_temperature;if(!Number.isFinite(+temp)||temp===null)return null;
    const ds=describeMet(next.summary?.symbol_code);
    const mm=(x.next_1_hours||x.next_6_hours)?.details?.precipitation_amount;
    const wind=det.wind_speed;
    return {kind:'forecast',provider:'met-norway',hour:`${hh}:00`,temp:Math.round(+temp),code:ds.code,text:ds.text,icon:ds.icon,
      rain:null,mm:Number.isFinite(+mm)&&mm!==null?Math.round(+mm*10)/10:null,
      wind:Number.isFinite(+wind)&&wind!==null?Math.round(+wind*3.6):null};
  }
  async function forecast({lat,lon,date,time='20:00',endpoint,fetchImpl,now,provider='open-meteo'}={}){
    if(!Number.isFinite(+lat)||!Number.isFinite(+lon)||lat===null||lon===null||!date)return null;
    const ahead=daysAhead(date,now||new Date());
    if(!(ahead>=0))return null;
    const src=source(provider);
    if(ahead>=src.horizon)return {kind:'far',days:ahead};
    if(provider==='met-norway'){
      try{return await forecastMet({lat,lon,date,time,endpoint:endpoint||src.endpoint,fetchImpl})}catch(e){return null}
    }
    try{
      const h=await day({lat,lon,date,endpoint,fetchImpl});
      const hh=pad(Math.min(23,parseInt(String(time).split(':')[0],10)||0));
      let i=h.time.indexOf(`${date}T${hh}:00`);if(i<0)i=0;
      const pick=k=>Array.isArray(h[k])?h[k][i]:null;
      const code=pick('weather_code'),d=describe(code);
      const temp=pick('temperature_2m'),rain=pick('precipitation_probability'),wind=pick('wind_speed_10m');
      if(!Number.isFinite(+temp))return null;
      return {kind:'forecast',provider:'open-meteo',hour:`${hh}:00`,temp:Math.round(+temp),code:+code,text:d.text,icon:d.icon,
        rain:Number.isFinite(+rain)&&rain!==null?Math.round(+rain):null,wind:Number.isFinite(+wind)&&wind!==null?Math.round(+wind):null};
    }catch(e){return null}
  }
  /* Iconos de línea, 24×24, color del texto */
  const ICONS={
    sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    'sun-cloud':'<circle cx="9" cy="9" r="3.2"/><path d="M9 2.8v1.6M2.8 9h1.6M4.6 4.6l1.1 1.1M13.4 4.6l-1.1 1.1"/><path d="M8.5 19.5h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.4A2.8 2.8 0 0 0 8.5 19.5z"/>',
    cloud:'<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.6A3.2 3.2 0 0 0 7 18.5z"/>',
    fog:'<path d="M7 13.5h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.6A3.2 3.2 0 0 0 7 13.5zM4 17h16M6 20.5h12"/>',
    drizzle:'<path d="M7 14.5h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.6A3.2 3.2 0 0 0 7 14.5zM9 18v1M13 18v1M17 18v1"/>',
    rain:'<path d="M7 14h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.6A3.2 3.2 0 0 0 7 14zM8.5 17l-1 3M12.5 17l-1 3M16.5 17l-1 3"/>',
    snow:'<path d="M7 14h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.6A3.2 3.2 0 0 0 7 14zM8 18.5h.01M12 20h.01M16 18.5h.01M10 21.5h.01M14 17.5h.01"/>',
    storm:'<path d="M7 14h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.6A3.2 3.2 0 0 0 7 14zM12.5 15l-2.5 4h3l-2 3.5"/>'
  };
  const icon=name=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]||ICONS.cloud}</svg>`;
  return {forecast,describe,describeMet,source,icon,daysAhead,ENDPOINT,HORIZON_DAYS,PROVIDERS,_cache:cache};
});
