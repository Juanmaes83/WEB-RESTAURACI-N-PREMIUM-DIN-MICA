/* CLASS 41 — RESERVAS · EL TIEMPO PREVISTO PARA ESE DÍA Y ESA HORA

   Cuando el cliente elige fecha y hora, el diálogo de reservas le dice qué tiempo se
   prevé en el restaurante a esa hora: icono, temperatura, cielo y probabilidad de
   lluvia. Útil sobre todo para decidir terraza o sala.

   · Fuente: Open-Meteo (https://open-meteo.com), sin clave, datos CC BY 4.0. La atribución
     aparece junto al dato. Es una PREVISIÓN y se dice así. Open-Meteo da previsión hasta
     16 días; más allá no se inventa nada: se dice que aún no hay previsión.
   · Privacidad: la petición sólo lleva las coordenadas DEL RESTAURANTE y la fecha. Nada
     del cliente. Se hace al abrir el diálogo, nunca al cargar la página.
   · Una petición por restaurante y día (se guarda en memoria). Si falla o tarda más de
     6 s, el dato no aparece y la reserva sigue igual.

   API: RestaurantReservationsWeather.forecast({lat,lon,date:'AAAA-MM-DD',time:'HH:MM',endpoint})
        → Promise<{kind:'forecast',temp,code,text,icon,rain,wind,hour}|{kind:'far'}|null>
        describe(code) → {text,icon}
*/
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantReservationsWeather=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const ENDPOINT='https://api.open-meteo.com/v1/forecast';
  const HORIZON_DAYS=16;
  /* Códigos WMO que usa Open-Meteo → texto en castellano e icono */
  const CODES=[
    [[0],'Despejado','sun'],[[1],'Casi despejado','sun-cloud'],[[2],'Parcialmente nuboso','sun-cloud'],[[3],'Nublado','cloud'],
    [[45,48],'Niebla','fog'],[[51,53,55],'Llovizna','drizzle'],[[56,57],'Llovizna helada','drizzle'],
    [[61],'Lluvia débil','rain'],[[63],'Lluvia','rain'],[[65],'Lluvia fuerte','rain'],[[66,67],'Lluvia helada','rain'],
    [[71,73,75,77],'Nieve','snow'],[[80],'Chubascos débiles','rain'],[[81],'Chubascos','rain'],[[82],'Chubascos fuertes','rain'],
    [[85,86],'Chubascos de nieve','snow'],[[95],'Tormenta','storm'],[[96,99],'Tormenta con granizo','storm']
  ];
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
  async function forecast({lat,lon,date,time='20:00',endpoint,fetchImpl,now}={}){
    if(!Number.isFinite(+lat)||!Number.isFinite(+lon)||lat===null||lon===null||!date)return null;
    const ahead=daysAhead(date,now||new Date());
    if(!(ahead>=0))return null;
    if(ahead>=HORIZON_DAYS)return {kind:'far',days:ahead};
    try{
      const h=await day({lat,lon,date,endpoint,fetchImpl});
      const hh=pad(Math.min(23,parseInt(String(time).split(':')[0],10)||0));
      let i=h.time.indexOf(`${date}T${hh}:00`);if(i<0)i=0;
      const pick=k=>Array.isArray(h[k])?h[k][i]:null;
      const code=pick('weather_code'),d=describe(code);
      const temp=pick('temperature_2m'),rain=pick('precipitation_probability'),wind=pick('wind_speed_10m');
      if(!Number.isFinite(+temp))return null;
      return {kind:'forecast',hour:`${hh}:00`,temp:Math.round(+temp),code:+code,text:d.text,icon:d.icon,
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
  return {forecast,describe,icon,daysAhead,ENDPOINT,HORIZON_DAYS,_cache:cache};
});
