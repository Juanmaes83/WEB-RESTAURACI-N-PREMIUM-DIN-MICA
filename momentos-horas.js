/* Momentos · lote 4 «Las horas y los grupos» (27/12/2026): Las Horas de la Casa, Tirón de Mantel y ¿Cuántos Sois?
   Momentos.horas|mantel|cuantos(sección, opciones) → {ready,state,destroy,…}. Necesita momentos-datos.js, momentos.js,
   momentos-cena(-datos).js y momentos-horas-datos.js. Mismas reglas que los lotes anteriores:
   · Hora, platos, precios, salas y menús salen del local y son HTML: se leen y se pulsan sin fotos, sin WebGL y sin movimiento.
   · Nada secuestra el scroll: el reloj se coge por la esfera y el mantel se tira de lado; lo demás deja pasar el dedo.
   · Todo lo que se arrastra tiene su botón o su deslizador para teclado y lector de pantalla.
   · Nada se envía desde aquí: los botones llaman a opciones.action(tipo,datos) y la página decide.
   DORMIDO: ver docs/MOMENTOS-LOTE-4.md. */
(function(root){
  'use strict';
  const doc=root.document,M=root.Momentos,H=root.MomentosHorasDatos,{clamp,mix,smooth,rand,el,img,cv,calm,cover,fit,button,clock,quad,framing}=M._kit;
  const buzz=ms=>{try{if(root.navigator.userActivation?.hasBeenActive)root.navigator.vibrate?.(ms)}catch{}};
  const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  const pic=(src,cls)=>{const i=el('img',cls);i.src=src;i.alt='';i.draggable=false;i.decoding='sync';return i};
  /* lista de verdad: las fotos sueltas (agujas, platos) descargadas y decodificadas, para que no aparezcan tarde */
  const drawn=l=>Promise.all(l.filter(Boolean).map(i=>i.decode().catch(()=>{})));
  /* en vertical el texto va debajo de la escena: se reserva el alto del más largo, para que al cambiar no salte la página (Safari no lo compensa) ni se mueva el botón */
  function level(side,fill,draw,list,sig){
    let max=0,busy=false;
    const fit=()=>{if(busy)return;fill.style.minHeight='';if(!max)return;for(let i=0;i<2;i++){const d=max-side.offsetHeight;if(d>0)fill.style.minHeight=fill.offsetHeight+d+'px'}};
    const measure=()=>{busy=true;fill.style.minHeight='';max=0;if(root.matchMedia('(max-aspect-ratio:105/100)').matches){for(const v of list()){draw(v);max=Math.max(max,side.offsetHeight)}draw()}busy=false;fit()};
    doc.fonts?.addEventListener?.('loadingdone',measure,sig);
    return {fit,measure,busy:()=>busy};
  }
  const again=(n,cls)=>{n.classList.remove(cls);void n.offsetWidth;n.classList.add(cls)};
  /* platos con su precio y, debajo, los alérgenos tal como los escribió el local */
  function dishList(list,sample){
    const ul=el('ul','mo-platitos'),box=doc.createDocumentFragment();
    for(const d of list||[]){const li=el('li'),a=el('span','',d.name);li.append(a);if(d.price)li.append(el('span','mo-pr',d.price));ul.append(li)}
    box.append(ul);const det=el('details','mo-al'),s=el('summary','','Alérgenos');det.append(s);
    for(const d of list||[])det.append(el('p','',`${d.name}: ${d.allergens||'pregunta en sala'}.`));
    if((list||[]).length)box.append(det);if(sample)box.append(el('p','mo-src',sample));return box;
  }

  /* o.can: qué ofrece de verdad la web (reserva, carta). Sin la lista, las dos cosas, como en la página de ensayo */
  const can=(o,k)=>!o.can||o.can.includes(k);

  /* ══════════════════════════ 12 · LAS HORAS DE LA CASA ══════════════════════════
     El reloj de la pared, en grande. Se mueve la aguja y el día pasa por el local: cambia la luz que entra, lo que hay
     en la mesa, los platos y las mesas libres de esa hora. */
  const FS_HOURS=`uniform sampler2D uA,uB;uniform vec2 uCov,uFoc;uniform float uM,uT,uNight;${NOISE}
    void main(){vec2 u=uFoc+(v-.5)*uCov;
      /* la luz entra por la izquierda y cruza la pared */
      float th=u.x*.62+u.y*.16+no(u*vec2(5.,3.))*.22;float k=smoothstep(th-.26,th+.26,uM*1.52-.26);
      vec3 a=texture2D(uA,u).rgb,b=texture2D(uB,u).rgb;vec3 col=mix(a,b,k);
      float fl=no(vec2(uT*2.9,2.))*.6+no(vec2(uT*7.1,9.))*.4-.5;col*=1.+fl*.13*uNight*smoothstep(.2,.8,u.y);
      gl_FragColor=vec4(col,1.);}`;
  function horas(section,o={}){
    const ac=new AbortController(),still=calm(),ms=H.moments(o.moments),sig={signal:ac.signal};
    section.classList.add('mo-horas');
    const photo=el('div','mo-h-foto'),c=el('canvas'),handsBox=el('div','mo-agujas'),hh=pic(o.media.hour,'mo-aguja'),mh=pic(o.media.minute,'mo-aguja'),dial=el('div','mo-esfera'),hint=el('p','mo-gira','Mueve la aguja');
    c.setAttribute('aria-hidden','true');handsBox.setAttribute('aria-hidden','true');handsBox.append(hh,mh);
    dial.tabIndex=0;dial.setAttribute('role','slider');dial.setAttribute('aria-label','Hora del día');
    const side=el('div','mo-h-lado'),time=el('p','mo-h-hora'),title=el(o.level||'h2','mo-h mo-h-que',o.heading||'Las horas de la casa'),say=el('p','mo-h-dicho'),body=el('div','mo-h-cuerpo'),tables=el('p','mo-h-mesas'),cta=el('div','mo-cta'),tabs=el('div','mo-h-ratos'),live=el('p','mo-sr');
    live.setAttribute('role','status');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Momentos del día');
    side.append(time,title,say,body,tables,cta);photo.append(c,handsBox,dial,hint);section.replaceChildren(photo,side,tabs,live);
    if(!ms.length){section.dataset.vacia='1';dial.remove();hint.remove();handsBox.remove();tabs.remove();time.remove();body.append(el('p','mo-text','El restaurante no ha publicado sus horas.'));if(can(o,'reserve'))cta.append(button('Reservar mesa','mo-b',()=>o.action?.('reserve')))}
    const [first,close]=H.span(ms)||[0,1440],last=close-15,now=()=>{const w=H.wallMinute(o.now?.()||new Date(),o.tz);return H.limit(Math.ceil((w<close-1440?w+1440:w)/15)*15,ms)};
    let GL=o.webgl===false?null:quad(c,FS_HOURS,['uA','uB']),x2=GL?null:c.getContext('2d'),W=0,HH=0,set='',ims=[],tex=[],turn=0,fr=null,foc=[.5,.5],goal=ms.length?now():0,cur=still?goal:first,vel=0,drag=null,shown='',said='',settled=0;
    dial.setAttribute('aria-valuemin',String(first));dial.setAttribute('aria-valuemax',String(last));
    ms.forEach((m,i)=>{const b=button(m.label,'mo-h-rato',()=>{go(clamp(H.mins(m.at)??m.a+Math.min(60,(m.b-m.a)/2),m.a,m.b-15))});b.dataset.i=i;tabs.append(b)});
    async function load(){
      const mine=++turn,list=ms.map(m=>o.media[set].src(m.photo||m.key));ims=[];if(GL)tex=list.map(()=>GL.texture());
      const one=async i=>{const im=await img(list[i]);if(mine!==turn||!im)return;if(GL)GL.put(tex[i],im);ims[i]=im;fr=null;k.kick();if(still)frame(0,0)};
      const a=H.blend(cur,ms).a;await one(a);if(mine!==turn)return;if(!ims[a])await one(0);section.dataset.ready='1';await Promise.all(list.map((_,i)=>ims[i]?null:one(i)));
    }
    const near=i=>{for(let k=0;k<ms.length;k++){if(ims[i-k])return i-k;if(ims[i+k])return i+k}return -1};
    function size(){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h)return false;const s=f.w/f.h>1?'wide':'tall';if(f.w!==W||f.h!==HH){W=f.w;HH=f.h;fr=null;even.measure()}if(s!==set){set=s;if(ms.length)load()}return true;
    }
    function place(im){
      const P=o.media[set];foc=[...(P.focus||[.5,.5])];fr=framing(im,W,HH,...foc);
      /* en vertical la foto llega hasta arriba: el reloj baja lo que tapa la cabecera de la web */
      if(set==='tall'){foc[1]-=(parseFloat(getComputedStyle(section).getPropertyValue('--mo-top'))||0)/2*fr.cov[1]/HH;fr=framing(im,W,HH,...foc)}
      const [x,y]=fr.at(...P.dial),w=W/fr.cov[0],r=P.rim*w;
      dial.style.cssText=`left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px`;hint.style.cssText=`left:${x}px;top:${y+r*1.13}px`;
      for(const [n,L,a] of [[hh,P.hour*w,o.media.hourBox],[mh,P.minute*w,o.media.minuteBox]]){const q=L/a.pivot;n.style.cssText=`left:${x-a.w*q/2}px;top:${y-a.pivot*q}px;width:${a.w*q}px;height:${a.h*q}px;transform-origin:50% ${a.pivot*q}px`}
    }
    /* la reserva va a la siguiente media hora, nunca a una ya pasada ni a la de cerrar */
    /* entre dos momentos solo se dice que la cocina descansa si el horario del local (o.opens, en minutos) dice que está cerrado */
    const rests=t=>!o.opens||(o.opens.length>0&&!o.opens.some(([a,b])=>t>=a&&t<b));
    const reserveAt=(t,m)=>{const r=Math.ceil(t/30)*30;return r<m.b?r:t};
    const even=level(side,body,v=>{shown='';words(v)},()=>ms.flatMap(m=>[m.a,m.b]).filter(v=>v<=last),sig);
    function words(at){
      if(!ms.length)return;const t=at??H.snap(goalish()),key=String(t);if(key===shown)return;shown=key;const s=H.at(t,ms),m=s.open?s.moment:null,T=H.hhmm(t);
      time.textContent=T;section.dataset.time=T;dial.setAttribute('aria-valuenow',String(t));dial.setAttribute('aria-valuetext',`${T}, ${m?m.label:rests(t)?'cerrado':'entre horas'}`);
      const rest=!m&&rests(t),id=m?m.key:(rest?'cerrado:':'entre:')+(s.next?.key||'');
      if(section.dataset.rato!==id){section.dataset.rato=id;[...tabs.children].forEach(b=>{const on=!!m&&+b.dataset.i===s.i;b.setAttribute('aria-pressed',String(on));if(on&&!even.busy()&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollTo({left:b.offsetLeft-20,behavior:still?'auto':'smooth'})});
        title.textContent=m?m.label:rest?'La cocina descansa':'Entre horas';say.textContent=m?m.text||'':s.next?`${rest?'Volvemos':s.next.label+','} ${H.theTime(H.hhmm(s.next.a))}.`:'';say.hidden=!say.textContent;
        body.replaceChildren(m?dishList(m.dishes,o.sample):'');if(!still&&!even.busy())again(side,'mo-pasa')}
      cta.replaceChildren();tables.textContent='';
      if(m){const R=reserveAt(t,m),q=H.tables(R,o.free);tables.textContent=q.known?q.text+(o.stamp?` · ${o.stamp}`:''):'';
        if(q.known&&!q.n){let x=null;for(let v=R+30;v<=last&&!x;v+=30){const z=H.tables(v,o.free);if(z.known&&z.n)x=v}if(x)cta.append(button(`Mejor ${H.theTime(H.hhmm(x))}`,'mo-b',()=>go(x)))}
        else if(can(o,'reserve'))cta.append(button(`Reservar ${H.theTime(H.hhmm(R))}`,'mo-b',()=>o.action?.('reserve',{time:H.hhmm(R),moment:m.key})))}
      else if(s.next&&can(o,'reserve'))cta.append(button(`Reservar ${H.theTime(H.hhmm(s.next.a))}`,'mo-b',()=>o.action?.('reserve',{time:H.hhmm(s.next.a),moment:s.next.key})));
      if(can(o,'menu'))cta.append(button('Ver la carta','mo-b mo-b2',()=>o.action?.('menu')));tables.hidden=!tables.textContent;even.fit();
    }
    const goalish=()=>drag||!settled||Math.abs(goal-cur)>60?cur:goal;
    function go(min,quiet){goal=H.limit(min,ms);settled=1;if(still)cur=goal;if(!quiet)hint.classList.add('mo-ya');k.kick();if(still)frame(0,0);clearTimeout(go.t);go.t=setTimeout(()=>{const s=H.at(H.snap(goal),ms),t=`${H.hhmm(H.snap(goal))}. ${s.open?s.moment.label+'. '+(tables.textContent||''):title.textContent+'.'}`;if(t!==said)live.textContent=said=t},500)}
    function frame(t,dt){
      if(!size())return false;if(!ms.length)return false;const old=cur;
      if(!drag)cur=still||Math.abs(goal-cur)<.05?goal:cur+(goal-cur)*(1-Math.exp(-(settled?7:2.1)*dt));
      if(!settled&&Math.abs(goal-cur)<2)settled=1;
      const B=H.blend(cur,ms),a=near(B.a),b=near(B.b);words();if(a<0)return undefined;
      if(!fr)place(ims[a]);const g=H.hands(cur);hh.style.transform=`rotate(${g.hour}deg)`;mh.style.transform=`rotate(${g.minute}deg)`;
      const lum=i=>ms[i].night?.5:1,m=a===b?0:B.mix,L=mix(lum(B.a),lum(B.b),m),night=mix(ms[B.a].night?1:0,ms[B.b].night?1:0,m);handsBox.style.filter=`brightness(${(L*1.1).toFixed(2)}) drop-shadow(${.004*W+1}px ${.005*W+2}px ${.003*W+1}px rgba(30,16,6,.55))`;
      section.dataset.noche=night>.5?'1':'0';
      if(GL)GL.draw({uA:tex[a],uB:tex[b]},{uCov:fr.cov,uFoc:fr.foc,uM:m,uT:still?0:t%600,uNight:night});
      else{x2.globalAlpha=1;cover(x2,ims[a],c.width,c.height,1,...foc);if(m>0){x2.globalAlpha=m;cover(x2,ims[b],c.width,c.height,1,...foc);x2.globalAlpha=1}}
      vel=(cur-old)/Math.max(dt,.008);return still||(!drag&&cur===goal&&!night)?false:undefined;
    }
    const k=clock(section,frame),ang=e=>{const r=dial.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI};
    dial.addEventListener('pointerdown',e=>{const r=dial.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width/2)return;drag={a:ang(e),raw:cur,x:e.clientX,y:e.clientY,moved:0};settled=1;dial.setPointerCapture?.(e.pointerId);dial.classList.add('mo-asida');hint.classList.add('mo-ya');k.kick()},sig);
    dial.addEventListener('pointermove',e=>{if(!drag)return;const a=ang(e),h0=Math.floor(cur/60);drag.raw+=H.turn(drag.a,a);drag.a=a;drag.moved+=Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;
      /* al llegar a la hora de abrir o de cerrar la aguja topa y no acumula vueltas */
      drag.raw=clamp(drag.raw,first-20,last+20);cur=goal=clamp(drag.raw,first,last);if(Math.floor(cur/60)!==h0)buzz(6);k.kick();if(still)frame(0,0)},sig);
    for(const n of ['pointerup','pointercancel'])dial.addEventListener(n,e=>{if(!drag)return;const d=drag;drag=null;dial.classList.remove('mo-asida');
      /* un toque sin arrastrar lleva la aguja a esa hora por el camino más corto */
      if(n==='pointerup'&&d.moved<8){const w=((d.a+360)%360)*2,opts=[w,w+720,w+1440].filter(v=>v>=first-1&&v<=last+1);if(opts.length)return go(H.snap(opts.sort((x,y)=>Math.abs(x-cur)-Math.abs(y-cur))[0]))}
      go(H.snap(cur))},sig);
    dial.addEventListener('keydown',e=>{const s={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15,PageUp:60,PageDown:-60}[e.key],t=e.key==='Home'?first:e.key==='End'?last:s?H.snap(goal)+s:null;if(t===null)return;e.preventDefault();go(t)},sig);
    root.addEventListener('resize',()=>{k.kick();if(still)frame(0,0)},sig);
    words();const ready=(async()=>{frame(0,.016);if(ms.length)await new Promise(r=>{const q=()=>section.dataset.ready==='1'?r():setTimeout(q,40);q()});else section.dataset.ready='1';if(ms.length)await drawn([hh,mh]);frame(0,.016)})();
    return {ready,go:t=>go(H.snap(H.mins(t)??goal)),state:()=>({time:section.dataset.time,cur,goal,moment:section.dataset.rato,webgl:!!GL,loaded:ims.filter(Boolean).length,set,dragging:!!drag}),
      destroy(){turn++;clearTimeout(go.t);ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 13 · TIRÓN DE MANTEL ══════════════════════════
     El truco del mago. Se tira del mantel de mediodía y debajo está el de la noche: platos, copas y pan se quedan donde
     estaban, la vela se enciende y la carta es la otra. */
  const FS_PULL=`uniform sampler2D uTop,uLow;uniform vec2 uCov,uFoc,uRes;uniform float uS,uDir,uTen,uGy,uT,uNt,uNl;${NOISE}
    vec3 cloth(sampler2D s,vec2 q,float n){q=1.-abs(1.-abs(q));vec2 u=uFoc+(q-.5)*uCov;vec3 c=texture2D(s,clamp(u,.002,.998)).rgb;float fl=no(vec2(uT*2.9,2.))*.6+no(vec2(uT*7.1,9.))*.4-.5;return c*(1.+n*fl*.16);}
    void main(){float asp=uRes.x/uRes.y;float x=uDir>0.?v.x:1.-v.x;float go=uS*1.42;
      /* el borde que va detrás no llega recto: ondea */
      float wob=(no(vec2(v.y*3.4,uS*3.))-.5)*.16*smoothstep(.02,.5,uS)+(no(vec2(v.y*11.,uS*7.))-.5)*.035*smoothstep(.02,.3,uS);
      float E=go-.05+wob+.10*uS*abs(v.y-uGy);float tx=x-go;
      /* pliegues: salen de donde se agarra y, con la prisa, cruzan la tela */
      vec2 d=vec2((1.12-x)*asp,v.y-uGy);float r=length(d),a=atan(d.y,d.x);float n=no(vec2(a*5.+3.,r*2.2))*2.6;
      float p1=a*24.+n*2.1,p2=tx*asp*21.+no(vec2(v.y*3.,tx*4.))*6.;float f1=uTen*(.22+.78*exp(-r*1.15)),f2=uTen*smoothstep(.12,.7,uS)*.8;
      float hgt=sin(p1)*f1+sin(p2)*f2;float sl=cos(p1)*f1+cos(p2)*f2;
      vec3 low=cloth(uLow,v,uNl);float gap=E-x;low*=1.-.62*(1.-smoothstep(0.,.10+.10*uTen,gap))*step(0.,gap)*smoothstep(0.,.05,uS);
      vec2 q=vec2(uDir>0.?tx:1.-tx,v.y)+vec2(sl*.0035,hgt*.004);vec3 top=cloth(uTop,q,uNt);
      top*=1.+sl*.20-max(0.,-hgt)*.16;float hem=(1.-smoothstep(.0,.009,abs(x-E-.016)))*.16;top*=1.-hem;top*=1.-.30*(1.-smoothstep(0.,.02,x-E))*smoothstep(0.,.05,uS);
      vec3 col=mix(low,top,smoothstep(-.0012,.0012,x-E));col*=1.-.30*smoothstep(.45,1.05,length((v-.5)*vec2(1.,.9)));gl_FragColor=vec4(col,1.);}`;
  function mantel(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),cards=(o.cards||[]).slice(0,2),N=cards.length;
    section.classList.add('mo-tiron');
    const table=el('div','mo-t-mesa'),c=el('canvas'),pullB=button('','mo-lift mo-t-tira',()=>fly(1)),things=(o.things||[]).map(t=>{const n=el('div','mo-t-cosa'+(t.flat?' mo-t-plana':'')+(t.round?' mo-t-plato':'')),i=pic(t.src);n.append(i);let lit=null;if(t.lit){lit=pic(t.lit,'mo-t-luz');n.append(lit)}n.setAttribute('aria-hidden','true');return {...t,n,lit,x:0,v:0,r:0,w:0}}),glow=el('div','mo-t-brillo');
    c.setAttribute('aria-hidden','true');glow.setAttribute('aria-hidden','true');table.append(c,glow,...things.map(t=>t.n),pullB);
    const side=el('div','mo-lado mo-t-lado'),head=el('p','mo-lead'),title=el(o.level||'h2','mo-h mo-h-s'),say=el('p','mo-t-dicho'),body=el('div'),cta=el('div','mo-cta'),live=el('p','mo-sr');live.setAttribute('role','status');
    side.append(head,title,say,body,cta);section.replaceChildren(table,side,live);
    let GL=o.webgl===false?null:quad(c,FS_PULL,['uTop','uLow']),x2=GL?null:c.getContext('2d'),tex=[],ims=[],W=0,HH=0,fr=null;
    let top=clamp(o.start??H.cardAt(H.wallMinute(o.now?.()||new Date(),o.tz),cards),0,Math.max(0,N-1)),s=0,dir=1,gy=.5,ten=0,vel=0,phase='quieto',drag=null,night=cards[top]?.night?1:0,lit=night,pulls=0;
    const other=()=>1-top;
    function words(){
      const k=cards[top];if(!k){title.textContent='La carta';cta.replaceChildren(button('Ver la carta','mo-b',()=>o.action?.('menu')));pullB.remove();return}
      section.dataset.carta=k.key;section.dataset.noche=k.night?'1':'0';head.textContent=k.hours||'';head.hidden=!k.hours;title.textContent=k.title;say.textContent=k.text||'';say.hidden=!k.text;body.replaceChildren(dishList(k.dishes,o.sample));
      cta.replaceChildren(...[can(o,'reserve')&&button(k.cta||'Reservar mesa','mo-b',()=>o.action?.('reserve',{card:k.key,time:k.time})),can(o,'menu')&&button('Ver la carta entera','mo-b mo-b2',()=>o.action?.('menu',{card:k.key}))].filter(Boolean));
      if(N<2)pullB.remove();else pullB.textContent='Tira del mantel';pullB.setAttribute('aria-label',N<2?'':`Tirar del mantel y ver ${cards[other()].title}`);even.fit();
    }
    const even=level(side,body,v=>{const q=top;top=v??top;words();top=q},()=>cards.map((_,i)=>i),sig);
    function lay(){
      const L=o.layout?.[W/HH>.95?'wide':'tall']||[],p=Math.min(HH*.5,W*(W/HH>.95?.46:.54));things.forEach((t,i)=>{const [x,y,k,a=0]=L[i]||[-1,-1,0];const w=p*k*(t.ratio||1),h=p*k;t.a=a;t.n.hidden=!k;t.n.style.width=w+'px';t.n.style.height=h+'px';t.n.style.left=x*W-w/2+'px';t.n.style.top=y*HH-h/2+'px';if(t.lit){glow.style.left=x*W+'px';glow.style.top=y*HH+'px';glow.style.width=glow.style.height=p*3.2+'px'}});
    }
    function size(){const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h)return false;if(f.w!==W||f.h!==HH){W=f.w;HH=f.h;fr=null;lay();even.measure()}return true}
    /* el tirón: la mesa entera da un respingo y se queda en su sitio */
    function jolt(force){things.forEach((t,i)=>{const q=((i*7919)%100)/100;t.v+=dir*force*(t.flat?16:34)*(.6+q*.7);t.w+=(q-.5)*force*(t.flat?18:60)})}
    function fly(d,g=.5){
      if(phase==='vuela'||N<2)return;dir=d>=0?1:-1;gy=g;pulls++;
      if(still){top=other();s=0;night=lit=cards[top].night?1:0;words();live.textContent=`${cards[top].title}. Todo sigue en su sitio.`;frame(0,0);return}
      phase='vuela';vel=Math.max(vel,1.2);jolt(1);buzz([14,30,8]);pullB.classList.add('mo-ya');k.kick();
    }
    function land(){top=other();s=0;vel=0;phase='quieto';words();again(side,'mo-pasa');live.textContent=`${cards[top].title}. Todo sigue en su sitio.`;setTimeout(()=>pullB.classList.remove('mo-ya'),700)}
    function frame(t,dt){
      if(!size())return false;if(!cards[top]||!ims.filter(Boolean).length)return false;
      if(phase==='mira'){ten=1;dir=1}
      else if(phase==='vuela'){vel=Math.min(vel+dt*7,3.4);s+=vel*dt;ten+=(1-ten)*Math.min(1,dt*14);if(s>=1)land()}
      else if(drag){ten+=(Math.min(1,s*3.4)-ten)*Math.min(1,dt*12)}
      else{s+=(0-s)*Math.min(1,dt*9);if(s<.0008)s=0;ten+=(s*3-ten)*Math.min(1,dt*7);if(ten<.004)ten=0}
      const goal=cards[phase==='vuela'&&s>.35?other():top].night?1:0;night+=(goal-night)*Math.min(1,dt*3.6);if(Math.abs(goal-night)<.004)night=goal;
      const lg=phase==='quieto'&&cards[top].night?1:cards[top].night&&phase!=='vuela'?1:0;lit+=(lg-lit)*Math.min(1,dt*(lg?2.4:6));if(Math.abs(lg-lit)<.004)lit=lg;
      let busy=night!==goal||lit!==lg||night>0;
      const im=ims[top]||ims[other()];if(!fr)fr=framing(im,W,HH,.5,.5);
      for(const q of things){const tug=drag?dir*s*W*.045*(q.flat?.5:1):0,shake=drag?Math.sin(t*47+q.a*9)*Math.min(1.2,ten*1.4)*(q.flat?.2:.8):0;q.v+=(-(q.x-tug)*520-q.v*11)*dt;q.x+=q.v*dt;q.w+=(-q.r*640-q.w*9)*dt;q.r+=q.w*dt;if(Math.abs(q.x)>.02||Math.abs(q.v)>.2||Math.abs(q.r)>.02||drag)busy=true;
        q.n.style.transform=`translate(${(q.x+shake).toFixed(2)}px,0) rotate(${(q.a+q.r).toFixed(2)}deg)`;if(q.lit)q.lit.style.opacity=lit.toFixed(2)}
      table.style.setProperty('--lz',mix(1,.78,night).toFixed(3));table.style.setProperty('--sp',mix(0,.16,night).toFixed(3));glow.style.opacity=(lit*(.82+.18*Math.sin(t*3.1)*Math.sin(t*1.7))).toFixed(3);section.dataset.s=s.toFixed(2);
      if(GL)GL.draw({uTop:tex[top],uLow:tex[other()]||tex[top]},{uCov:fr.cov,uFoc:fr.foc,uRes:[W,HH],uS:s,uDir:dir,uTen:ten,uGy:gy,uT:still?0:t%600,uNt:cards[top].night?1:0,uNl:cards[other()]?.night?1:0});
      else{cover(x2,ims[other()]||im,c.width,c.height);x2.save();x2.translate(dir*s*1.42*c.width,0);cover(x2,im,c.width,c.height);x2.restore()}
      return still||(phase==='quieto'&&!drag&&!s&&!busy)?false:undefined;
    }
    const k=clock(section,frame);
    /* de lado, para no quitarle el dedo a la página */
    table.addEventListener('pointerdown',e=>{if(phase==='vuela'||N<2||e.target===pullB)return;const r=table.getBoundingClientRect();drag={x:e.clientX,t:performance.now(),px:e.clientX,pt:performance.now(),v:0,id:e.pointerId};gy=clamp((e.clientY-r.top)/r.height)},sig);
    table.addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag.x)/W,n=performance.now();if(Math.abs(d)<.012&&!drag.on)return;if(!drag.on){drag.on=1;try{table.setPointerCapture(drag.id)}catch{}table.classList.add('mo-asida')}
      drag.v=mix(drag.v,Math.abs(e.clientX-drag.px)/W/Math.max(.008,(n-drag.pt)/1000),.5);drag.px=e.clientX;drag.pt=n;dir=d>=0?1:-1;const far=Math.abs(d);
      if(H.pull(far,drag.v)){const v=drag.v;drag=null;table.classList.remove('mo-asida');vel=clamp(v,1,2.6);fly(dir,gy);return}
      s=still?0:far*.55;k.kick()},sig);
    for(const n of ['pointerup','pointercancel'])table.addEventListener(n,()=>{if(!drag)return;drag=null;table.classList.remove('mo-asida');k.kick()},sig);
    root.addEventListener('resize',()=>{k.kick();if(still)frame(0,0)},sig);words();
    const ready=Promise.all([...cards.map(q=>img(q.cloth)),drawn(things.flatMap(t=>[t.n.firstChild,t.lit]))]).then(l=>{l.length=N;l.forEach((im,i)=>{if(!im)return;ims[i]=im;if(GL){tex[i]=GL.texture();GL.put(tex[i],im)}});if(GL&&!(tex[0]&&(N<2||tex[1]))){const g=tex.find(Boolean);if(g){tex=[g,g]}}section.dataset.ready='1';size();frame(0,.016);k.kick()});
    return {ready,pull:(d=1)=>fly(d),
      /* foto fija a mitad del tirón: para revisar y para la miniatura del Studio */
      hold(v){phase='mira';s=clamp(v);frame(0,.016)},state:()=>({card:cards[top]?.key,s,phase,night,lit,pulls,webgl:!!GL,moved:Math.max(0,...things.map(t=>Math.abs(t.x)))}),destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }
  /* ══════════════════════════ 14 · ¿CUÁNTOS SOIS? ══════════════════════════
     Se dice un número y se ponen exactamente esas sillas. La cámara se aleja, la sala cambia y el menú suma. */
  /* cada objeto se prepara una vez con su sombra ya puesta (la luz viene siempre del mismo lado) y en cuatro tamaños */
  function sprite(im,flip,sh=.05,al=.5){
    const m=Math.ceil(Math.max(im.width,im.height)*.16),W=im.width+2*m,H0=im.height+2*m,c=cv(W,H0),x=c.getContext('2d'),u=Math.max(im.width,im.height);
    x.shadowColor=`rgba(8,4,1,${al})`;x.shadowBlur=u*sh*1.5;x.shadowOffsetX=u*sh*.7;x.shadowOffsetY=u*sh;x.translate(W/2,H0/2);if(flip)x.rotate(Math.PI);x.drawImage(im,-im.width/2,-im.height/2);
    const l=[c];for(let i=0;i<3;i++){const p=l[i],q=cv(p.width/2,p.height/2),y=q.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(p,0,0,q.width,q.height);l.push(q)}
    return {l,iw:im.width,W,H:H0};
  }
  const stamp=(x,s,cx,cy,w,a=1)=>{const k=w/s.iw,W=s.W*k,h=s.H*k;let l=s.l[0];for(const q of s.l)if(q.width>=W)l=q;if(a<1)x.globalAlpha=a;x.drawImage(l,cx-W/2,cy-h/2,W,h);if(a<1)x.globalAlpha=1};
  function cuantos(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),MAXN=Math.min(H.MAX,H.whole(o.max)||H.MAX),okN=v=>{const n=H.whole(v);return n===null?null:Math.min(n,MAXN)};
    section.classList.add('mo-cuantos');
    const box=el('div','mo-q-sala'),c=el('canvas'),x=c.getContext('2d'),side=el('div','mo-q-lado'),title=el(o.level||'h2','mo-h mo-q-t',o.heading||'¿Cuántos sois?'),num=el('input','mo-q-n'),unit=el('span','mo-q-u','personas'),row=el('div','mo-q-fila'),range=el('input','mo-q-r'),kind=el('p','mo-q-k'),room=el('p','mo-q-s'),menu=el('p','mo-q-m'),note=el('p','mo-src'),cta=el('div','mo-cta'),live=el('p','mo-sr');
    live.setAttribute('role','status');c.setAttribute('aria-hidden','true');box.append(c);num.type='text';num.inputMode='numeric';num.maxLength=3;num.autocomplete='off';num.setAttribute('aria-label','Número de personas');
    range.type='range';range.min='0';range.max='1000';range.step='1';range.setAttribute('aria-label','Número de personas');
    const less=button('−','mo-step',()=>set(n-1)),more=button('+','mo-step',()=>set(n+1));less.setAttribute('aria-label','Una persona menos');more.setAttribute('aria-label','Una persona más');
    const big=el('div','mo-q-gran');big.append(num,unit);row.append(less,range,more);side.append(title,big,row,kind,room,menu,cta,note);section.replaceChildren(box,side,live);
    let n=okN(o.start)??2,shown=still?n:2,ratio=1,W=0,HH=0,area=null,S=null,cam=null,seat=[],tabs=[],spr={},pats={},floorA=null,floorB=null,mixF=1,dpr=1,touched=0,t0=0;
    const slot=v=>{const r=H.room(v,o.rooms);return r.known?(r.fits?r.room:[...o.rooms].filter(q=>Number.isInteger(q.max)).sort((a,b)=>a.max-b.max).at(-1)):o.rooms?.[0]||null};
    function words(quiet){
      if(doc.activeElement!==num)num.value=String(n);num.style.width=String(num.value||n).length+.35+'ch';unit.textContent='personas';const v=Math.round(H.slide(n)/H.slide(MAXN)*1000);if(doc.activeElement!==range||Math.abs(+range.value-v)>12)range.value=String(v);range.style.setProperty('--v',v/10+'%');range.setAttribute('aria-valuetext',`${n} personas`);
      less.disabled=n<=2;more.disabled=n>=MAXN;section.dataset.n=String(n);kind.textContent=H.kind(n);
      const r=H.room(n,o.rooms),q=H.quote(n,o.menu),online=Number.isInteger(o.online)?o.online:0;section.dataset.sala=r.known&&r.fits?r.room.key||r.room.name:'';
      room.textContent=!r.known?'':r.fits?`${r.room.name}, hasta ${r.room.max} personas.`:`Nuestra sala más grande es para ${r.max}. Lo hablamos y buscamos cómo.`;room.hidden=!room.textContent;
      const M0=o.menu?.name||'Menú de grupo';menu.replaceChildren();if(q.known&&q.ok)menu.append(el('b','',q.total),` · ${M0}, ${q.each} por persona`);else if(q.known)menu.append(`${M0} a partir de ${q.min} personas.`);menu.hidden=!q.known;const alone=n<=online;note.textContent=[q.known&&q.ok?'El precio final lo confirma el restaurante.':'',alone?'':o.ask?.note||'',o.sample||''].filter(Boolean).join(' ');note.hidden=!note.textContent;
      cta.replaceChildren(button(alone?`Reservar para ${n}`:`${o.ask?.label||'Pedir presupuesto para'} ${n}`,'mo-b',()=>o.action?.(alone?'reserve':'quote',{people:n,room:section.dataset.sala||null})));even.fit();
      if(!quiet){clearTimeout(words.t);words.t=setTimeout(()=>{live.textContent=[`${n} personas.`,room.textContent,menu.textContent].filter(Boolean).join(' ')},600)}
    }
    const even=level(side,side,v=>{const q=n;n=v??n;words(true);n=q},()=>[...new Set([2,o.online,o.online+1,(o.menu?.min||0)-1,o.menu?.min,...(o.rooms||[]).flatMap(r=>[r.max,r.max+1]),MAXN].map(okN).filter(v=>v>=2))],sig);
    function set(v,quiet){const w=okN(v);if(w===null)return;touched=quiet?touched:1;if(w!==n){n=w;layout()}words(quiet);k.kick();if(still){shown=n;snapAll();frame(0,0)}}
    function layout(){S=H.seats(n,ratio);S.tables.forEach((t,i)=>{tabs[i]=tabs[i]||{x:t.x,y:t.y,len:.3,p:0};Object.assign(tabs[i],{gx:t.x,gy:t.y,glen:t.len,wide:t.wide,on:1})});for(let i=S.tables.length;i<tabs.length;i++)tabs[i].on=0;S.seats.forEach((q,i)=>{const s=seat[i]=seat[i]||{p:0,v:0,x:q.x,y:q.y};Object.assign(s,{gx:q.x,gy:q.y,side:q.side,r:((i*7919)%97/97-.5)*.09})})}
    function goalCam(){const b=S.box,w=b[2]-b[0]+.5,h=b[3]-b[1]+.4,s=Math.min(area.w/w,area.h/h,area.max);return {s,x:(b[0]+b[2])/2,y:(b[1]+b[3])/2}}
    function snapAll(){const g=goalCam();cam={...g};tabs.forEach(t=>{t.p=t.on;t.x=t.gx;t.y=t.gy;t.len=t.glen});seat.forEach((s,i)=>{s.p=i<n?1:0;s.v=0;s.x=s.gx;s.y=s.gy})}
    function size(){
      const f=fit(c,null,1.75);if(!f.w||!f.h)return false;if(f.w===W&&f.h===HH&&area)return true;W=f.w;HH=f.h;dpr=c.width/W;const wide=root.innerWidth/root.innerHeight>1.05,top=parseFloat(getComputedStyle(section).getPropertyValue('--mo-top'))||0;
      area=wide?{x:W*.44,y:HH*.06+top,w:W*.53,h:HH*.88-top}:{x:W*.03,y:top+HH*.02,w:W*.94,h:HH*.86-top};area.max=Math.min(area.w,area.h)/2.3;ratio=area.w/area.h;layout();even.measure();if(!cam)cam=goalCam();if(still)snapAll();return true;
    }
    function floor(f,a){
      const im=f&&pats[f.key||f.name];if(!im)return;const M0=f.meters||5,w=M0*cam.s,h=w*im[0].height/im[0].width,ox=area.x+area.w/2-(cam.x+M0*.12)*cam.s,oy=area.y+area.h/2-cam.y*cam.s-h/2;let l=im[0];for(const q of im)if(q.width>=w*dpr)l=q;x.globalAlpha=a;
      /* baldosas en espejo: sin costuras */
      for(let j=Math.floor(-oy/h);oy+j*h<HH;j++)for(let i=Math.floor(-ox/w);ox+i*w<W;i++){const fx=i&1?-1:1,fy=j&1?-1:1;x.save();x.translate(ox+i*w+(fx<0?w:0),oy+j*h+(fy<0?h:0));x.scale(fx,fy);x.drawImage(l,-.5,-.5,w+1,h+1);x.restore()}x.globalAlpha=1;
    }
    const X=v=>area.x+area.w/2+(v-cam.x)*cam.s,Y=v=>area.y+area.h/2+(v-cam.y)*cam.s;
    function frame(t,dt){
      if(!size()||!spr.chair)return false;let busy=false;t0=t;
      if(shown!==n){const d=n-shown,step=Math.max(9,Math.abs(d)*3.4)*dt;shown=Math.abs(d)<=step?n:shown+Math.sign(d)*step;busy=true}
      const g=goalCam();for(const q of ['s','x','y']){const d=g[q]-cam[q];if(Math.abs(d)>(q==='s'?.02:.0008)){cam[q]+=d*(1-Math.exp(-dt*4.2));busy=true}else cam[q]=g[q]}
      const want=slot(n);if(want!==floorB){if(mixF>=1||!floorB)floorA=floorB;floorB=want;mixF=floorA&&!still?0:1}if(mixF<1){mixF=Math.min(1,mixF+dt*1.7);busy=true}
      x.setTransform(dpr,0,0,dpr,0,0);x.imageSmoothingQuality='high';x.fillStyle='#1a120b';x.fillRect(0,0,W,HH);if(mixF<1)floor(floorA,1);floor(floorB,smooth(mixF));
      /* la noche: el centro queda iluminado */
      const cx=area.x+area.w/2,cy=area.y+area.h/2,R=Math.hypot(W,HH)*.62,gr=x.createRadialGradient(cx,cy,Math.min(area.w,area.h)*.22,cx,cy,R);gr.addColorStop(0,'rgba(18,9,2,.16)');gr.addColorStop(.55,'rgba(14,7,2,.46)');gr.addColorStop(1,'rgba(8,4,1,.86)');x.fillStyle=gr;x.fillRect(0,0,W,HH);
      const s=cam.s,lim=Math.floor(shown+.001);
      for(let i=0;i<seat.length;i++){const q=seat[i],on=i<lim?1:0;q.x+=(q.gx-q.x)*Math.min(1,dt*9);q.y+=(q.gy-q.y)*Math.min(1,dt*9);if(still)q.p=on;else{q.v+=((on-q.p)*170-q.v*17)*dt;q.p+=q.v*dt}if(Math.abs(q.p-on)>.004||Math.abs(q.v)>.02||Math.abs(q.gx-q.x)>.002)busy=true;else q.p=on}
      for(const q of tabs){const on=q.on&&lim>0?1:0;q.p+=(on-q.p)*Math.min(1,dt*7);q.x+=(q.gx-q.x)*Math.min(1,dt*9);q.y+=(q.gy-q.y)*Math.min(1,dt*9);q.len+=(q.glen-q.len)*Math.min(1,dt*8);if(Math.abs(on-q.p)>.004||Math.abs(q.glen-q.len)>.003)busy=true}
      /* sillas: entran deslizándose desde fuera */
      for(const q of seat){if(q.p<.02)continue;const p=clamp(q.p,0,1.2),y=q.y+q.side*(.78+(1-p)*.62);stamp(x,q.side>0?spr.chair:spr.chairUp,X(q.x+q.r*.4),Y(y),.5*s,clamp(p*1.4))}
      for(const q of tabs){if(q.p<.02)continue;const w=q.len*s,h=q.wide*s,l=X(q.x),tp=Y(q.y)-h/2;x.save();x.globalAlpha=clamp(q.p*1.3);x.shadowColor='rgba(6,3,0,.62)';x.shadowBlur=.16*s*dpr;x.shadowOffsetX=.07*s*dpr;x.shadowOffsetY=.1*s*dpr;x.fillStyle='#4a2c16';x.beginPath();if(x.roundRect)x.roundRect(l,tp,w,h,.045*s);else x.rect(l,tp,w,h);x.fill();x.shadowColor='transparent';x.clip();
        const im=spr.table,iw=2.1*s,ih=iw*im.height/im.width;for(let i=0;i*iw<w;i++){x.save();x.translate(l+i*iw+(i&1?iw:0),tp-(ih-h)*.42);x.scale(i&1?-1:1,1);x.drawImage(im,0,0,iw+.6,ih);x.restore()}
        x.strokeStyle='rgba(255,214,160,.2)';x.lineWidth=Math.max(.6,.012*s);x.strokeRect(l+.5,tp+.5,w-1,h-1);x.restore()}
      for(const q of seat){if(q.p<.25)continue;const p=clamp((q.p-.25)/.75,0,1.15),z=mix(.72,1,p);stamp(x,q.side>0?spr.set:spr.setUp,X(q.x),Y(q.y+q.side*.29),.5*s*z,clamp(p));stamp(x,spr.wine,X(q.x+.17*q.side),Y(q.y+q.side*.09),.085*s*z,clamp(p))}
      /* centros de mesa con su luz */
      const fl=still?1:.92+.08*Math.sin(t*2.7)*Math.sin(t*1.9);
      tabs.forEach((q,ti)=>{if(q.p<.05)return;const k0=Math.min(H.PER,Math.max(0,lim-ti*H.PER)),pairs=Math.ceil(k0/2),m=pairs<2?0:Math.max(1,Math.round((pairs*.62)/1.24));
        for(let i=0;i<m;i++){const px=q.x+q.len*(i+.5)/m;stamp(x,spr.centre,X(px),Y(q.y),.44*s,clamp(q.p));}
        x.globalCompositeOperation='lighter';for(let i=0;i<Math.max(1,m);i++){const px=X(q.x+q.len*(i+.5)/Math.max(1,m)),py=Y(q.y),r=1.25*s;x.globalAlpha=.26*q.p*fl;x.drawImage(spr.glow,px-r,py-r,2*r,2*r)}x.globalAlpha=1;x.globalCompositeOperation='source-over'});
      section.dataset.quieto=busy?'0':'1';return still||!busy?false:undefined;
    }
    const k=clock(section,frame),from=()=>H.people(range.value/1000*H.slide(MAXN));
    range.addEventListener('input',()=>set(from()),sig);
    range.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key],v=e.key==='Home'?2:e.key==='End'?MAXN:d?n+d:null;if(v===null)return;e.preventDefault();set(clamp(v,2,MAXN));range.value=String(Math.round(H.slide(n)/H.slide(MAXN)*1000))},sig);
    num.addEventListener('focus',()=>num.select(),sig);num.addEventListener('input',()=>{const d=num.value.replace(/\D/g,'');if(d!==num.value)num.value=d;num.style.width=(d||'0').length+.35+'ch';if(+d>=2)set(+d)},sig);
    num.addEventListener('keydown',e=>{if(e.key==='Enter')num.blur()},sig);/* al salir no se rehace el botón: el clic que saca del número tiene que valer */
    num.addEventListener('blur',()=>{num.value=String(n);num.style.width=num.value.length+.35+'ch'},sig);
    root.addEventListener('resize',()=>{k.kick();if(still)frame(0,0)},sig);layout();words(true);
    const A=o.media||{},rooms=(o.rooms||[]).filter(r=>r.floor);
    const ready=Promise.all([img(A.chair),img(A.setting),img(A.centre),img(A.wine),img(A.table),...rooms.map(r=>img(r.floor))]).then(([ch,se,ce,wi,ta,...fl])=>{
      const no=cv(4,4),S0=(im,...a)=>sprite(im||no,...a);Object.assign(spr,{chairUp:S0(ch,true,.06,.55),set:S0(se,false,.022,.55),setUp:S0(se,true,.022,.55),centre:S0(ce,false,.03,.6),wine:S0(wi,false,.07,.5),table:ta||no});
      const G=cv(128,128),y=G.getContext('2d'),r=y.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,176,84,.62)');r.addColorStop(.4,'rgba(255,140,50,.2)');r.addColorStop(1,'rgba(255,120,30,0)');y.fillStyle=r;y.fillRect(0,0,128,128);spr.glow=G;
      fl.forEach((im,i)=>{if(!im)return;const l=[im];for(let q=0;q<2;q++){const p=l[q],b=cv(p.width/2,p.height/2),z=b.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(p,0,0,b.width,b.height);l.push(b)}pats[rooms[i].key||rooms[i].name]=l});
      spr.chair=S0(ch,false,.06,.55);section.dataset.ready='1';size();if(still)snapAll();frame(0,.016);k.kick();
    });
    return {ready,set,state:()=>({n,shown,drawn:seat.filter(q=>q.p>.9).length,tables:tabs.filter(q=>q.on).length,scale:cam?.s||0,room:section.dataset.sala,still:section.dataset.quieto==='1',touched:!!touched}),destroy(){clearTimeout(words.t);ac.abort();k.stop();section.replaceChildren()}};
  }
  Object.assign(M,{horas,mantel,cuantos});
})(window);
