/* La Entrada (28/12/2026, lote B) · tu reserva, impresa como la entrada de un espectáculo.
   · Papel de algodón, día, hora, personas y referencia. La foto de la sala se queda dentro de las letras del nombre.
   · Nunca dice más de lo que se sabe: pendiente es «sin confirmar»; una prueba es «prueba»; una reserva cancelada no tiene entrada.
   · El resguardo solo se corta el día de la reserva. Cortarlo es un recuerdo: no avisa a nadie.
   · «Es un cumpleaños» suelta confeti de papel. Solo se ve en este dispositivo, y se dice.
   · No sale nada del navegador: el archivo del calendario se crea aquí. Sin QR.
     RestaurantEntrada.mount(caja,{reservation:{ref,date,time,party,name,status,simulated},brand,photo:{src,own},tz,now}) → {destroy, state}
   Necesita momentos-cena-datos.js (fechas en la hora del restaurante). Ver docs/LA-CUERDA-Y-LA-ENTRADA.md */
(function(root){
  'use strict';
  if(root.RestaurantEntrada)return;
  const doc=root.document,D=()=>root.MomentosCenaDatos,txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const HOUSE={dia:'assets/immersive-visit/sala.webp',noche:'assets/biblioteca/momentos-oficio/sala-noche.webp'};
  const STATE={confirmed:'Confirmada',seated:'Confirmada',pending:'Sin confirmar',requested:'Sin confirmar'};

  /* ───────── cálculo puro ───────── */
  /* solo con lo que hace falta para no imprimir una entrada falsa */
  function read(r,now=new Date(),tz){
    const m=D(),c=m?.candle({date:r?.date,time:r?.time},now,tz),party=Math.trunc(Number(r?.party)),name=m?.name(r?.name,24)||'',ref=txt(r?.ref).slice(0,24);
    if(!c?.known||!Object.hasOwn(STATE,String(r?.status))||!ref||!(party>0&&party<1000))return null;
    const firm=r.status==='confirmed'||r.status==='seated',sim=r.simulated===true;
    return {ref,name,party,date:r.date,time:m.hhmm(m.mins(r.time)),day:m.longDate(r.date),firm,sim,stamp:sim?'Prueba':STATE[r.status],past:c.past,
      when:c.past?'Esta reserva ya pasó':c.text,people:`${party} ${party===1?'persona':'personas'}`,night:m.mins(r.time)>=1140,
      /* se corta el mismo día, y solo una reserva confirmada */
      cut:firm&&(r.status==='seated'||c.phase==='hoy'||c.phase==='ahora'),
      note:sim?'Es una prueba: no hay ninguna mesa reservada.':firm?'':'Todavía no es una reserva: el local tiene que confirmarla.'};
  }
  /* la hora del restaurante, en hora universal; también con el cambio de hora */
  function utc(date,time,tz){const m=D(),t=m.mins(time),want=Date.parse(date+'T00:00:00Z')+t*6e4;let g=want;for(let i=0;i<3;i++){const w=m.wall(new Date(g),tz);g+=want-(Date.parse(w.date+'T00:00:00Z')+w.min*6e4)}return new Date(g)}
  const esc=v=>txt(v).replace(/[\\;,]/g,c=>'\\'+c);
  /* las líneas de un calendario no pasan de 75 octetos, sin partir una letra */
  const fold=s=>{const e=new TextEncoder(),out=[];let cur='',n=0;for(const ch of s){const k=e.encode(ch).length;if(n+k>(out.length?74:75)){out.push(cur);cur='';n=0}cur+=ch;n+=k}out.push(cur);return out.join('\r\n ')};
  function ics(t,brand,tz,now=new Date()){
    const z=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),a=utc(t.date,t.time,tz),b=new Date(+a+72e5),place=txt(brand)||'el restaurante';
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Food Studio//La Entrada//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${t.ref.replace(/[^\w-]/g,'')}-${z(a)}@reserva`,`DTSTAMP:${z(now)}`,`DTSTART:${z(a)}`,`DTEND:${z(b)}`,
      `SUMMARY:${esc(`${t.sim?'PRUEBA · ':t.firm?'':'Sin confirmar · '}Mesa en ${place}`)}`,`DESCRIPTION:${esc(`${t.people}. Referencia ${t.ref}.${t.note?' '+t.note:''}`)}`,`LOCATION:${esc(place)}`,`STATUS:${t.firm&&!t.sim?'CONFIRMED':'TENTATIVE'}`,'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
  }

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
  function mount(box,{reservation,brand='',photo=null,tz,now=()=>new Date(),storage=null,trial=null,confirmation=null}={}){
    const t=read(reservation,now(),tz);if(!box||!t)return null;
    const still=root.matchMedia('(prefers-reduced-motion: reduce)'),place=txt(brand),src=photo?.src||HOUSE[t.night?'noche':'dia'],own=!!photo?.src&&photo.own===true;
    let store=storage;if(!store)try{store=root.localStorage}catch{store=null}
    const KEY='food-studio.entrada.'+t.ref;let saved={};try{const v=JSON.parse(store?.getItem(KEY)||'{}');if(v&&typeof v==='object')saved=v}catch{}
    const save=()=>{try{store?.setItem(KEY,JSON.stringify({cut:!!saved.cut,party:!!saved.party}))}catch{}};
    const id='le-'+(++uid),node=el('section','le');node.dataset.entrada=t.sim?'prueba':t.firm?'confirmada':'pendiente';node.setAttribute('aria-labelledby',id);
    const ticket=el('div','le-ticket'),main=el('div','le-main'),stub=el('div','le-stub'),head=el('div','le-head');
    const h=el('h2','le-place',place||'Tu mesa');h.id=id;const stamp=el('p','le-stamp',t.stamp);head.append(h,stamp);
    /* la foto llena la entrada y se queda dentro del nombre: las dos capas comparten encuadre */
    const pic=el('div','le-pic'),name=el('p','le-name'),word=el('span','',t.name||t.time);pic.style.setProperty('--le-photo',`url("${String(src).replace(/["\\\n]/g,encodeURIComponent)}")`);const full=el('div','le-full');full.setAttribute('aria-hidden','true');name.append(word);pic.append(full,name);
    const rows=el('dl','le-rows');for(const [k,v] of [['Día',t.day],['Hora',t.time],['Mesa para',t.people],['A nombre de',t.name],['Referencia',t.ref]])if(v){const g=el('div');g.append(el('dt','',k),el('dd','',v));rows.append(g)}
    main.append(head,pic,rows);if(!own)main.append(el('p','le-fine','Imagen orientativa: no es una foto del local.'));
    stub.append(el('p','le-stub-time',t.time),el('p','le-stub-day',t.day),el('p','le-stub-ref',t.ref));stub.setAttribute('aria-hidden','true');
    ticket.append(main,stub);const when=el('p','le-when',t.when),note=el('p','le-note',t.note);note.hidden=!t.note;
    const acts=el('div','le-acts'),live=el('p','le-live');live.setAttribute('role','status');
    const btn=(label,fn,main)=>{const b=el('button',main?'le-btn is-main':'le-btn',label);b.type='button';b.addEventListener('click',fn);acts.append(b);return b};
    let anims=[],stopConfetti=()=>{};
    if(!t.past)btn('Añadir al calendario',()=>{const u=URL.createObjectURL(new Blob([ics(t,place,tz,now())],{type:'text/calendar;charset=utf-8'})),a=el('a');a.href=u;a.download=`reserva-${t.date}.ics`;a.hidden=true;doc.body.append(a);a.click();a.remove();root.setTimeout(()=>URL.revokeObjectURL(u),4000);live.textContent='Archivo de calendario creado en tu dispositivo.'});
    // Contrato de ensayo. Nunca decide el estado de una reserva real.
    const remote=!t.sim&&confirmation&&confirmation.ref===t.ref&&!t.past;
    const action=remote?confirmation:trial;
    const demo=t.sim&&!t.past&&reservation.status==='pending'&&typeof trial?.send==='function';
    const en=action?.lang==='en',say=(es,eng)=>en?eng:es;
    const fullBooking=(action?.ack||action?.mode)==='booking';
    const available=demo||(remote&&!action.ack&&reservation.status==='pending');
    const answered=remote&&(action.ack||reservation.status==='confirmed');
    const attendance=say('Vendrás',"You're coming");
    if(answered){
      stamp.textContent=reservation.status==='confirmed'?say('Confirmada','Confirmed'):attendance;
      if(!t.firm)note.textContent=say('El local debe confirmar tu mesa.','The restaurant still needs to confirm your table.');
    }
    const label=fullBooking?say('Cortar y confirmar reserva','Tear to confirm booking'):say('Cortar y confirmar asistencia','Tear to confirm attendance');
    let waiting=false,disposed=false;
    const cutB=available?btn(label,submit,true):!answered&&t.cut?btn('Cortar el resguardo',()=>tear(true),true):null;
    async function submit(){
      if(waiting||disposed||cutB.hidden)return;
      waiting=true;cutB.disabled=true;node.classList.add('is-sending');
      live.textContent=say('Esperando respuesta…','Waiting for reply…');
      try{
        const result=await action.send();
        if(disposed)return;
        if(!result?.ok||result.ref!==t.ref||result.status!==(fullBooking?'confirmed':'attending'))throw Error();
        const message=fullBooking?say('Confirmada','Confirmed'):say('Vendrás',"You're coming");
        stamp.textContent=demo?say('Prueba','Test')+' · '+message:message;
        if(remote&&fullBooking){note.hidden=true;node.dataset.entrada='confirmada'}
        live.textContent=stamp.textContent;
        tear(true);
      }catch{
        live.textContent=say('No se pudo confirmar. Vuelve a intentarlo.','Could not confirm. Try again.');
        cutB.disabled=false;cutB.focus({preventScroll:true});
      }finally{waiting=false;node.classList.remove('is-sending')}
    }
    if(available){
      stub.classList.add('le-grip');
      let start=null;
      stub.onpointerdown=e=>{
        if(e.button||waiting||cutB.hidden)return;
        start=[e.clientX,e.clientY];stub.setPointerCapture(e.pointerId);
      };
      stub.onpointercancel=()=>{start=null};
      stub.onpointerup=e=>{
        if(!start)return;
        const x=Math.abs(e.clientX-start[0]),y=Math.abs(e.clientY-start[1]);
        start=null;
        const along=getComputedStyle(ticket).flexDirection==='column'?x:y;
        if(Math.max(x,y)<7||along>=36)submit();
      };
    }
    const joy=t.past?null:btn('Es un cumpleaños',()=>{saved.party=!saved.party;save();party(true)});
    function party(fresh){if(!joy)return;joy.setAttribute('aria-pressed',saved.party?'true':'false');node.classList.toggle('is-party',!!saved.party);stopConfetti();stopConfetti=()=>{};
      if(!fresh)return;live.textContent=saved.party?'¡Feliz cumpleaños! Esto solo se ve aquí: si quieres que el local lo sepa, díselo.':'';if(saved.party&&!still.matches)stopConfetti=confetti(node)}
    function tear(fresh){
      if(!action){saved.cut=true;save()}stub.classList.remove('le-grip');node.classList.add('is-cut');if(cutB)cutB.hidden=true;
      if(!fresh)return;if(!action)live.textContent='Resguardo cortado. Es tu recuerdo: el local no recibe ningún aviso.';(joy||acts.firstChild)?.focus?.({preventScroll:true});
      if(still.matches||!stub.animate)return;const down=root.getComputedStyle(ticket).flexDirection==='column';
      /* cede por una punta, se abre y acaba suelto, un poco torcido */
      anims.push(stub.animate(down?[{transform:'none',transformOrigin:'0 0'},{transform:'rotate(2.2deg)',transformOrigin:'0 0',offset:.38,easing:'cubic-bezier(.3,0,.2,1)'},{transform:'rotate(5deg) translateY(10px)',transformOrigin:'0 0',offset:.62},{transform:getComputedStyle(stub).transform,transformOrigin:'0 0'}]
        :[{transform:'none',transformOrigin:'0 100%'},{transform:'rotate(3deg)',transformOrigin:'0 100%',offset:.38,easing:'cubic-bezier(.3,0,.2,1)'},{transform:'rotate(7deg) translateX(12px)',transformOrigin:'0 100%',offset:.62},{transform:getComputedStyle(stub).transform,transformOrigin:'0 100%'}],{duration:900,easing:'cubic-bezier(.5,0,.3,1)'}));
    }
    node.append(ticket,when,note,acts,live);box.append(node);
    /* el nombre ocupa el ancho del papel, sea Ana o Maximiliano */
    const fit=()=>{pic.style.height='';const W=name.clientWidth,H=name.clientHeight;if(!W||!H)return;word.style.fontSize='100px';const w=word.offsetWidth||1;word.style.fontSize=Math.max(16,Math.floor(Math.min(H/1.2,W/w*100)*10)/10)+'px';/* un nombre largo sale más bajo: la tira de papel se ajusta */pic.style.height=Math.ceil(Math.min(H,Math.max(64,parseFloat(word.style.fontSize)*1.3)))+'px'};
    let wide=0;const ro=new root.ResizeObserver(()=>{if(node.clientWidth!==wide){wide=node.clientWidth;fit()}});ro.observe(node);fit();doc.fonts?.ready?.then(fit);doc.fonts?.load?.('400 80px Anton').then(fit,()=>{});
    if(answered||(!action&&saved.cut&&(t.cut||t.past)))tear(false);party(false);
    const probe=new Image();probe.onload=()=>{node.dataset.lePhoto='1';if(still.matches||!full.animate)return;anims.push(full.animate([{opacity:1,transform:'scale(1.06)'},{opacity:1,transform:'none',offset:.45},{opacity:0,transform:'none'}],{duration:2100,easing:'cubic-bezier(.4,0,.2,1)'}),name.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:2100,easing:'cubic-bezier(.4,0,.2,1)'}))};
    probe.onerror=()=>{node.classList.add('no-photo');node.querySelector('.le-fine')?.remove()};probe.src=src;
    return {node,destroy(){disposed=true;ro.disconnect();stopConfetti();anims.forEach(a=>a.cancel());node.remove()},state:()=>({...t,own,torn:node.classList.contains('is-cut'),party:!!saved.party})};
  }
  root.RestaurantEntrada={mount,read,ics,utc,HOUSE};
})(window);
