/* Momentos · lote 7, ensayo «Un Solo Mantel» (28/12/2026) · lo que se ve en cada móvil.
   Dos móviles se juntan y el mantel es uno. Los platos pasan de una pantalla a otra con la mano.
   MomentosMantel.movil(raíz, opciones) → {set, mesa, state, destroy}. Necesita momentos-mantel-datos.js (las reglas).
   · Cada plato es un botón: con el dedo, con el ratón y con el teclado se hace lo mismo.
   · Nada se envía: al cerrar, el pedido se enseña y ya está.
   · El canal es de ensayo: une ventanas del MISMO navegador. Para dos móviles de verdad hace falta un servicio en directo.
   DORMIDO: ver docs/MOMENTOS-LOTE-7.md. */
(function(root){
  'use strict';
  const doc=root.document,D=root.MomentosMantelDatos,PHONE=root.MomentosMantel={};
  const el=(t,c,x)=>{const n=doc.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n},calm=()=>root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',f);return b};

  /* ───────── Canal de ensayo, con la red que se pida ───────── */
  const NET={buena:{ms:12,var:14,loss:0,twice:0},floja:{ms:140,var:420,loss:.18,twice:.12},cortada:null};
  PHONE.canal=function(code){
    const bc=new root.BroadcastChannel('mantel-'+code),wait=new Set();let net=NET.buena,on=()=>{};
    bc.onmessage=e=>{if(net)on(e.data)};
    const go=m=>{const t=setTimeout(()=>{wait.delete(t);if(net)bc.postMessage(m)},net.ms+Math.random()*net.var);wait.add(t)};
    return {on:f=>{on=f},red(k){net=NET[k]===undefined?NET.buena:NET[k];if(!net){wait.forEach(clearTimeout);wait.clear()}return !!net},
      send(m){if(!net)return;if(m.t==='adios'){bc.postMessage(m);return}/* quien se va no puede esperar */if(Math.random()>=net.loss)go(m);if(Math.random()<net.twice)go(m)},close(){wait.forEach(clearTimeout);bc.close()}};
  };

  PHONE.movil=function(host,o){
    const ac=new AbortController(),sg={signal:ac.signal},ch=o.channel,plates=new Map();
    let axis=o.axis||'x',gap=o.gap||0,cloth=o.cloth||'noche',joined=!!o.joined,netOk=true,raf=0,drag=null,sheet='',ficha='',back=null,settled=false,told=0,ox=null,oy=0,W=host.clientWidth,H=host.clientHeight;
    const mesa=D.mesa({code:o.code,id:o.id,name:o.name,seat:o.seat,W,H,axis,gap,dishes:o.dishes,now:Date.now(),online:joined,send:m=>ch.send(m)}),name=mesa.me.n;
    host.classList.add('mm');host.dataset.seat=o.seat;
    const bg=el('div','mm-mantel'),glow=el('div','mm-luz'),vela=el('div','mm-vela'),v0=el('img'),v1=el('img'),world=el('div','mm-platos'),tags=el('div','mm-tags'),top=el('header','mm-alto'),who=el('p','mm-quien',o.table?`${o.table}, ${name}`:name),con=el('p','mm-con'),bar=el('nav','mm-bar'),say=el('p','mm-dice'),veil=el('div','mm-velo'),hoja=el('section','mm-hoja');
    bg.setAttribute('aria-hidden','true');glow.setAttribute('aria-hidden','true');vela.setAttribute('aria-hidden','true');for(const [i,s] of [[v0,o.media.off],[v1,o.media.on]]){i.alt='';i.src=s;i.draggable=false;vela.append(i)}
    say.setAttribute('role','status');world.setAttribute('role','group');world.setAttribute('aria-label','Platos en la mesa');bar.setAttribute('aria-label','Mesa');hoja.setAttribute('role','dialog');hoja.setAttribute('aria-modal','true');hoja.hidden=veil.hidden=true;
    const bCarta=btn('mm-b','Carta',()=>open('carta',bCarta)),bPed=btn('mm-b mm-b1','',()=>open('pedido',bPed));bCarta.setAttribute('aria-haspopup','dialog');bPed.setAttribute('aria-haspopup','dialog');
    top.append(who,con);bar.append(bCarta,bPed);tags.setAttribute('aria-hidden','true');host.append(bg,glow,vela,world,tags,top,bar,say,veil,hoja);veil.addEventListener('click',()=>shut());
    let sayT=0;const tell=t=>{say.textContent='';say.classList.add('on');requestAnimationFrame(()=>{say.textContent=t});clearTimeout(sayT);sayT=setTimeout(()=>say.classList.remove('on'),3600)};
    const other=()=>mesa.peers()[0]?.n||'el otro móvil';
    const frame=()=>mesa.frames().find(f=>f.id===mesa.me.id),nice=z=>z==='centro'?'para compartir':z===mesa.me.id?'para ti':`para ${mesa.peers().find(p=>p.id===z)?.n||'el otro móvil'}`;

    /* ───────── El mantel: una sola tela para todos los móviles ───────── */
    function ground(first){
      const fr=mesa.frames(),me=frame(),n=Math.max(2,fr.length),im=o.media.cloth[cloth]||o.media.cloth.noche,X=axis==='x';
      const tw=X?n*W+(n-1)*gap:W,th=X?H:n*H+(n-1)*gap,s=Math.max(tw/1920,th/1280),w=1920*s,h=1280*s,a=fr[0],z=fr[fr.length-1],cx=(a.x+z.x+z.w)/2,cy=(a.y+z.y+z.h)/2;
      bg.style.backgroundImage=`url("${im}")`;bg.style.width=w+'px';bg.style.height=h+'px';bg.style.transform=`translate3d(${cx-w/2-me.x}px,${cy-h/2-me.y}px,0)`;
      const c=mesa.candle(),lit=fr.length>1;vela.style.width=c.r*2+'px';vela.style.transform=glow.style.transform=`translate3d(${c.x-me.x}px,${c.y-me.y}px,0)`;host.dataset.lit=lit?'1':'0';host.dataset.cloth=cloth;
      if(first){host.classList.add('mm-quieto');void host.offsetWidth;host.classList.remove('mm-quieto')}
    }

    /* ───────── Los platos ───────── */
    function make(i){
      const b=el('button','mm-plato'),im=el('img'),tag=el('span','mm-tag');b.type='button';b.dataset.id=i.id;im.alt='';im.draggable=false;im.src=i.dish.src;b.append(im);world.append(b);tags.append(tag);
      const p={id:i.id,b,tag,x:i.x,y:i.y,tx:i.x,ty:i.y,tw:0,th:0,label:'',i};plates.set(i.id,p);
      b.addEventListener('pointerdown',e=>{if(e.button||drag)return;const q=mesa.all().find(k=>k.id===i.id);if(!q)return;drag={id:i.id,p,pid:e.pointerId,x0:e.clientX,y0:e.clientY,ox:q.x-e.clientX,oy:q.y-e.clientY,on:false,log:[[e.timeStamp,e.clientX,e.clientY]],sent:0};try{b.setPointerCapture(e.pointerId)}catch{}},sg);
      b.addEventListener('pointermove',e=>{const d=drag;if(!d||d.id!==i.id||d.pid!==e.pointerId)return;
        if(!d.on){if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<7)return;const no=mesa.grab(d.id);if(no){drag=null;p.skip=true;refuse(no,p.i);return}d.on=true;b.classList.add('mm-mio')}
        d.log.push([e.timeStamp,e.clientX,e.clientY]);if(d.log.length>8)d.log.shift();const f=frame(),q=D.hold(e.clientX+d.ox,e.clientY+d.oy,mesa.radius(),mesa.frames(),axis);p.x=p.tx=q.x;p.y=p.ty=q.y;paint(p,f);if(e.timeStamp-d.sent>32){d.sent=e.timeStamp;mesa.drag(d.id,q.x,q.y)}},sg);
      const end=e=>{const d=drag;if(!d||d.id!==i.id||d.pid!==e.pointerId)return;drag=null;b.classList.remove('mm-mio');if(!d.on)return;p.skip=true;setTimeout(()=>{p.skip=false},60);
        const now=e.timeStamp,l=d.log.filter(q=>now-q[0]<110),a=l[0]||[now,e.clientX,e.clientY],dt=Math.max(16,now-a[0]),go=e.type==='pointerup';mesa.drop(d.id,p.x,p.y,go?(e.clientX-a[1])/dt:0,go?(e.clientY-a[2])/dt:0);const q=mesa.all().find(k=>k.id===d.id);if(q&&q.zone!==d.zone)tell(`${q.dish.name}, ${nice(q.zone)}`)};
      b.addEventListener('pointerup',end,sg);b.addEventListener('pointercancel',end,sg);
      b.addEventListener('click',e=>{if(p.skip){p.skip=false;e.preventDefault();return}open('ficha',b,i.id)},sg);
      b.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if(k){e.preventDefault();const s=e.shiftKey?90:28,no=mesa.nudge(i.id,k[0]*s,k[1]*s);if(no)return refuse(no,p.i);const q=mesa.all().find(x=>x.id===i.id);tell(`${q.dish.name}, ${nice(q.zone)}`);if(b.style.visibility==='hidden')bCarta.focus()}
        else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();quit(i.id)}},sg);
      return p;
    }
    function refuse(no,i){tell(no==='cerrado'?'El pedido ya está cerrado.':no==='ocupado'?`${i.dish.name} lo tiene ${mesa.peers().find(p=>p.id===i.held)?.n||'otra persona'}.`:no==='lleno'?'En esta mesa ya no cabe otro plato.':'Ese plato ya no está en la mesa.')}
    function quit(id){const q=mesa.all().find(x=>x.id===id),no=mesa.remove(id);if(no)return refuse(no,q||{dish:{name:'El plato'}});tell(`${q.dish.name}, fuera de la mesa`);bCarta.focus()}
    /* la etiqueta siempre se lee entera: si el plato está entre dos pantallas, se arrima a la parte que se ve */
    function paint(p,f){
      const r=p.r,x=p.x-f.x,y=p.y-f.y,seen=x>-r+8&&x<W+r-8&&y>-r+8&&y<H+r-8;p.b.style.visibility=p.tag.style.visibility=seen?'':'hidden';p.b.style.transform=`translate3d(${x-r}px,${y-r}px,0)`;if(!seen)return;
      const tx=Math.min(Math.max(x,p.tw/2+6),W-p.tw/2-6),floor=axis==='y'?(f.b?H-f.b:H):H-f.b,up=p.i.zone==='centro'&&(axis==='x'||y>H/2),ty=up?Math.max(4,y-r*.93-p.th):Math.min(y+r*.93,floor-p.th-4);p.tag.style.transform=`translate3d(${tx-p.tw/2}px,${ty}px,0)`;
    }
    function step(){raf=0;const f=frame();let go=false;for(const p of plates.values()){if(drag?.on&&drag.id===p.id)continue;const dx=p.tx-p.x,dy=p.ty-p.y;if(Math.abs(dx)+Math.abs(dy)>.4){p.x+=dx*.2;p.y+=dy*.2;go=true}else{p.x=p.tx;p.y=p.ty}paint(p,f)}if(go)raf=requestAnimationFrame(step);host.dataset.moving=go?'1':'0'}
    function draw(jump){
      const f=frame();/* si este móvil cambia de sitio en la mesa común, sus platos no se mueven de donde se ven */
      if(ox!==null&&(ox!==f.x||oy!==f.y)){const dx=f.x-ox,dy=f.y-oy;for(const p of plates.values()){p.x+=dx;p.y+=dy}if(drag){drag.ox+=dx;drag.oy+=dy}}ox=f.x;oy=f.y;
      const l=mesa.all(),seen=new Set(l.map(i=>i.id)),compact=axis==='y';host.dataset.eje=axis;
      for(const [id,p] of plates)if(!seen.has(id)){if(doc.activeElement===p.b)bCarta.focus();p.b.remove();p.tag.remove();plates.delete(id);if(drag?.id===id)drag=null}
      for(const i of l){const p=plates.get(i.id)||make(i);p.i=i;p.r=i.r;p.tx=i.x;p.ty=i.y;if(drag?.on&&drag.id===i.id){p.tx=p.x;p.ty=p.y}else if(jump||calm()){p.x=i.x;p.y=i.y}
        p.b.style.width=p.b.style.height=i.r*2+'px';const by=i.held&&i.held!==mesa.me.id?mesa.peers().find(q=>q.id===i.held)?.n:'',label=by?`${by} lo mueve`:i.out?'Fuera del pedido':i.zone==='centro'?'Para compartir':i.dish.name;
        p.b.classList.toggle('mm-alza',!!i.held);p.tag.classList.toggle('mm-centro',i.zone==='centro'&&!i.out);p.tag.classList.toggle('mm-fuera',i.out);p.b.classList.toggle('mm-fuera',i.out);
        if(label!==p.label||p.wide!==W){p.label=label;p.wide=W;p.tag.textContent=label;p.tag.style.maxWidth=W-12+'px';p.tw=p.tag.offsetWidth;p.th=p.tag.offsetHeight}
        const aria=`${i.dish.name}, ${D.money(i.dish.cents)}, ${nice(i.zone)}${by?`, lo mueve ${by}`:''}`;if(p.b.getAttribute('aria-label')!==aria)p.b.setAttribute('aria-label',aria)}
      if(!raf)raf=requestAnimationFrame(step);
      const n=mesa.closed()?mesa.closed().l.length:l.length,peers=mesa.peers(),miss=mesa.missing();
      bPed.textContent=mesa.closed()?`Pedido cerrado, ${D.money(mesa.total())}`:n?`Pedido, ${D.money(mesa.total())}`:'Pedido';bPed.dataset.n=n;bPed.classList.toggle('mm-hecho',!!mesa.closed());
      con.textContent=!netOk&&joined?'Sin conexión':miss.length?`Esperando a ${miss[0]}`:peers.length?`Con ${peers.map(p=>p.n).join(' y ')}`:'Solo este móvil';con.dataset.k=!netOk&&joined||miss.length?'mal':peers.length?'bien':'';host.dataset.compact=compact?'1':'0';
      if(sheet==='pedido'||sheet==='ficha')fill();
    }

    /* ───────── Hojas: carta, ficha y pedido ───────── */
    function open(k,from,id=''){sheet=k;ficha=id;back=from||null;hoja.hidden=veil.hidden=false;fill(true);hoja.scrollTop=0;hoja.querySelector('h2').focus({preventScroll:true})}
    function shut(){if(!sheet)return;sheet='';hoja.hidden=veil.hidden=true;const b=back&&back.isConnected&&back.style.visibility!=='hidden'?back:bCarta;back=null;b.focus({preventScroll:true})}
    hoja.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();shut();return}if(e.key!=='Tab')return;const l=[...hoja.querySelectorAll('button:not([disabled])')];if(!l.length)return;const a=l[0],z=l[l.length-1],c=doc.activeElement;if(e.shiftKey&&(c===a||c.tagName==='H2')){e.preventDefault();z.focus()}else if(!e.shiftKey&&c===z){e.preventDefault();a.focus()}},sg);
    let last='';
    function fill(force){
      const key=JSON.stringify([sheet,ficha,mesa.digest(),mesa.isReady(),mesa.waiting(),mesa.theyReady(),mesa.closed()?.k,netOk,joined,mesa.missing(),ficha?mesa.all().find(i=>i.id===ficha):0]);if(!force&&key===last)return;last=key;
      const at=[...hoja.querySelectorAll('button')].indexOf(doc.activeElement),hd=el('div','mm-cab'),h=el('h2','',''),x=btn('mm-x','Cerrar',shut);h.tabIndex=-1;hd.append(h,x);const out=[hd];
      if(sheet==='carta'){h.textContent='Carta';const ul=el('ul','mm-carta');for(const d of mesa.dishes.values()){const li=el('li'),im=el('img'),t=el('div'),b=btn('mm-pon','Poner en la mesa',()=>{const no=mesa.add(d.id);if(no){refuse(no,{dish:d});shut();return}shut();tell(`${d.name}, en la mesa`)});im.alt='';im.src=d.src;b.setAttribute('aria-label',`Poner ${d.name} en la mesa`);b.disabled=!!mesa.closed();t.append(el('strong','',d.name),el('span','',D.money(d.cents)));li.append(im,t,b);ul.append(li)}out.push(ul)}
      if(sheet==='ficha'){const i=mesa.all().find(q=>q.id===ficha);if(!i){shut();return}h.textContent=i.dish.name;const act=el('div','mm-acc'),mv=(t,z)=>btn('mm-pon',t,()=>{const no=mesa.move(i.id,z);shut();no?refuse(no,i):tell(`${i.dish.name}, ${nice(z)}`)});
        out.push(el('p','mm-precio',D.money(i.dish.cents)),el('p','mm-nota',`Ahora está ${nice(i.zone)}.`),el('p','mm-nota',i.dish.allergens?`Alérgenos (DEMO): ${i.dish.allergens}. Confírmalos siempre con sala.`:'Alérgenos sin confirmar. Pregunta en sala.'));
        if(!mesa.closed()){if(i.zone!==mesa.me.id)act.append(mv('Traer a mi móvil',mesa.me.id));for(const p of mesa.peers())if(i.zone!==p.id)act.append(mv(`Pasar a ${p.n}`,p.id));if(mesa.peers().length&&i.zone!=='centro')act.append(mv('Poner al centro','centro'));act.append(btn('mm-pon mm-quita','Quitar de la mesa',()=>{shut();quit(i.id)}));out.push(act)}}
      if(sheet==='pedido'){
        const c=mesa.closed(),g=mesa.ticket();h.textContent=c?'Pedido cerrado':'Pedido';if(c)out.push(el('p','mm-nota','Un solo pedido para toda la mesa. Ensayo: no se envía nada.'));
        if(!g.length)out.push(el('p','mm-nota','La mesa está vacía. Abre la carta y pon el primer plato.'));
        for(const s of g){const b=el('div','mm-grupo'),ul=el('ul');b.append(el('h3','',s.title),ul);for(const l of s.lines){const li=el('li');li.append(el('span','',(l.n>1?l.n+' × ':'')+l.dish.name),el('span','',D.money(l.dish.cents*l.n)));ul.append(li)}out.push(b)}
        if(g.length){const t=el('p','mm-total');t.append(el('span','','Total'),el('span','',D.money(mesa.total())));out.push(t)}
        if(!c&&g.length){const act=el('div','mm-acc'),miss=mesa.missing(),they=mesa.theyReady();
          if(!joined)out.push(el('p','mm-nota','Junta los móviles para cerrar un solo pedido entre los dos.'));
          else if(!netOk)out.push(el('p','mm-nota','Sin conexión. Tus platos siguen aquí; el pedido se cierra cuando vuelva.'));
          else if(miss.length)out.push(el('p','mm-nota',`${miss[0]} no responde. El pedido espera a que vuelva.`));
          else if(mesa.isReady()){out.push(el('p','mm-nota',`Tu parte está lista. Falta ${mesa.waiting().join(' y ')||'un momento'}.`));act.append(btn('mm-pon','Cambiar algo',()=>{mesa.ready(false);shut()}))}
          else{if(they.length)out.push(el('p','mm-nota',`${they[0]} ya está listo con esta mesa.`));act.append(btn('mm-pon mm-listo','Estoy listo',()=>{const no=mesa.ready();if(no==='ocupado')tell('Hay un plato en el aire. Espera a que lo suelten.');fill(true)}))}
          if(act.children.length)out.push(act)}}
      hoja.setAttribute('aria-label',h.textContent);hoja.dataset.k=sheet;hoja.replaceChildren(...out);if(!force&&at>=0){const l=hoja.querySelectorAll('button');(l[Math.min(at,l.length-1)]||h).focus({preventScroll:true})}
    }

    mesa.on((why,x)=>{
      if(why==='mesa'){ground();if(mesa.peers().length&&!told){told=1;tell(`${other()} está en la mesa`)}if(!mesa.peers().length)told=0}
      if(why==='me-lo-quitan'){const p=plates.get(x.id);if(drag?.id===x.id){drag=null;p?.b.classList.remove('mm-mio');if(p){p.skip=true;setTimeout(()=>{p.skip=false},60)}}tell(`${x.by||'Otra persona'} lo cogió antes.`)}
      if(why==='cambio-tras-listo')tell('La mesa ha cambiado. Revisa y vuelve a decir que estás listo.');
      if(why==='cerrado'){tell('Pedido cerrado. Uno para toda la mesa.');if(sheet&&sheet!=='pedido')shut();host.dataset.cerrado='1'}
      draw();
    });
    ch.on(m=>mesa.receive(m));const beat=setInterval(()=>mesa.tick(Date.now()),250);
    /* el navegador no debe desplazar la mesa para enseñar un plato que asoma */host.addEventListener('scroll',()=>{host.scrollLeft=host.scrollTop=0},sg);
    const ro=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(w===W&&h===H||w<80||h<80)return;W=w;H=h;mesa.resize(W,H,axis,gap);ground(true);draw(true)});ro.observe(host);
    root.addEventListener('pagehide',()=>{if(joined&&netOk)mesa.bye()},sg);
    const api={mesa,ready:Promise.all([v0,v1].map(i=>i.decode?.().catch(()=>{}))),
      set(s){if(s.axis||s.gap!==undefined){axis=s.axis||axis;gap=s.gap??gap;mesa.resize(W,H,axis,gap);ground(true);draw(true)}if(s.cloth){cloth=s.cloth;ground()}
        const was=joined&&netOk;if(s.red)netOk=ch.red(s.red);if(s.joined!==undefined){const leave=joined&&!s.joined;joined=s.joined;if(leave)mesa.connect(false,true)}mesa.connect(joined&&netOk);if(was&&joined&&!netOk)tell('Sin conexión. Tus platos siguen aquí.');draw()},
      state:()=>({w:W,h:H,axis,gap,joined,netOk,frame:frame(),peers:mesa.peers().map(p=>p.n),missing:mesa.missing(),closed:mesa.closed(),ready:mesa.isReady(),total:mesa.total(),r:mesa.radius(),sheet,items:mesa.all().map(i=>({id:i.id,dish:i.dish.id,x:i.x,y:i.y,zone:i.zone,held:i.held,out:i.out})),moving:host.dataset.moving==='1'}),
      destroy(){ac.abort();clearInterval(beat);clearTimeout(sayT);cancelAnimationFrame(raf);ro.disconnect();ch.close();host.replaceChildren()}};
    (o.start||[]).forEach(([d,x,y])=>mesa.add(d,mesa.me.id,[x,y]));ground(true);draw(true);return api;
  };
})(window);
