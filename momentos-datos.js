/* Momentos (27/12/2026) · cálculos puros de La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés.
   Sin DOM y sin red. Regla común: si falta un dato, se dice o se calla; nunca se inventa.
   · openState(horario, ahora): ¿abierto?, ¿hasta cuándo?, ¿cuándo abre?, en la hora del RESTAURANTE.
   · climate(previsión, fecha): escena del cristal. Con previsión real, la suya; sin ella, la estación, y se marca.
   · normMenu / diffMenu: menú del día y qué renglones cambian.
   · solve: reparte un presupuesto en platos con los precios de la carta. No opina sobre alérgenos.
   Ver docs/MOMENTOS.md */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosDatos=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  const plain=s=>txt(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

  /* ───────── La Persiana: horario ───────── */
  const min=s=>{const m=/^([01]?\d|2[0-4]):([0-5]\d)$/.exec(txt(s));if(!m)return null;const v=+m[1]*60+ +m[2];return v<=1440?v:null};
  const hhmm=m=>{const v=((m%1440)+1440)%1440;return `${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`};
  /* fecha, día de la semana y minuto en la zona del restaurante, no en la del móvil del cliente */
  function wall(now,tz){
    let p;
    try{p=new Intl.DateTimeFormat('en-CA',{timeZone:tz||'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now)}
    catch{return wall(now,'Europe/Madrid')}
    const g=k=>p.find(x=>x.type===k).value,date=`${g('year')}-${g('month')}-${g('day')}`;
    return {date,day:new Date(date+'T00:00:00Z').getUTCDay(),minute:+g('hour')*60+ +g('minute')};
  }
  const plusDays=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
  /* tramos válidos de un día natural; un cierre anterior a la apertura es de madrugada (20:00–01:30) */
  function ranges(s,date){
    if((s.closedDates||[]).includes(date))return [];
    /* un día con horario propio (nochevieja, un puente) manda sobre el de la semana */
    const list=s.special?.[date]||(s.week||{})[new Date(date+'T00:00:00Z').getUTCDay()];
    return (Array.isArray(list)?list:[]).map(r=>{const a=min(r?.[0]),b=min(r?.[1]);return a==null||b==null||a===b?null:[a,b<a?b+1440:b]}).filter(Boolean).sort((x,y)=>x[0]-y[0]);
  }
  function openState(schedule,now=new Date()){
    const s=schedule&&typeof schedule==='object'?schedule:null;
    if(!s||!s.week||!Object.keys(s.week).some(d=>(s.week[d]||[]).length))return {known:false};
    const w=wall(now,s.tz);
    for(const [off,shift] of [[-1,1440],[0,0]])for(const [a,b] of ranges(s,plusDays(w.date,off)))
      if(w.minute+shift>=a&&w.minute+shift<b)return {known:true,open:true,until:hhmm(b),left:b-w.minute-shift};
    for(let d=0;d<=21;d++){
      const r=ranges(s,plusDays(w.date,d)).find(([a])=>d>0||a>w.minute);
      if(r)return {known:true,open:false,next:{days:d,date:plusDays(w.date,d),weekday:DAYS[new Date(plusDays(w.date,d)+'T00:00:00Z').getUTCDay()],time:hhmm(r[0])}};
    }
    return {known:true,open:false,next:null};
  }
  const theHour=t=>`${/^1:/.test(t)?'a la':'a las'} ${t}`;
  function openText(st){
    if(!st?.known)return '';
    if(st.open)return `Abierto hasta ${theHour(st.until).slice(2)}`;
    if(!st.next)return 'Cerrado';
    const {days,weekday,date,time}=st.next;
    const when=days===0?'hoy':days===1?'mañana':days<7?`el ${weekday}`:`el ${+date.slice(8)}/${+date.slice(5,7)}`;
    return `Abrimos ${when} ${theHour(time)}`;
  }

  /* ───────── Vaho: qué tiempo hace ───────── */
  const WET=['drizzle','rain','storm'];
  function climate(f,date=new Date(),lat=40){
    if(f&&f.kind==='forecast'&&Number.isFinite(f.temp)){
      const rain=WET.includes(f.icon),snow=f.icon==='snow';
      return {scene:rain||snow||f.temp<=14?'frio':f.temp>=26?'calor':'templado',rain,temp:f.temp,text:txt(f.text),source:'prevision',provider:f.provider||''};
    }
    const m=(date.getMonth()+(lat<0?6:0))%12;
    return {scene:m<=1||m>=10?'frio':m>=5&&m<=8?'calor':'templado',rain:false,temp:null,text:'',source:'estacion',provider:''};
  }

  /* ───────── Pizarra Viva: menú del día ───────── */
  const FIELDS=['primeros','segundos','postres'];
  function normMenu(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const line=x=>typeof x==='string'?{name:txt(x).slice(0,42),off:false}:{name:txt(x?.name).slice(0,42),off:x?.off===true};
    const o={title:txt(r.title).slice(0,24)||'Menú del día',price:txt(r.price).slice(0,14),note:txt(r.note).slice(0,48)};
    for(const f of FIELDS)o[f]=(Array.isArray(r[f])?r[f]:[]).map(line).filter(l=>l.name).slice(0,4);
    return o;
  }
  /* renglones en orden de lectura; la clave es su sitio en la pizarra */
  function menuLines(menu){
    const m=normMenu(menu),L=[{key:'title',kind:'title',text:m.title}];
    const H={primeros:'Primeros',segundos:'Segundos',postres:'Postre'};
    for(const f of FIELDS){if(!m[f].length)continue;L.push({key:f,kind:'head',text:H[f]});m[f].forEach((l,i)=>L.push({key:`${f}.${i}`,kind:'dish',text:l.name,off:l.off}))}
    if(m.price)L.push({key:'price',kind:'price',text:m.price});
    if(m.note)L.push({key:'note',kind:'note',text:m.note});
    return L;
  }
  /* write: renglón nuevo · rewrite: se borra y se escribe · strike: se tacha · erase: se borra */
  function diffMenu(from,to){
    const A=new Map(menuLines(from).map(l=>[l.key,l])),B=menuLines(to),out=[];
    for(const l of B){const a=A.get(l.key);A.delete(l.key);
      if(!a)out.push({op:'write',...l});
      else if(a.text!==l.text||(a.off&&!l.off))out.push({op:'rewrite',from:a.text,...l});
      else if(!a.off&&l.off)out.push({op:'strike',...l})}
    for(const a of A.values())out.unshift({op:'erase',...a});
    return out;
  }

  /* ───────── La Cuenta al Revés ───────── */
  /* solo sirve un precio cerrado: «64 €/kg», «Consultar» o «Copa 4 · Botella 22» no se pueden sumar */
  function cents(p){
    if(typeof p==='number')return Number.isFinite(p)&&p>0?Math.round(p*100):null;
    const m=/^(?:€\s*)?(\d{1,4})(?:[.,](\d{1,2}))?\s*(?:€|eur|euros)?$/i.exec(txt(p));
    if(!m)return null;const v=+m[1]*100+(m[2]?+m[2].padEnd(2,'0'):0);return v>0?v:null;
  }
  const money=c=>{const e=Math.floor(Math.abs(c)/100),r=Math.abs(c)%100;return `${c<0?'−':''}${e}${r?','+String(r).padStart(2,'0'):''} €`};
  const ROLES=[['bebida',/bebida|copa|barra|bodega|vino|coctel|cafe|refresc|cerveza|drink|wine/],['postre',/postre|final|dulce|tarta|helad|dessert/],
    ['compartir',/entrant|tapa|compartir|picar|empezar|racion|starter|ensalad|pan\b/]];
  const roleOf=d=>['compartir','principal','postre','bebida'].includes(d.role)?d.role:(ROLES.find(([,r])=>r.test(plain(d.category)))||['principal'])[0];
  /* mesa en orden: lo básico primero y, si queda dinero, más para picar, postre para todos y otra ronda */
  function slots(n,drinks){
    const rep=(r,k)=>Array(k).fill(r),half=Math.ceil(n/2);
    return [...rep('principal',n),...(drinks?rep('bebida',n):[]),...rep('compartir',half),...rep('postre',half),...rep('compartir',half),...rep('postre',n-half),...(drinks?rep('bebida',n):[]),...rep('compartir',n)];
  }
  function solve({dishes=[],people=2,budget=0,drinks=true,banned=[],pinned=[]}={}){
    const n=Math.min(20,Math.max(1,Math.round(+people)||1)),B=Math.max(0,Math.round(+budget)||0),no=new Set(banned);
    const usable=[],excluded=[];
    for(const d of dishes){if(!d||d.enabled===false||d.sold)continue;const c=cents(d.price);
      if(c==null)excluded.push({id:d.id,name:txt(d.name),price:txt(d.price)||'Consultar'});
      else usable.push({id:d.id,name:txt(d.name),c,role:roleOf(d)})}
    const by={};for(const r of ['compartir','principal','postre','bebida'])by[r]=usable.filter(d=>d.role===r&&!no.has(d.id)&&(drinks||r!=='bebida')).sort((a,b)=>a.c-b.c||(a.id<b.id?-1:1));
    const pick=[],qty=new Map();let total=0;
    const cap=d=>{const k=by[d.role].length||1;return Math.max(d.role==='bebida'?n:1,Math.ceil((d.role==='principal'?n:n*1.5)/Math.min(k,4)))};
    const add=(d,fixed=false)=>{pick.push({d,fixed});qty.set(d.id,(qty.get(d.id)||0)+1);total+=d.c};
    const cheapestMain=(by.principal[0]||by.compartir[0]||{c:0}).c,minimum=cheapestMain*n;
    /* lo que el cliente ha fijado va primero, si cabe */
    const left=slots(n,drinks);
    for(const id of pinned){const d=usable.find(x=>x.id===id&&!no.has(id));if(!d||total+d.c>B)continue;add(d,true);const i=left.indexOf(d.role);if(i>=0)left.splice(i,1)}
    let mains=left.filter(r=>r==='principal').length;
    for(const r of left){
      const list=by[r];if(!list.length)continue;
      /* cada principal guarda dinero para el más barato de los que aún no tienen plato */
      const keep=r==='principal'?cheapestMain*--mains:0;
      /* el más barato entre los menos repetidos: la mesa sale variada */
      const fit=list.filter(d=>total+d.c+keep<=B&&(qty.get(d.id)||0)<cap(d)).sort((a,b)=>(qty.get(a.id)||0)-(qty.get(b.id)||0)||a.c-b.c);
      /* con el dinero justo, antes repetir un principal que dejar a alguien sin plato */
      const pickOne=fit[0]||(r==='principal'?list.find(d=>total+d.c<=B):null);
      if(pickOne)add(pickOne);
    }
    /* con lo que sobra se mejora: se cambia un plato por otro de su clase que apure más el presupuesto */
    for(let guard=0;guard<400;guard++){
      const rest=B-total;let best=null;
      pick.forEach((p,i)=>{if(p.fixed)return;for(const d of by[p.d.role]){const up=d.c-p.d.c;
        if(up<=0||up>rest||(qty.get(d.id)||0)>=cap(d))continue;
        const score=up-((qty.get(d.id)||0)*250);if(!best||score>best.score)best={i,d,score,up}}});
      if(!best)break;
      const p=pick[best.i];qty.set(p.d.id,qty.get(p.d.id)-1);qty.set(best.d.id,(qty.get(best.d.id)||0)+1);total+=best.up;pick[best.i]={d:best.d,fixed:false};
    }
    const order=['compartir','principal','bebida','postre'],items=[];
    for(const {d} of pick){const it=items.find(x=>x.id===d.id);if(it)it.qty++;else items.push({id:d.id,name:d.name,role:d.role,unit:d.c,qty:1})}
    items.sort((a,b)=>order.indexOf(a.role)-order.indexOf(b.role)||b.unit-a.unit||(a.id<b.id?-1:1));
    const food=pick.filter(p=>p.d.role==='principal').length;
    return {people:n,budget:B,total,left:B-total,perHead:Math.round(total/n),items,excluded,minimum,short:B<minimum||(by.principal.length>0&&food<n),empty:!usable.length};
  }
  return {openState,openText,wall,climate,normMenu,menuLines,diffMenu,cents,money,roleOf,solve,DAYS};
});
