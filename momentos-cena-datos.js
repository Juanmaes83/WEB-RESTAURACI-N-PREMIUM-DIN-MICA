/* Momentos · lote 2 «Antes y después de la cena» (27/12/2026) · cálculos puros de La Sobremesa al Revés, La Vela y Te Invito.
   Sin DOM y sin red. Las fechas se cuentan en la hora del RESTAURANTE. Si algo no cuadra, se dice; nada se inventa.
   · rewind(p): qué hora es y qué fotos se ven cuando la noche va hacia atrás.
   · candle(reserva, ahora): cuánta vela queda y cómo se cuenta (noches que faltan, hoy, ya pasó).
   · days(horario): próximos días y horas en que el local abre, para elegir cita.
   · pack / unpack: la invitación viaja entera en el enlace, detrás de la almohadilla (#): no llega a ningún servidor.
     Solo lleva claves cortas; el plato, el precio y la frase salen de la carta y la lista de quien la abre, no del enlace.
   Ver docs/MOMENTOS-LOTE-2.md */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosCenaDatos=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
  const DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MONTHS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const isDate=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return false;const d=new Date(Date.UTC(+m[1],m[2]-1,+m[3]));return d.toISOString().slice(0,10)===s};
  const mins=s=>{const m=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s||'');return m?+m[1]*60+ +m[2]:null};
  const hhmm=m=>{const v=((Math.round(m)%1440)+1440)%1440;return `${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`};
  const dayNo=s=>Math.round(Date.parse(s+'T00:00:00Z')/864e5);
  const plus=(s,n)=>new Date((dayNo(s)+n)*864e5).toISOString().slice(0,10);
  function wall(now,tz){
    let p;const f=z=>new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
    try{p=f(tz||'Europe/Madrid')}catch{p=f('Europe/Madrid')}
    const g=k=>p.find(x=>x.type===k).value;return {date:`${g('year')}-${g('month')}-${g('day')}`,min:+g('hour')*60+ +g('minute')};
  }
  const stamp=w=>dayNo(w.date)*1440+w.min;
  const longDate=s=>{const d=new Date(s+'T00:00:00Z');return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`};
  const name=(v,n=18)=>txt(v).replace(/[^\p{L}\p{M}'’ .-]/gu,'').replace(/\s+/g,' ').trim().slice(0,n).trim();

  /* ───────── La Sobremesa al Revés ───────── */
  /* cada foto descansa un rato y entre dos hay un cambio; el último tramo es entero para la mesa puesta */
  function rewind(p,times,hold=.42,tail=.16){
    const n=times.length,q=clamp(clamp(p)/(1-tail)),s=q*(n-1),i=Math.min(n-2,Math.floor(s)),f=s-i,m=clamp((f-hold/2)/(1-hold)),k=m*m*(3-2*m);
    const a=mins(times[i]),b=mins(times[i+1]),A=a<720?a+1440:a,B=b<720?b+1440:b;
    return {from:i,to:i+1,mix:k,at:Math.round(s),clock:hhmm(A+(B-A)*k),done:q>=1};
  }

  /* ───────── La Vela de tu Reserva ───────── */
  function candle(r,now=new Date(),tz){
    const t=mins(r?.time);if(!r||!isDate(r.date)||t===null)return {known:false};
    const w=wall(now,tz),at=dayNo(r.date)*1440+t,n=stamp(w),left=at-n,nights=dayNo(r.date)-dayNo(w.date);
    /* sin fecha de reserva no se sabe cuánto ha ardido: se cuenta como si durase dos semanas */
    const c=r.created&&!Number.isNaN(Date.parse(r.created))?stamp(wall(new Date(r.created),tz)):at-14*1440,total=Math.max(1,at-c),ratio=clamp(left/total);
    const phase=left<=-180?'pasada':left<=0?'ahora':nights===0?'hoy':nights===1?'mañana':'espera';
    const text=phase==='espera'?`Quedan ${nights} noches`:phase==='mañana'?'Es mañana':phase==='hoy'?`Es hoy, a\u00a0${/^1:/.test(hhmm(t))?'la':'las'}\u00a0${hhmm(t)}`:phase==='ahora'?'Tu mesa está lista':'La vela se ha consumido';
    return {known:true,ratio,nights:Math.max(0,nights),total:Math.max(1,Math.round(total/1440)),phase,text,when:`${longDate(r.date)}, ${hhmm(t)}`,past:phase==='pasada'};
  }

  /* ───────── Te Invito ───────── */
  /* horas cada 30 min, desde que abre hasta 90 min antes de cerrar; las de hoy, con una hora de margen */
  function days(schedule,now=new Date(),n=6,horizon=21){
    const S=schedule||{},w=wall(now,S.tz),shut=new Set(S.closedDates||[]),out=[];
    for(let i=0;i<=horizon&&out.length<n;i++){
      const date=plus(w.date,i);if(shut.has(date))continue;
      const times=[];for(const [a,b] of S.special?.[date]||S.week?.[new Date(date+'T00:00:00Z').getUTCDay()]||[]){let x=mins(a),y=b==='24:00'?1440:mins(b);if(x===null||y===null)continue;if(y<=x)y+=1440;for(let t=x;t<=y-90&&t<1440;t+=30)if(i||t>=w.min+60)times.push(hhmm(t))}
      if(times.length)out.push({date,label:i===0?'Hoy':i===1?'Mañana':longDate(date),times});
    }
    return out;
  }
  const b64=s=>{const b=new TextEncoder().encode(s);let r='';for(const x of b)r+=String.fromCharCode(x);return btoa(r).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const unb64=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
  const pack=i=>b64(JSON.stringify([1,name(i.from),txt(i.dish),i.date,i.time,txt(i.phrase)]));
  /* dishes: [{id,name,price…}] de la carta · phrases: {clave:texto} */
  function unpack(code,{dishes=[],phrases={},now=new Date(),tz}={}){
    const bad=reason=>({ok:false,reason});let a;
    if(!code||code.length>400)return bad('rota');
    try{a=JSON.parse(unb64(code))}catch{return bad('rota')}
    if(!Array.isArray(a)||a[0]!==1)return bad('rota');
    const [,from,dish,date,time,phrase]=a,d=dishes.find(x=>x.id===dish),t=mins(time),who=name(typeof from==='string'?from:'');
    if(!who||typeof date!=='string'||typeof time!=='string'||!isDate(date)||t===null)return bad('rota');
    const w=wall(now,tz),left=dayNo(date)*1440+t-stamp(w);
    if(left<=0)return bad('caducada');if(left>62*1440)return bad('rota');
    if(!d)return bad('sin-plato');
    return {ok:true,from:who,dish:d,date,time:hhmm(t),when:`${longDate(date)}, ${hhmm(t)}`,phrase:Object.hasOwn(phrases,phrase)?phrases[phrase]:''};
  }
  return {rewind,candle,days,pack,unpack,name,longDate,wall,hhmm,mins,plus};
});
