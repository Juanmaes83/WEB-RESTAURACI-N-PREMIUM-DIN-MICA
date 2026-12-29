/* La Entrada (28/12/2026, lote B) · tu reserva, impresa como la entrada de un espectáculo.
   · Papel a elegir, día, hora, personas y referencia. La foto de la sala se queda dentro de las letras del nombre.
   · Nunca dice más de lo que se sabe: pendiente es «sin confirmar»; una prueba es «prueba»; una reserva cancelada no tiene entrada.
   · El resguardo se rasga tirando de él por el troquel, tocándolo o con su botón. Con `confirmation` (o `trial`, en ensayo) cuenta
     de verdad: se queda a medio rasgar hasta que el servidor contesta. Si dice que sí, cae; si no, vuelve a su sitio.
     Sin eso solo se corta el día de la reserva, es un recuerdo y no avisa a nadie.
   · «Es un cumpleaños» suelta confeti de papel. Solo se ve en este dispositivo, y se dice.
   · El local elige papel, troquel, letra, color y textos: `style` (Studio → Reservas, modules.entrada). En español e inglés.
   · No sale nada del navegador: el archivo del calendario se crea aquí. Sin QR.
     RestaurantEntrada.mount(caja,{reservation:{ref,date,time,party,name,status,simulated},brand,logo,accent,style,photo:{src,own},tz,now}) → {destroy, state}
   Necesita momentos-cena-datos.js (fechas en la hora del restaurante) y dos-idiomas.js. Ver docs/LA-CUERDA-Y-LA-ENTRADA.md */
(function(root){
  'use strict';
  if(root.RestaurantEntrada)return;
  const doc=root.document,D=()=>root.MomentosCenaDatos,I=()=>root.RestaurantIdiomas,txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const fill=(s,v)=>v?s.replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(v,k)?v[k]:m):s,tr=(es,v,l)=>I()?.t(es,v,l)??fill(es,v);
  const HOUSE={dia:'assets/immersive-visit/sala.webp',noche:'assets/biblioteca/momentos-oficio/sala-noche.webp'},A='assets/biblioteca/entrada-cuerda/';
  const FONTS='https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@500;700&family=Playfair+Display:wght@600;800&display=swap';
  const STATE={confirmed:'Confirmada',seated:'Confirmada',pending:'Sin confirmar',requested:'Sin confirmar'};
  I()?.add({
    'Confirmada':'Confirmed','Sin confirmar':'Not confirmed','Prueba':'Test','Vendrás':"You're coming",
    'Esta reserva ya pasó':'This booking is over','Quedan {n} noches':'{n} nights to go','Es mañana':'It is tomorrow','Es hoy, a las {hora}':'It is today, at {hora}','Es hoy, a la {hora}':'It is today, at {hora}','Tu mesa está lista':'Your table is ready',
    '{n} persona':'{n} guest','{n} personas':'{n} guests','Es una prueba: no hay ninguna mesa reservada.':'This is a test: no table has been booked.',
    'Todavía no es una reserva: el local tiene que confirmarla.':'This is not a booking yet: the restaurant has to confirm it.',
    'el restaurante':'the restaurant','PRUEBA · ':'TEST · ','Sin confirmar · ':'Not confirmed · ','Mesa en {local}':'Table at {local}','{personas}. Referencia {ref}.':'{personas}. Reference {ref}.',
    'Tu mesa':'Your table','Día':'Date','Hora':'Time','Mesa para':'Table for','A nombre de':'Name','Referencia':'Reference','Imagen orientativa: no es una foto del local.':'Illustrative image: not a photo of the restaurant.',
    'Añadir al calendario':'Add to calendar','Archivo de calendario creado en tu dispositivo.':'Calendar file created on your device.','reserva':'booking',
    'Cortar y confirmar la reserva':'Tear to confirm the booking','Cortar y confirmar que voy':"Tear to say I'm coming",'Tira del resguardo por la línea de puntos, o pulsa el botón.':'Pull the stub along the dotted line, or press the button.',
    'Cortar el resguardo':'Tear off the stub','Esperando la respuesta del local…':'Waiting for the restaurant…','No se pudo confirmar. Vuelve a intentarlo.':'It could not be confirmed. Please try again.',
    'El local sabe que vienes. Tu mesa sigue pendiente de que la confirme.':'The restaurant knows you are coming. It still has to confirm your table.',
    'Es un cumpleaños':"It's a birthday",'¡Feliz cumpleaños! Esto solo se ve aquí: si quieres que el local lo sepa, díselo.':'Happy birthday! This only shows here: if you want the restaurant to know, tell them.',
    'Resguardo cortado. Es tu recuerdo: el local no recibe ningún aviso.':'Stub torn off. It is your keepsake: the restaurant is not notified.'
  });

  /* ───────── el papel y el estilo que elige el local ─────────
     `lum` es la luminancia de lo más claro y lo más oscuro del papel: con ella se comprueba que todo se lee (4,5 a 1). */
  const PAPERS={
    algodon:{img:'papel.webp',tone:'#e8dfcc',lum:[.61,.88],ink:'#241a12',soft:'#5c4936',red:'#a32a18',green:'#23614a',fibre:'#fffaf0'},
    kraft:{img:'papel-kraft.webp',tone:'#bc9564',lum:[.27,.39],ink:'#1d120a',soft:'#2c1c10',red:'#4d0d05',green:'#032517',fibre:'#e2c8a6'},
    negra:{img:'papel-negra.webp',tone:'#33312d',lum:[.018,.054],ink:'#f3eadb',soft:'#cbbfab',red:'#ff9d86',green:'#9fe0bd',fibre:'#8b857b',dark:true},
    lino:{img:'papel-lino.webp',tone:'#e9dfc7',lum:[.58,.925],ink:'#241a12',soft:'#54422f',red:'#96220f',green:'#1d5741',fibre:'#fffdf6'},
    verjurado:{img:'papel-verjurado.webp',tone:'#eee4cf',lum:[.66,.9],ink:'#241a12',soft:'#5c4936',red:'#a32a18',green:'#23614a',fibre:'#fffdf4'},
    pergamino:{img:'papel-pergamino.webp',tone:'#e4cea1',lum:[.52,.75],ink:'#2a1a0c',soft:'#523c22',red:'#8a1c0b',green:'#174f39',fibre:'#fff3d6'}
  };
  const TYPES={cartel:'"Anton","Impact","Arial Narrow",sans-serif',clasica:'"Playfair Display",Georgia,serif',mano:'"Caveat","Segoe Print","Bradley Hand",cursive'},EDGES=['agujeros','rayas','sierra'],HIDE=['personas','nombre','referencia','cumple'];
  const line=(v,n)=>typeof v==='string'?txt(v).slice(0,n):'';
  const one=(v,list,d)=>typeof v==='string'&&(Array.isArray(list)?list.includes(v):Object.hasOwn(list,v))?v:d;
  /* venga de donde venga (proyecto, servidor), solo pasa lo que se conoce */
  function style(v){
    const s=v&&typeof v==='object'?v:{};
    return {paper:one(s.paper,PAPERS,'algodon'),edge:one(s.edge,EDGES,'agujeros'),type:one(s.type,TYPES,'cartel'),fill:one(s.fill,['foto','color'],'foto'),color:one(s.color,['tinta','marca'],'tinta'),
      logo:s.logo!==false,title:line(s.title,48),message:line(s.message,140),hide:(Array.isArray(s.hide)?s.hide:[]).filter(x=>HIDE.includes(x))};
  }
  const rgb=h=>/^#[0-9a-f]{6}$/i.test(h||'')?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):null;
  const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
  const contrast=(c,p)=>{const l=lum(c);return Math.min(...p.lum.map(q=>(Math.max(l,q)+.05)/(Math.min(l,q)+.05)))};
  /* el color de la marca, acercado a la tinta lo justo para que se lea en ese papel */
  function readable(hex,paper){
    const p=PAPERS[paper]||PAPERS.algodon,c=rgb(hex),k=rgb(p.ink);if(!c)return p.ink;
    for(let i=0;i<=20;i++){const m=c.map((v,j)=>Math.round(v+(k[j]-v)*i/20));if(contrast(m,p)>=4.6)return '#'+m.map(v=>v.toString(16).padStart(2,'0')).join('')}
    return p.ink;
  }

  /* ───────── cálculo puro ───────── */
  function dayText(date,l){if((l||I()?.lang())!=='en')return D().longDate(date);return new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')).replace(',','')}
  /* solo con lo que hace falta para no imprimir una entrada falsa */
  function read(r,now=new Date(),tz,l){
    const m=D(),c=m?.candle({date:r?.date,time:r?.time},now,tz),party=Math.trunc(Number(r?.party)),name=m?.name(r?.name,24)||'',ref=txt(r?.ref).slice(0,24),t=(es,v)=>tr(es,v,l);
    if(!c?.known||!Object.hasOwn(STATE,String(r?.status))||!ref||!(party>0&&party<1000))return null;
    const firm=r.status==='confirmed'||r.status==='seated',sim=r.simulated===true,time=m.hhmm(m.mins(r.time));
    const when=c.past?t('Esta reserva ya pasó'):c.phase==='espera'?t('Quedan {n} noches',{n:c.nights}):c.phase==='mañana'?t('Es mañana'):c.phase==='hoy'?t(/^1:/.test(time)?'Es hoy, a la {hora}':'Es hoy, a las {hora}',{hora:time}):t('Tu mesa está lista');
    return {ref,name,party,date:r.date,time,day:dayText(r.date,l),firm,sim,stamp:t(sim?'Prueba':STATE[r.status]),past:c.past,when,
      people:t(party===1?'{n} persona':'{n} personas',{n:party}),night:m.mins(r.time)>=1140,
      /* se corta el mismo día, y solo una reserva confirmada */
      cut:firm&&(r.status==='seated'||c.phase==='hoy'||c.phase==='ahora'),
      note:sim?t('Es una prueba: no hay ninguna mesa reservada.'):firm?'':t('Todavía no es una reserva: el local tiene que confirmarla.')};
  }
  /* la hora del restaurante, en hora universal; también con el cambio de hora */
  function utc(date,time,tz){const m=D(),t=m.mins(time),want=Date.parse(date+'T00:00:00Z')+t*6e4;let g=want;for(let i=0;i<3;i++){const w=m.wall(new Date(g),tz);g+=want-(Date.parse(w.date+'T00:00:00Z')+w.min*6e4)}return new Date(g)}
  const esc=v=>txt(v).replace(/[\\;,]/g,c=>'\\'+c);
  /* las líneas de un calendario no pasan de 75 octetos, sin partir una letra */
  const fold=s=>{const e=new TextEncoder(),out=[];let cur='',n=0;for(const ch of s){const k=e.encode(ch).length;if(n+k>(out.length?74:75)){out.push(cur);cur='';n=0}cur+=ch;n+=k}out.push(cur);return out.join('\r\n ')};
  function ics(t,brand,tz,now=new Date()){
    const z=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),a=utc(t.date,t.time,tz),b=new Date(+a+72e5),place=txt(brand)||tr('el restaurante');
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Food Studio//La Entrada//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${t.ref.replace(/[^\w-]/g,'')}-${z(a)}@reserva`,`DTSTAMP:${z(now)}`,`DTSTART:${z(a)}`,`DTEND:${z(b)}`,
      `SUMMARY:${esc(`${t.sim?tr('PRUEBA · '):t.firm?'':tr('Sin confirmar · ')}${tr('Mesa en {local}',{local:place})}`)}`,`DESCRIPTION:${esc(`${tr('{personas}. Referencia {ref}.',{personas:t.people,ref:t.ref})}${t.note?' '+t.note:''}`)}`,`LOCATION:${esc(place)}`,`STATUS:${t.firm&&!t.sim?'CONFIRMED':'TENTATIVE'}`,'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
  }

  /* ───────── el troquel ─────────
     Una tira de 12 px que comparten las dos hojas: donde acaba una empieza la otra. Entera, solo se ven los agujeros. Rasgada, los
     puentes de papel ceden cada uno por donde quiere y dejan fibra clara. Siempre el mismo rasgado: no cambia al girar el móvil. */
  const STRIP=12,wobble=x=>Math.sin(x*.71)*.42+Math.sin(x*1.93+1.3)*.33+Math.sin(x*5.1+.4)*.25;
  function edge(kind,torn,x){
    const mid=STRIP/2;let a=mid,b=mid;
    if(kind==='sierra'){const k=(x%9)/9;a=b=mid+(k<.5?k*4-1:3-k*4)*2.6;if(torn)a=b=a+wobble(x*2.3)*.9;return [a,b]}
    const step=kind==='rayas'?13:7,open=kind==='rayas'?8:5.9,q=x%step-step/2,d=Math.abs(q);
    if(d<open/2){const h=kind==='rayas'?1.1:Math.sqrt(open*open/4-q*q);return [mid-h,mid+h]}
    if(torn)a=b=mid+wobble(x)*2.7;return [a,b];
  }
  const url=(d,w,down)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${down?w:STRIP}' height='${down?STRIP:w}' preserveAspectRatio='none' viewBox='0 0 ${down?w:STRIP} ${down?STRIP:w}'><path d='${d}'/></svg>`)}")`;
  function strips(len,kind,torn,down){
    const w=Math.max(1,Math.ceil(len)),M=[],S=[],f1=[],f2=[],P=(x,y)=>down?`${x} ${y.toFixed(2)}`:`${y.toFixed(2)} ${x}`;
    for(let i=0;i<=w*2;i++){const x=i/2,[a,b]=edge(kind,torn,x),h=.7+Math.abs(wobble(x*3.7))*1.7;M.push(P(x,a));S.push(P(x,b));f1.push(P(x,a-h));f2.push(P(x,b+h))}
    const shape=(edgeLine,back)=>'M'+edgeLine.join('L')+'L'+back+'Z';
    return {main:url(shape(M,P(w,0)+'L'+P(0,0)),w,down),stub:url(shape(S,P(w,STRIP)+'L'+P(0,STRIP)),w,down),
      fibreMain:torn?url(shape(M,[...f1].reverse().join('L')),w,down):'none',fibreStub:torn?url(shape(S,[...f2].reverse().join('L')),w,down):'none'};
  }
  /* cae, bota dos veces y se queda; t de 0 a 1 */
  const drop=t=>{const g=(a,b,h)=>1-h*(1-((2*t-a-b)/(b-a))**2);return t<.5?(t/.5)**2:t<.78?g(.5,.78,.16):t<.93?g(.78,.93,.05):1};

  /* ───────── confeti de papel ───────── */
  const INK=['#c8432b','#e2a13a','#f3ead9','#2f6a5b','#28506e','#d98a95'];
  function confetti(box){
    const c=el('canvas','le-confetti'),W=box.clientWidth,H=box.clientHeight,d=Math.min(2,root.devicePixelRatio||1);if(!W||!H)return()=>{};c.width=W*d;c.height=H*d;c.setAttribute('aria-hidden','true');box.append(c);
    const x=c.getContext('2d'),P=Array.from({length:W<600?90:150},(_,i)=>{/* dos puñados, uno por cada lado, hacia arriba y hacia el centro */
      const s=i%2?1:-1,a=.15+Math.random()*.75,v=H*(.9+Math.random()*1.1);return {x:W*(s>0?.02:.98),y:H*.72,vx:s*Math.sin(a)*v*.62,vy:-Math.cos(a)*v,w:5+Math.random()*6,h:8+Math.random()*8,r:Math.random()*6.28,vr:(Math.random()-.5)*9,f:Math.random()*6.28,vf:5+Math.random()*9,c:INK[i%INK.length]}});
    let last=performance.now(),t=0,f=0;
    const step=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;t+=dt;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);let live=0;
      for(const p of P){p.vy+=H*1.5*dt;const k=Math.exp(-1.9*dt);p.vx*=k;p.vy*=p.vy>0?Math.exp(-3.2*dt):k;p.f+=p.vf*dt;p.r+=p.vr*dt;p.x+=(p.vx+Math.sin(p.f*.7)*26)*dt;p.y+=p.vy*dt;if(p.y>H+20)continue;live++;
        /* cada papelito gira: al ponerse de canto casi desaparece, y su cara de atrás es más oscura */
        const s=Math.cos(p.f);x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.max(.06,Math.abs(s)));x.globalAlpha=Math.min(1,(5-t)*1.4);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.fillStyle=s<0?'rgba(20,10,0,.28)':`rgba(255,250,235,${.22*s})`;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
      if(live&&t<5)f=root.requestAnimationFrame(step);else stop()};
    const stop=()=>{root.cancelAnimationFrame(f);c.width=c.height=0;c.remove()};f=root.requestAnimationFrame(step);return stop;
  }

  let uid=0;
  function mount(box,opts={}){
    let live=null,done=null,saw=false;
    const make=()=>{live=build(box,opts,{done,saw,finish:v=>{done=v}});saw=true;return live};
    if(!make())return null;
    /* al cambiar de idioma se vuelve a imprimir; lo ya confirmado, confirmado está */
    const off=I()?.onChange(()=>{if(!live)return;const at=live.node.nextSibling,busy=live.busy();if(busy)return busy.then(()=>{if(live)again(at)});again(at)});
    const again=at=>{const held=live.node.contains(doc.activeElement);live.destroy();if(make()){if(at?.parentNode===box)box.insertBefore(live.node,at);if(held)live.node.querySelector('button')?.focus({preventScroll:true})}};
    return {get node(){return live?.node},destroy(){off?.();live?.destroy();live=null},state:()=>live?.state()};
  }
  function build(box,{reservation,brand='',logo='',accent='',style:raw=null,photo=null,tz,now=()=>new Date(),storage=null,trial=null,confirmation=null},memory){
    const t=read(reservation,now(),tz);if(!box||!t)return null;
    const s=style(raw),paper=PAPERS[s.paper],still=root.matchMedia('(prefers-reduced-motion: reduce)'),place=txt(brand),src=photo?.src||HOUSE[t.night?'noche':'dia'],own=!!photo?.src&&photo.own===true,hidden=k=>s.hide.includes(k);
    let store=storage;if(!store)try{store=root.localStorage}catch{store=null}
    const KEY='food-studio.entrada.'+t.ref;let saved={};try{const v=JSON.parse(store?.getItem(KEY)||'{}');if(v&&typeof v==='object')saved=v}catch{}
    const save=()=>{try{store?.setItem(KEY,JSON.stringify({cut:!!saved.cut,party:!!saved.party}))}catch{}};
    const id='le-'+(++uid),node=el('section','le');node.dataset.entrada=t.sim?'prueba':t.firm?'confirmada':'pendiente';node.dataset.papel=s.paper;node.dataset.letra=s.type;node.dataset.troquel=s.edge;node.setAttribute('aria-labelledby',id);
    const tint=s.color==='marca'?readable(accent,s.paper):paper.ink;
    for(const [k,v] of Object.entries({'--le-ink':paper.ink,'--le-soft':paper.soft,'--le-red':paper.red,'--le-green':paper.green,'--le-paper':paper.tone,'--le-fibre':paper.fibre,'--le-tint':tint,'--le-sheet':`url("${new URL(A+paper.img,doc.baseURI)}")`,'--le-type':TYPES[s.type]}))node.style.setProperty(k,v);
    if(paper.dark)node.classList.add('is-dark');
    const ticket=el('div','le-ticket'),main=el('div','le-main'),stub=el('div','le-stub'),head=el('div','le-head');
    const h=el('h2','le-place');h.id=id;
    if(s.logo&&logo){const i=el('img','le-logo');i.alt=place||tr('Tu mesa');i.src=logo;i.onerror=()=>{h.textContent=place||tr('Tu mesa')};h.append(i)}else h.textContent=place||tr('Tu mesa');
    const stamp=el('p','le-stamp',t.stamp);head.append(h,stamp);
    /* la foto llena la entrada y se queda dentro del nombre: las dos capas comparten encuadre */
    const pic=el('div','le-pic'),name=el('p','le-name'),word=el('span','',hidden('nombre')?t.time:t.name||t.time),full=el('div','le-full'),colour=s.fill==='color';
    if(colour)node.classList.add('no-photo');else pic.style.setProperty('--le-photo',`url("${String(src).replace(/["\\\n]/g,encodeURIComponent)}")`);
    full.setAttribute('aria-hidden','true');name.append(word);pic.append(full,name);
    const rows=el('dl','le-rows');for(const [k,v] of [['Día',t.day],['Hora',t.time],['Mesa para',hidden('personas')?'':t.people],['A nombre de',hidden('nombre')?'':t.name],['Referencia',hidden('referencia')?'':t.ref]])if(v){const g=el('div');g.append(el('dt','',tr(k)),el('dd','',v));rows.append(g)}
    main.append(head);if(s.title)main.append(el('p','le-title',s.title));main.append(pic,rows);if(s.message)main.append(el('p','le-message',s.message));
    if(!own&&!colour)main.append(el('p','le-fine',tr('Imagen orientativa: no es una foto del local.')));
    stub.append(el('p','le-stub-time',t.time),el('p','le-stub-day',t.day),el('p','le-stub-ref',hidden('referencia')?'':t.ref));stub.setAttribute('aria-hidden','true');
    ticket.append(main,stub);const when=el('p','le-when',t.when),note=el('p','le-note',t.note);note.hidden=!t.note;
    const acts=el('div','le-acts'),live=el('p','le-live');live.setAttribute('role','status');
    const btn=(label,fn,strong)=>{const b=el('button',strong?'le-btn is-main':'le-btn',label);b.type='button';b.addEventListener('click',fn);acts.append(b);return b};
    let anims=[],stopConfetti=()=>{},waiting=null,disposed=false;
    const down=()=>root.getComputedStyle(ticket).flexDirection==='column';

    /* ───── romper ─────
       remote: el servidor decide. trial: ensayo, nunca escribe. Sin ninguno, el corte es un recuerdo del día de la cena. */
    const remote=!t.sim&&confirmation&&confirmation.ref===t.ref&&!t.past,demo=t.sim&&!t.past&&reservation.status==='pending'&&typeof trial?.send==='function';
    const action=remote?confirmation:demo?trial:null,booking=(action?.ack||action?.mode)==='booking',open=!memory.done&&(demo||(remote&&!action.ack&&reservation.status==='pending'));
    const answered=memory.done||(remote&&(action.ack||reservation.status==='confirmed')?{booking:reservation.status==='confirmed'}:null);
    function sign(b){
      const word=tr(b?'Confirmada':'Vendrás');stamp.textContent=t.sim?tr('Prueba')+' · '+word:word;stamp.classList.add('is-yes');
      if(!t.sim){node.dataset.entrada=b?'confirmada':'asistencia';note.textContent=b?'':tr('El local sabe que vienes. Tu mesa sigue pendiente de que la confirme.');note.hidden=b}
    }
    const hint=open?el('p','le-hint',tr('Tira del resguardo por la línea de puntos, o pulsa el botón.')):null;
    const cutB=open?btn(tr(booking?'Cortar y confirmar la reserva':'Cortar y confirmar que voy'),()=>submit(),true):!answered&&!action&&t.cut?btn(tr('Cortar el resguardo'),()=>tear(true),true):null;
    if(!t.past)btn(tr('Añadir al calendario'),()=>{const u=URL.createObjectURL(new Blob([ics(t,place,tz,now())],{type:'text/calendar;charset=utf-8'})),a=el('a');a.href=u;a.download=`${tr('reserva')}-${t.date}.ics`;a.hidden=true;doc.body.append(a);a.click();a.remove();root.setTimeout(()=>URL.revokeObjectURL(u),4000);live.textContent=tr('Archivo de calendario creado en tu dispositivo.')});

    /* el resguardo se abre girando sobre la punta que todavía aguanta */
    let turn=0,end=1,cut=false;
    function pull(k,side=end){end=side;turn=k;const d=down();node.classList.toggle('is-open',k>0);stub.style.setProperty('--le-hinge',d?(side>0?'100% 0':'0 0'):(side>0?'0 100%':'0 0'));stub.style.setProperty('--le-turn',(d?-side:side)*k*(d?4.2:7)+'deg');if(k>0!==rough){rough=k>0||cut;trim()}}
    let rough=false,len=0;
    function trim(){const d=down(),n=d?ticket.clientWidth:main.offsetHeight;len=n;if(!n)return;const q=strips(n,s.edge,rough||cut,d);for(const [k,v] of Object.entries({'--le-m':q.main,'--le-s':q.stub,'--le-fm':q.fibreMain,'--le-fs':q.fibreStub}))ticket.style.setProperty(k,v)}
    function back(){node.classList.add('is-back');pull(0);root.setTimeout(()=>node.classList.remove('is-back'),420)}
    function submit(){
      if(waiting||disposed||!cutB||cutB.hidden)return waiting;
      cutB.disabled=true;node.classList.add('is-sending');live.textContent=tr('Esperando la respuesta del local…');if(turn<.45){node.classList.add('is-back');pull(.45)}
      waiting=(async()=>{
        try{
          const r=await action.send();if(disposed)return;
          if(!r?.ok||r.ref!==t.ref||r.status!==(booking?'confirmed':'attending'))throw Error('entrada');
          memory.finish({booking});sign(booking);live.textContent=stamp.textContent;tear(true);
        }catch{
          if(disposed)return;live.textContent=tr('No se pudo confirmar. Vuelve a intentarlo.');cutB.disabled=false;back();cutB.focus({preventScroll:true});
        }finally{waiting=null;node.classList.remove('is-sending')}
      })();return waiting;
    }
    const pullable=open||(cutB&&!action);
    if(pullable){
      stub.classList.add('le-grip');let from=null;
      stub.addEventListener('pointerdown',e=>{if(e.button||waiting||cut)return;from={x:e.clientX,y:e.clientY};node.classList.remove('is-back');stub.setPointerCapture(e.pointerId)});
      stub.addEventListener('pointermove',e=>{if(!from)return;const d=down(),v=d?e.clientX-from.x:e.clientY-from.y;if(Math.abs(v)<5&&!turn)return;pull(Math.min(1,Math.abs(v)/(len*.6)),v<0?-1:1)});
      stub.addEventListener('pointercancel',()=>{if(from){from=null;back()}});
      stub.addEventListener('pointerup',e=>{
        if(!from)return;const tap=Math.hypot(e.clientX-from.x,e.clientY-from.y)<7;from=null;
        if(tap||turn>=.5)open?submit():tear(true);else back();
      });
    }
    const joy=t.past||hidden('cumple')?null:btn(tr('Es un cumpleaños'),()=>{saved.party=!saved.party;save();party(true)});
    function party(fresh){if(!joy)return;joy.setAttribute('aria-pressed',saved.party?'true':'false');node.classList.toggle('is-party',!!saved.party);stopConfetti();stopConfetti=()=>{};
      if(!fresh)return;live.textContent=saved.party?tr('¡Feliz cumpleaños! Esto solo se ve aquí: si quieres que el local lo sepa, díselo.'):'';if(saved.party&&!still.matches)stopConfetti=confetti(node)}
    function tear(fresh){
      if(cut)return;if(!action){saved.cut=true;save()}
      const d=down(),was=stub.style.getPropertyValue('--le-turn')||'0deg',side=d?-end:end,rest=side*(d?2.2:6.5);cut=true;if(!turn)pull(.01);
      stub.classList.remove('le-grip');node.classList.remove('is-open','is-back');node.classList.add('is-cut');stub.style.setProperty('--le-rest',rest+'deg');rough=true;trim();if(cutB)cutB.hidden=true;if(hint)hint.hidden=true;
      if(!fresh)return;if(!action)live.textContent=tr('Resguardo cortado. Es tu recuerdo: el local no recibe ningún aviso.');acts.querySelector('button:not([hidden])')?.focus?.({preventScroll:true});
      if(still.matches||!stub.animate)return;
      /* primero cede lo que falte del troquel; después, el papel cae solo */
      const to=root.getComputedStyle(stub),x=parseFloat(to.getPropertyValue('--le-dx'))||0,y=parseFloat(to.getPropertyValue('--le-dy'))||0,a=parseFloat(was)||0,b=side*(d?5.5:10),N=30,K=[];
      for(let i=0;i<=N;i++){const k=i/N;if(k<.3){const q=k/.3;K.push({offset:k,transform:`rotate(${(a+(b-a)*q*q).toFixed(2)}deg)`});continue}
        const q=(k-.3)/.7,f=drop(q);K.push({offset:k,transform:`translate(${(x*Math.min(1,q*1.7)).toFixed(1)}px,${(y*f).toFixed(1)}px) rotate(${(b+(rest-b)*q+side*Math.sin(q*9)*(1-q)*3.4).toFixed(2)}deg)`})}
      anims.push(stub.animate(K,{duration:1150,easing:'linear'}));
    }
    node.append(ticket,...(hint?[hint]:[]),when,note,acts,live);box.append(node);
    /* el nombre ocupa el ancho del papel, sea Ana o Maximiliano */
    const fit=()=>{pic.style.height='';const W=name.clientWidth,H=name.clientHeight;if(!W||!H)return;word.style.fontSize='100px';const w=word.offsetWidth||1;word.style.fontSize=Math.max(16,Math.floor(Math.min(H/1.2,W/w*100)*10)/10)+'px';/* un nombre largo sale más bajo: la tira de papel se ajusta */pic.style.height=Math.ceil(Math.min(H,Math.max(64,parseFloat(word.style.fontSize)*1.3)))+'px';trim()};
    let wide=0,later=0;const mide=()=>{if(node.clientWidth!==wide){wide=node.clientWidth;fit()}else if(!down()&&main.offsetHeight!==len)trim()},/* ajustar cambia el alto de lo mismo que se vigila: se hace en el fotograma siguiente, y así el navegador no avisa de un ajuste sin entregar */ ro=new root.ResizeObserver(()=>{root.cancelAnimationFrame(later);later=root.requestAnimationFrame(mide)});ro.observe(node);ro.observe(main);fit();doc.fonts?.ready?.then(fit);doc.fonts?.load?.(`400 80px ${TYPES[s.type].split(',')[0]}`).then(fit,()=>{});
    if(answered)sign(answered.booking);
    if(answered||(!action&&saved.cut&&(t.cut||t.past)))tear(false);party(false);
    if(!colour){const probe=new Image();probe.onload=()=>{node.dataset.lePhoto='1';if(memory.saw||still.matches||!full.animate)return;anims.push(full.animate([{opacity:1,transform:'scale(1.06)'},{opacity:1,transform:'none',offset:.45},{opacity:0,transform:'none'}],{duration:2100,easing:'cubic-bezier(.4,0,.2,1)'}),name.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:2100,easing:'cubic-bezier(.4,0,.2,1)'}))};
      probe.onerror=()=>{node.classList.add('no-photo');node.querySelector('.le-fine')?.remove()};probe.src=src}
    return {node,busy:()=>waiting,destroy(){disposed=true;root.cancelAnimationFrame(later);ro.disconnect();stopConfetti();anims.forEach(a=>a.cancel());node.remove()},state:()=>({...t,stamp:stamp.textContent,own,style:s,torn:cut,open:turn,waiting:!!waiting,party:!!saved.party})};
  }
  root.RestaurantEntrada={mount,read,ics,utc,style,readable,contrast:(hex,paper)=>contrast(rgb(hex),PAPERS[paper]),strips,HOUSE,PAPERS,TYPES:Object.keys(TYPES),EDGES,HIDE,FONTS};
})(window);
