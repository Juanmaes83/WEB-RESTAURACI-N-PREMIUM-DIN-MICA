/* Momentos · lote 4 «Las horas y los grupos» (27/12/2026) · cálculos puros de Las Horas de la Casa, Tirón de Mantel y ¿Cuántos Sois?
   Sin DOM y sin red. Si falta un dato, se calla; nada se inventa.
   · at / blend / turn: qué se sirve a cada hora, qué dos fotos se mezclan y cuánto gira la aguja con el dedo.
   · tables: mesas libres solo si el local lo sabe de esa hora exacta.
   · cardAt / pull: qué carta toca ahora y si un tirón ha sido un tirón.
   · seats / room / quote: dónde va cada silla de 1 a 200, en qué sala cabe el grupo y cuánto suma el menú si su precio es cerrado.
   Ver docs/MOMENTOS-LOTE-4.md */
(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./momentos-datos.js'):root.MomentosDatos);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosHorasDatos=api;
})(typeof self!=='undefined'?self:this,function(D){
  'use strict';
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
  const mins=s=>{const m=/^([01]?\d|2[0-4]):([0-5]\d)$/.exec(String(s??'').trim()),v=m?+m[1]*60+ +m[2]:null;return v!==null&&v<=1440?v:null};
  const hhmm=m=>{const v=((Math.round(m)%1440)+1440)%1440;return `${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`};
  const theTime=t=>`${/^1:/.test(t)?'a la':'a las'} ${t}`;

  /* ───────── Las Horas de la Casa ───────── */
  /* momentos del día en orden, sin solaparse; el que no tiene horas válidas no existe. Un cierre de madrugada pasa de 24:00 */
  function moments(list){
    const out=[];
    for(const m of Array.isArray(list)?list:[]){const a=mins(m?.from),b0=mins(m?.to);if(a===null||b0===null||a===b0)continue;out.push({...m,a,b:b0<a?b0+1440:b0})}
    out.sort((x,y)=>x.a-y.a);return out.filter((m,i)=>!i||m.a>=out[i-1].b);
  }
  const span=ms=>ms.length?[ms[0].a,ms.at(-1).b]:null;
  /* la hora de cierre no es una hora de llegada: la aguja se para un cuarto antes */
  const limit=(min,ms)=>{const s=span(ms);return s?clamp(min,s[0],s[1]-15):min};
  function at(min,ms){
    const i=ms.findIndex(m=>min>=m.a&&min<m.b);if(i>=0)return {open:true,i,moment:ms[i]};
    const j=ms.findIndex(m=>m.a>min);return {open:false,i:j<0?ms.length-1:j,next:j<0?null:ms[j]};
  }
  /* la luz cambia en el cuarto de hora anterior a que empiece el momento siguiente: parada en un cuarto, la aguja nunca deja dos fotos mezcladas */
  function blend(min,ms,w=15){
    let i=0;for(let k=0;k<ms.length;k++)if(min>=ms[k].a)i=k;const n=ms[i+1];if(!n||min<=n.a-w)return {a:i,b:i,mix:0};
    const k=clamp((min-n.a+w)/w);return {a:i,b:i+1,mix:k*k*(3-2*k)};
  }
  const hands=min=>({hour:min/2%360,minute:min%60*6});
  /* giro del dedo alrededor del centro → minutos. Una vuelta de la aguja de las horas son doce horas */
  function turn(from,to){let d=(to-from)%360;if(d>180)d-=360;if(d<-180)d+=360;return d*2}
  const snap=(min,step=15)=>Math.round(min/step)*step;
  /* mesas libres: {'14:30':4}. Sin dato de esa hora, no se dice nada */
  function tables(min,free){const n=free&&typeof free==='object'?free[hhmm(min)]:undefined;if(!Number.isInteger(n)||n<0)return {known:false};
    return {known:true,n,text:n===0?`No quedan mesas ${theTime(hhmm(min))}`:n===1?`Queda una mesa ${theTime(hhmm(min))}`:`Quedan ${n} mesas ${theTime(hhmm(min))}`}}
  function wallMinute(now,tz){return D.wall(now,tz).minute}

  /* ───────── Tirón de Mantel ───────── */
  /* la carta que toca ahora; fuera de horas, la siguiente que se sirve */
  function cardAt(min,cards){
    const ms=cards.map((c,i)=>({i,a:mins(c.from),b:mins(c.to)})).filter(c=>c.a!==null&&c.b!==null&&c.a!==c.b).map(c=>({...c,b:c.b<c.a?c.b+1440:c.b}));if(!ms.length)return 0;
    const now=ms.find(c=>(min>=c.a&&min<c.b)||(min+1440>=c.a&&min+1440<c.b));if(now)return now.i;
    return ms.map(c=>({i:c.i,d:(c.a-min+1440)%1440})).sort((x,y)=>x.d-y.d)[0].i;
  }
  /* recorrido en anchos de mesa y velocidad en anchos por segundo: vale tirar mucho o tirar rápido */
  const pull=(travel,speed)=>travel>=.34||(travel>=.07&&speed>=1.1);

  /* ───────── ¿Cuántos Sois? ───────── */
  const MAX=200,PER=20,PAIR=.62,WIDE=1.04,PITCH=[PER/2*PAIR+1.5,3.25];
  /* el deslizador afina abajo y corre arriba: mitad del recorrido, unas veinte personas */
  const people=v=>Math.round(2*Math.pow(MAX/2,clamp(v)));
  const slide=n=>Math.log(clamp(n,2,MAX)/2)/Math.log(MAX/2);
  const whole=v=>{const n=Math.round(Number(v));return Number.isFinite(n)?clamp(n,2,MAX):null};
  /* la mesa k tiene siempre el mismo sitio: al crecer el grupo la cámara se aleja, nada salta. El orden llena la pantalla según su forma */
  function grid(count,ratio=1.5){
    const c=[];for(let y=0;y<count;y++)for(let x=0;x<count;x++)c.push([x,y,Math.max((x+1)*PITCH[0]/clamp(ratio,.4,3),(y+1)*PITCH[1])]);
    return c.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]).slice(0,count);
  }
  function seats(n,ratio){
    n=whole(n)??2;const T=Math.ceil(n/PER),g=grid(Math.ceil(MAX/PER),ratio),tables=[],list=[];let box=[Infinity,Infinity,-Infinity,-Infinity];
    for(let t=0;t<T;t++){
      const k=Math.min(PER,n-t*PER),pairs=Math.ceil(k/2),len=Math.max(pairs*PAIR+.16,.86),x=g[t][0]*PITCH[0],y=g[t][1]*PITCH[1];
      tables.push({x,y,len,wide:WIDE,seats:k});
      for(let i=0;i<k;i++)list.push({t,x:x+(pairs===1?len/2:.08+PAIR*(Math.floor(i/2)+.5)),y,side:i%2?1:-1,id:t*PER+i});
      box=[Math.min(box[0],x),Math.min(box[1],y-1.02),Math.max(box[2],x+len),Math.max(box[3],y+1.02)];
    }
    return {n,tables,seats:list,box};
  }
  /* la sala más pequeña en la que cabe el grupo. Sin aforos escritos no se promete nada */
  function room(n,rooms){
    const r=(Array.isArray(rooms)?rooms:[]).filter(x=>x&&x.name&&Number.isInteger(x.max)&&x.max>0).sort((a,b)=>a.max-b.max);if(!r.length)return {known:false};
    const f=r.find(x=>n<=x.max);return f?{known:true,fits:true,room:f}:{known:true,fits:false,max:r.at(-1).max};
  }
  /* menú de grupo: solo suma si el precio es cerrado y el grupo llega al mínimo */
  function quote(n,menu){
    const c=menu?D.cents(menu.price):null;if(c===null)return {known:false};const min=Number.isInteger(menu.min)?menu.min:2;
    if(n<min)return {known:true,ok:false,min};return {known:true,ok:true,each:D.money(c),total:D.money(c*n)};
  }
  const kind=n=>n<=2?'Una mesa para dos.':n<=8?'Una mesa de amigos.':n<=20?'Una mesa larga.':n<=60?'Una celebración.':n<=120?'Una fiesta grande.':'Un banquete.';
  return {mins,hhmm,theTime,moments,span,limit,at,blend,hands,turn,snap,tables,wallMinute,cardAt,pull,people,slide,whole,grid,seats,room,quote,kind,MAX,PER};
});
