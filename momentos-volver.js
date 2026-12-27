/* Momentos · lote 5 «Volver» (27/12/2026): Marcado a Fuego, La Conserva y El Retorno.
   Momentos.fuego|conserva|retorno(sección, opciones) → {ready,state,destroy,…}. Necesita momentos-datos.js, momentos.js,
   momentos-cena(-datos).js y momentos-volver-datos.js. Mismas reglas que los lotes anteriores:
   · Visitas, platos, votos y premios salen del local y son HTML: se leen y se pulsan sin fotos, sin WebGL y sin movimiento.
   · Marcar a fuego enseña una visita que el club YA tiene; no la crea.
   · La Conserva se guarda solo en el teléfono del cliente, cuando pulsa el botón que lo explica, y se borra al leerla pasado su plazo.
   · Un voto solo se da por hecho si la página dice que se ha guardado. Aquí no se cuenta ni se inventa ninguno. Con `by`
     («WhatsApp», «tu correo») el voto es un mensaje que envía el cliente: se dice, y tampoco se da por contado.
   DORMIDO: ver docs/MOMENTOS-LOTE-5.md. */
(function(root){
  'use strict';
  const doc=root.document,M=root.Momentos,V=root.MomentosVolverDatos,{clamp,mix,smooth,el,img,cv,calm,face,fit,button,clock,quad,buzz,pic,drawn,level,again}=M._kit;
  const HAND='"Caveat Brush","Segoe Print",cursive';
  const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.3+no(p*4.3+3.)*.15;}`;
  /* foto cuadrada colocada en la escena: fuera de ella la mesa sigue en espejo y se apaga. uBox: x, y, lado */
  const PLACE=`uniform vec2 uRes;uniform vec3 uBox;vec2 at(){return (v*uRes-uBox.xy)/uBox.z;}vec2 mir(vec2 u){return abs(mod(u+1.,2.)-1.);}
    float far(vec2 u){vec2 o=max(vec2(0.),max(-u,u-1.));return length(o);}`;
  const tallNow=()=>root.matchMedia('(max-aspect-ratio:105/100)').matches;
  const can=(o,k)=>!o.can||o.can.includes(k);
  const topPx=n=>parseFloat(root.getComputedStyle(n).getPropertyValue('--mo-top'))||0;
  /* dónde se guarda el tarro, dicho con su nombre */
  const here=()=>root.matchMedia('(pointer:coarse)').matches?'este teléfono':'este navegador';
  const row=(cls,...n)=>{const d=el('div','mo-cta '+(cls||''));d.append(...n.filter(Boolean));return d};

  /* ══════════════════════════ 15 · MARCADO A FUEGO ══════════════════════════
     La tabla del club. Cada visita es una hoja quemada en la madera con el hierro al rojo; la última completa el dibujo. */
  const FS_BRAND=`uniform sampler2D uA,uB;uniform vec2 uC;uniform vec4 uM0,uM1,uM2,uH0,uH1,uH2;uniform vec3 uHot;uniform float uSm,uT;${NOISE}${PLACE}
    float pick(vec4 a,vec4 b,vec4 c,float i){vec4 q=i<4.?a:i<8.?b:c;float k=mod(i,4.);return k<.5?q.x:k<1.5?q.y:k<2.5?q.z:q.w;}
    void main(){vec2 u=at(),m=mir(u);float out_=far(u);vec3 a=texture2D(uA,m).rgb,b=texture2D(uB,m).rgb;vec2 d=u-uC;float r=length(d);
      float i=floor(mod(atan(d.x,-d.y)/6.28319*10.+.5,10.));if(r<.166)i=10.;float on=step(r,.335);
      float burn=pick(uM0,uM1,uM2,i)*on,heat=pick(uH0,uH1,uH2,i)*on;
      /* la quemadura entra desde el centro de la hoja y con la presión desigual de una mano */
      float ink=clamp(dot(a-b,vec3(.55)),0.,1.),n=fb(u*46.)*.7+(1.-ink)*.3,q=smoothstep(n-.16,n+.16,burn*1.34-.17);
      vec3 c=mix(a,b,q);float em=smoothstep(.16,.42,ink)*q*heat,cr=smoothstep(.22,.78,fb(u*vec2(64.,88.)+vec2(uT*.10,uT*.17)));
      c+=vec3(1.,.25,.03)*em*(.16+.80*cr)+vec3(1.,.62,.20)*em*heat*cr*cr*.50;
      vec2 h=u-uHot.xy;c*=1.+uHot.z*exp(-dot(h,h)*190.)*.55;c+=vec3(1.,.36,.08)*uHot.z*exp(-dot(h,h)*230.)*.2;
      /* humo: sube y se abre */
      float y=-h.y+.012;if(uSm>0.&&y>0.){float w=.013+y*.19,x=h.x+(fb(vec2(h.x*5.+3.,y*6.-uT*.55))-.5)*y*.62;
        float s=exp(-x*x/(w*w))*smoothstep(0.,.03,y)*exp(-y*2.7)*(.3+.95*fb(vec2(x*19.,y*13.-uT*1.15)));c=mix(c,vec3(.80,.755,.70),clamp(s*uSm*.74,0.,.8));}
      c=mix(c,vec3(.035,.031,.027),smoothstep(.0,.15,out_));gl_FragColor=vec4(c,1.);}`;
  function fuego(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),A=o.media,G=clamp(o.goal|0||10,2,10),g=A.board;
    const all=()=>V.visits(o.visits,o.now?.(),o.tz);let list=all(),burnt=clamp(o.seen==null?list.length:o.seen|0,0,list.length),turned=burnt===0,busy=false;
    const stage=el('div','mo-f-mesa'),c=el('canvas'),spot=el('div','mo-f-punto'),tool=el('div','mo-f-hierro'),sh=pic(A.iron,'mo-f-sombra'),ir=pic(A.iron),side=el('div','mo-f-lado');c.setAttribute('aria-hidden','true');tool.setAttribute('aria-hidden','true');tool.append(sh,ir);
    const lead=el('p','mo-lead',o.club||'Tu tabla del club'),h=el('h2','mo-f-n'),dicho=el('p','mo-f-dicho'),premio=el('p','mo-f-premio'),box=el('div','mo-f-b'),live=el('p','mo-sr'),det=el('details','mo-al'),fill=el('div');live.setAttribute('role','status');
    stage.append(c,spot,tool);side.append(lead,h,dicho,premio,box,det,fill);if(o.stamp)side.append(el('p','mo-src',o.stamp));side.append(live);section.classList.add('mo-fuego');section.replaceChildren(stage,side);
    let GL=o.webgl===false?null:quad(c,FS_BRAND,['uA','uB']),x2=GL?null:c.getContext('2d'),tex={},ims=[],W=0,H=0,b=[0,0,1],ready=false;
    const m=new Float32Array(12),heat=new Float32Array(12);let p=0,down=0,hold=false,auto=false,smoke=0,hot=[.5,.5,0],target=-1,ended=0;
    /* la tabla que se ve: con la última completa sigue puesta hasta que se saca otra */
    const view=()=>{const v=V.board(burnt,G);return turned&&(v.complete||!burnt)&&burnt%G===0?{board:Math.floor(burnt/G)+1,marks:0,left:G,complete:false,goal:G}:v};
    const pending=()=>list.length-burnt,next=()=>{const v=view();return pending()>0&&!v.complete?v.marks:-1};
    /* con otra meta que no sea diez, las hojas se reparten por la rueda de diez */
    const slot=i=>G===10?i:Math.round(i*10/G)%10,posOf=i=>{const a=slot(i)*Math.PI/5;return [g.c[0]+g.ring*Math.sin(a),g.c[1]-g.ring*Math.cos(a)]};
    function words(ph){
      if(busy&&!ph)return;const s=ph||null,v=s?V.board(s.burnt,G):view(),pend=s?s.pend:pending(),n=next();
      section.dataset.completa=v.complete?'1':'0';h.replaceChildren(el('span','',String(v.marks)),el('small','',`de ${G} visitas`));
      dicho.textContent=(v.board>1?`Tabla ${v.board}. `:'')+V.leftText(v)+'.';premio.hidden=!o.prize;if(o.prize)premio.textContent=v.complete?`${o.prize}. ${o.prizeHow||'Enséñala en el local.'}`:`Al completarla: ${o.prize}.`;
      box.replaceChildren();const day=!s&&pend>0?list[burnt]:s?.day;
      if(v.complete){box.append(row('',can(o,'reserve')&&button('Reservar mesa','mo-b',()=>o.action?.('reserve')),(pend>0||o.demo)&&button('Sacar otra tabla','mo-b mo-b2',()=>{turned=true;sync();words();box.querySelector('button')?.focus({preventScroll:true})})))}
      else if(pend>0&&day){box.append(el('p','mo-f-nueva',`${pend===1?'Visita nueva':`${pend} visitas nuevas`}: ${V.longDate(day.date)}`),row('',button('Marcarla a fuego','mo-b mo-f-go',press),can(o,'reserve')&&button('Reservar mesa','mo-b mo-b2',()=>o.action?.('reserve'))))}
      else box.append(row('',can(o,'reserve')&&button('Reservar la próxima','mo-b',()=>o.action?.('reserve')),o.demo&&button('Probar con una visita más','mo-b mo-b2',()=>o.demo())));
      const from=(v.board-1)*G,mine=list.slice(from,from+v.marks);det.replaceChildren(el('summary','','Tus marcas'));det.hidden=!mine.length;for(const d of mine)det.append(el('p','',V.cap(V.fullDate(d.date))));
      spot.hidden=n<0;if(!busy)lv.fit();
    }
    const lv=level(side,fill,ph=>words(ph),()=>[{burnt:G,pend:1},{burnt:3,pend:2,day:{date:'2026-09-30'}},{burnt:3,pend:0}],sig);
    function sync(){const v=view();for(let i=0;i<10;i++){m[i]=0;heat[i]=0}for(let i=0;i<v.marks;i++)m[slot(i)]=1;m[10]=v.complete?1:0;heat[10]=0;p=0;target=next();place();k?.kick();if(still)frame(0,0)}
    function press(){if(target<0||down===2)return;auto=true;hold=true;k.kick();if(still)done()}
    function done(){
      const i=slot(target);m[i]=1;heat[i]=still?0:1;burnt++;turned=false;hold=auto=false;p=0;down=0;ended=1;target=-1;buzz(18);o.onSeen?.(burnt);
      const v=view();if(v.complete){m[10]=still?1:.001;heat[10]=still?0:.01}
      words();live.textContent=v.complete?`Tabla completa. ${o.prize||''}`:`Marcada. ${v.marks} de ${G}.`;setTimeout(()=>{if(ac.signal.aborted)return;target=next();place();k.kick()},still?0:1500);box.querySelector('button')?.focus({preventScroll:true});if(still)frame(0,0);
    }
    function place(){
      if(!W)return;const tall=tallNow(),t=topPx(section),s=tall?Math.min(W*1.3,(H-t)*1.36):Math.min((H-t)*1.24,W*.78),cx=tall?W/2:W*.69,cy=t+(H-t)/2;b=[cx-g.c[0]*s,cy-g.c[1]*s,s];
      const i=target>=0?target:Math.max(0,Math.min(G-1,view().marks)),q=posOf(i),r=Math.max(38,s*.07);spot.style.cssText=`left:${b[0]+q[0]*s-r}px;top:${b[1]+q[1]*s-r}px;width:${2*r}px;height:${2*r}px`;
      const w=s*.115;tool.style.cssText=`left:${b[0]+q[0]*s}px;top:${b[1]+q[1]*s}px;width:${w}px;height:${w*A.ironRatio}px;margin:${-w*A.ironHead}px 0 0 ${-w/2}px;transform-origin:50% ${w*A.ironHead}px`;hot[0]=q[0];hot[1]=q[1];
    }
    function pose(t){ /* 0 lejos · 1 apoyado */
      const show=target>=0||down>.01,z=down,s=b[2],away=target<0?1:0;tool.style.opacity=show?'1':'0';
      const bob=still?0:Math.sin(t*1.7)*.006*s*(1-z),dx=(1-z)*s*(.055+away*.7),dy=(1-z)*s*(.085+away*.5)+bob;ir.style.transform=`translate(${dx}px,${dy}px) rotate(-24deg) scale(${1.16-.16*z})`;sh.style.transform=`translate(${dx+(1-z)*s*.05+s*.008}px,${dy+(1-z)*s*.075+s*.012}px) rotate(-24deg)`;sh.style.opacity=String(.34+.3*z);
    }
    function frame(t,dt){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h||!ready)return false;if(f.w!==W||f.h!==H){W=f.w;H=f.h;place()}
      let move=target>=0&&!still;
      const goal=target>=0&&hold?1:0;down+=(goal-down)*(1-Math.exp(-dt*(goal?9:6)));if(Math.abs(goal-down)<.004)down=goal;else move=true;
      if(goal&&down>.93){p=Math.min(1,p+dt/1.15);const i=slot(target);m[i]=p;heat[i]=Math.min(1,p*1.6);hot[2]=1;smoke=Math.min(1,smoke+dt*2);move=true;if(p>=1&&!still)done()}
      else{hot[2]*=Math.exp(-dt*1.6);smoke=Math.max(0,smoke-dt*.24)}
      if(smoke>0||hot[2]>.01)move=true;
      for(let i=0;i<11;i++){if(i===slot(target)&&goal)continue;if(heat[i]>.004&&!(i===10&&m[10]<1)){heat[i]*=Math.exp(-dt*(i===10?.42:.62));move=true}else if(!(i===10&&m[10]<1))heat[i]=0}
      if(m[10]>0&&m[10]<1){m[10]=Math.min(1,m[10]+dt/2.6);heat[10]=Math.min(1,m[10]*1.5);move=true}
      const v4=(a,i)=>[a[i],a[i+1],a[i+2],a[i+3]];
      if(GL)GL.draw(tex,{uRes:[W,H],uBox:b,uC:g.c,uM0:v4(m,0),uM1:v4(m,4),uM2:v4(m,8),uH0:v4(heat,0),uH1:v4(heat,4),uH2:v4(heat,8),uHot:hot,uSm:smoke,uT:t%600});
      else flat();
      pose(t);section.dataset.quieto=move?'0':'1';return still||!move?false:undefined;
    }
    /* sin WebGL: la madera y, recortadas por marcas, las mismas quemaduras */
    function flat(){const q=c.width/W;x2.setTransform(q,0,0,q,0,0);x2.fillStyle='#090807';x2.fillRect(0,0,W,H);const [x,y,s]=b;x2.drawImage(ims[0],x,y,s,s);
      const cx=x+g.c[0]*s,cy=y+g.c[1]*s;for(let i=0;i<11;i++){if(!m[i])continue;x2.save();x2.globalAlpha=m[i];x2.beginPath();if(i===10)x2.arc(cx,cy,.166*s,0,7);else{const a=i*Math.PI/5-Math.PI/2;x2.moveTo(cx,cy);x2.arc(cx,cy,.335*s,a-Math.PI/10,a+Math.PI/10);x2.arc(cx,cy,.166*s,a+Math.PI/10,a-Math.PI/10,true)}x2.clip();x2.drawImage(ims[1],x,y,s,s);x2.restore()}
      for(const [x0,x1] of [[x,x+s*.12],[x+s,x+s*.88]]){const l=x2.createLinearGradient(x0,0,x1,0);l.addColorStop(0,'#090807');l.addColorStop(1,'rgba(9,8,7,0)');x2.fillStyle=l;x2.fillRect(Math.min(x0,x1)-1,0,s*.12+2,H)}}
    const k=clock(section,frame);
    /* el dedo aprieta sobre la marca: si suelta antes de tiempo, la quemadura se queda a medias y sigue donde estaba */
    spot.addEventListener('pointerdown',e=>{if(target<0||e.button)return;e.preventDefault();hold=true;auto=false;try{spot.setPointerCapture(e.pointerId)}catch{}k.kick();if(still)done()},sig);
    for(const n of ['pointerup','pointercancel','lostpointercapture'])spot.addEventListener(n,()=>{if(!auto)hold=false},sig);spot.addEventListener('contextmenu',e=>e.preventDefault(),sig);
    root.addEventListener('resize',()=>{busy=true;words();busy=false;lv.measure();k.kick();if(still)frame(0,0)},sig);
    words();sync();lv.measure();
    const loaded=Promise.all([img(A.wood),img(A.brand),drawn([ir,sh])]).then(([a,bb])=>{if(!a||!bb){section.classList.add('mo-sinfoto');section.dataset.ready='1';return}ims=[a,bb];if(GL){for(const [n,i] of [['uA',a],['uB',bb]]){tex[n]=GL.texture();GL.put(tex[n],i)}}ready=true;section.dataset.ready='1';frame(0,0);k.kick()});
    return {ready:loaded,press,update(v){if(v.visits)o.visits=v.visits;list=all();burnt=Math.min(burnt,list.length);sync();words()},
      state:()=>({burnt,total:list.length,pending:pending(),...view(),m:[...m].slice(0,11).map(v=>+v.toFixed(2)),p,down,target,still:section.dataset.quieto==='1',webgl:!!GL}),
      destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 16 · LA CONSERVA ══════════════════════════
     La cena de hoy, dentro de un tarro. Se cierra con su corcho y su etiqueta, y al año se abre sola. */
  const FS_JAR=`uniform sampler2D uImg,uTag,uCork;uniform vec4 uK,uL;uniform float uOn,uGlow,uT,uInk;${NOISE}${PLACE}
    void main(){vec2 u=at();float o=far(u);vec3 c=texture2D(uImg,clamp(u,0.,1.)).rgb;c*=smoothstep(0.,.13,u.x)*smoothstep(0.,.13,1.-u.x)*(1.-smoothstep(0.,.02,o));
      /* la vela de la mesa tiembla y su luz también */
      vec2 q=(u-vec2(.5045,.478))*vec2(1.,1.25);float r=dot(q,q),f=no(vec2(uT*3.1,2.))*.6+no(vec2(uT*8.3,9.))*.4-.5;c*=1.+uOn*f*.34*exp(-r*26.);c+=c*vec3(1.,.72,.4)*uGlow*exp(-r*9.)*.85;
      /* etiqueta: papel pegado a un cristal redondo */
      float lx=(u.x-uL.x)/uL.y;if(abs(lx)<.97){float bow=sqrt(1.-lx*lx),y=(u.y-(uL.z+(bow-1.)*.067))/uL.w;if(y>0.&&y<1.){float t=.5+asin(lx)/2.9;vec4 w=texture2D(uTag,vec2(t,y));c=mix(c,c*vec3(.20,.13,.11),w.a*uInk);}}
      /* corcho: dentro del cuello se ve a través del cristal */
      vec2 k=(u-uK.xy)/uK.zw;if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){vec4 t=texture2D(uCork,k);float ex=(u.x-.503)/.166,rim=.111+.020*sqrt(max(0.,1.-ex*ex));float in_=smoothstep(rim-.004,rim+.006,u.y);
        vec3 w=t.rgb*(.58+.26*uGlow+.10*(1.-k.y))*vec3(1.,.93,.84);w*=1.-.34*in_;vec3 g=w+c*(.35+.65*in_);c=mix(c,mix(w,g,max(in_,.25)),t.a);}
      /* al abrirse, la luz sale por la boca */
      vec2 m=u-vec2(.503,.112);float y=-m.y;if(uGlow>0.&&y>-.03){float w=.15+max(y,0.)*.42,b=exp(-m.x*m.x/(w*w))*exp(-max(y,0.)*3.4)*smoothstep(-.03,.03,y);c+=vec3(1.,.70,.34)*b*uGlow*(.30+.42*fb(vec2(m.x*9.,y*7.-uT*.34)));
        for(int i=0;i<3;i++){float s=float(i),z=17.+s*9.;vec2 g=vec2(m.x*z+s*5.,(y-uT*(.055+s*.02))*z),id=floor(g),a=fract(g)-.5;float h=h2(id+s*17.),d=length(a-vec2(h-.5,h2(id+3.)-.5)*.7);c+=vec3(1.,.78,.44)*smoothstep(.10,.0,d)*step(.80,h)*b*uGlow*1.7;}}
      gl_FragColor=vec4(c,1.);}`;
  function conserva(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),A=o.media,id=o.id||'local',st=()=>{try{return o.storage||root.localStorage}catch{return null}},now=()=>o.now?.()||new Date();
    let saved=st()?V.load(st(),id,now(),o.tz):null,dish=0,ask='',note='',busy=false;const jar=()=>saved?V.jar(saved,now(),o.tz):{known:false};
    const dishes=[...new Set((o.visit?.dishes||[]).map(d=>String(d?.name??d).trim()).filter(Boolean))].slice(0,120),many=dishes.length>5,fresh=()=>V.make({date:o.visit?.date,people:o.visit?.people,dish:dishes[Math.max(0,dish)]},now(),o.tz);
    /* con la carta entera delante no se elige por el cliente: lo dice él */
    if(many)dish=-1;
    const stage=el('div','mo-c-foto'),c=el('canvas'),side=el('div','mo-c-lado'),lead=el('p','mo-lead'),h=el('h2','mo-h mo-c-h'),line=el('p','mo-c-dicho'),box=el('div'),live=el('p','mo-nota'),fill=el('div');c.setAttribute('aria-hidden','true');live.setAttribute('role','status');
    stage.append(c);side.append(lead,h,line,box,live,fill);if(o.stamp)side.append(el('p','mo-src',o.stamp));section.classList.add('mo-conserva');section.replaceChildren(stage,side);
    let GL=o.webgl===false?null:quad(c,FS_JAR,['uImg','uTag','uCork']),x2=GL?null:c.getContext('2d'),tex={},ims=null,tag=cv(1024,340),W=0,H=0,b=[0,0,1],ready=false;
    let y=0,vy=0,ink=0,glow=0,off=0;const people=n=>n===1?'una persona':n===2?'dos':`${n} personas`;
    const phase=()=>{const j=jar();return j.known?j.phase:fresh()?'nuevo':'vacio'},home=()=>({cerrado:1,abierto:2}[phase()]||0);/* 0 esperando · 1 puesto · 2 fuera */
    function words(ph){
      if(busy&&!ph)return;const j=ph?.jar||jar(),f=ph?.fresh||fresh(),p=ph?.phase||phase();if(!ph)section.dataset.fase=p;box.replaceChildren();
      const reserve=t=>can(o,'reserve')&&button(t,'mo-b',()=>o.action?.('reserve')),empty=button('Vaciar el tarro','mo-b mo-b2',()=>{ask='vaciar';words();box.querySelector('button')?.focus({preventScroll:true})});
      if(ask==='vaciar'&&!ph){lead.textContent='Tu tarro';h.textContent='¿Lo vaciamos?';line.textContent=`Se borra de ${here()} y no se puede recuperar.`;box.append(row('',button('Sí, vaciar','mo-b mo-b3',wipe),button('Volver','mo-b mo-b2',()=>{ask='';words();box.querySelector('button')?.focus({preventScroll:true})})))}
      else if(p==='nuevo'){
        lead.textContent=`Tu visita del ${V.longDate(f.date)}`;h.textContent='Guárdala en conserva';line.textContent='Dentro de un año el tarro se abre y te recuerda lo que comiste.';
        if(many){const l=el('label','mo-c-lista'),s=el('select');l.append(el('span','','¿Qué plato guardas?'),s);s.append(new Option('Elige un plato','-1'),...dishes.map((d,i)=>new Option(d,String(i))));s.value=String(dish);s.addEventListener('change',()=>{dish=+s.value;live.textContent=note='';write();k.kick();if(still)frame(0,0)});box.append(l)}
        else if(dishes.length>1){const g=el('div','mo-c-platos');g.setAttribute('role','group');g.setAttribute('aria-label','¿Qué plato guardas?');dishes.forEach((d,i)=>{const t=button(d,'mo-c-plato',()=>{dish=i;words();write();box.querySelectorAll('.mo-c-plato')[i]?.focus({preventScroll:true});k.kick();if(still)frame(0,0)});t.setAttribute('aria-pressed',String(i===dish));g.append(t)});box.append(el('p','mo-c-q','¿Qué plato guardas?'),g)}
        box.append(row('',button(`Cerrar el tarro en ${here()}`,'mo-b',close)),el('p','mo-c-ley',`Se guardan la fecha${f.people?', el plato y cuántos erais':' y el plato'}, solo en ${here()}. El restaurante no lo recibe y no se envía nada. Dura hasta el ${V.jar(f,now(),o.tz).untilText}; pasado ese día, se borra al volver a esta página.`));
      }else if(p==='cerrado'){
        lead.textContent=`${j.dish}, ${V.longDate(j.date)}`;h.textContent=j.left===1?'Se abre mañana':`Faltan ${j.left} días`;line.textContent=`El tarro se abre el ${j.opensText}. Nadie te va a escribir: si quieres un aviso, ponlo en tu calendario.`;
        box.append(row('',button('Ponerlo en mi calendario','mo-b',calendar),empty));if(o.demo)box.append(row('mo-c-demo',button('Ver el aniversario (ensayo)','mo-b mo-b2',()=>o.demo())));
      }else if(p==='abierto'){
        lead.textContent='Hace un año';h.textContent=j.dish;line.textContent=`${V.cap(j.when)}${j.people?`, mesa para ${people(j.people)}`:''}. ${o.offer?`${o.offer}.`:'¿Repetimos?'}`;box.append(row('',reserve('Reservar mesa'),empty),el('p','mo-c-ley',`El tarro estará abierto hasta el ${j.untilText}.`));
      }else{lead.textContent='La conserva';h.textContent='Aquí cabe tu próxima visita';line.textContent='Cuando comas con nosotros, podrás guardar ese día en un tarro.';box.append(row('',reserve('Reservar mesa')))}
      live.textContent=ph?'Este navegador no deja guardar el tarro.':note;if(!busy)lv.fit();
    }
    const lv=level(side,fill,ph=>words(ph),()=>{const f=fresh()||{v:1,date:'2026-09-30',dish:'Merluza en salsa verde',people:2},J=p=>({...V.jar(f,now(),o.tz),left:364,phase:p});return [...(fresh()?[{phase:'nuevo',fresh:f}]:[]),{phase:'cerrado',jar:J('cerrado')},{phase:'abierto',jar:J('abierto')}]},sig);
    const go=()=>{note='';words();write();k.kick();if(still)snap();box.querySelector('button')?.focus({preventScroll:true})};
    function close(){const f=fresh();if(!f)return;if(dish<0){live.textContent=note='Elige antes el plato.';box.querySelector('select')?.focus({preventScroll:true});return}if(!st()||!V.store(st(),id,f)){note='Este navegador no deja guardar el tarro.';words();return}saved=f;buzz(22);go();live.textContent=note=`Tarro cerrado. Está solo en ${here()}.`}
    function wipe(){if(st()&&!V.drop(st(),id)){note='No se ha podido borrar. Borra los datos de esta web en tu navegador.';ask='';words();return}saved=null;ask='';go();live.textContent=note='Tarro vacío. Ya no queda nada guardado.'}
    function calendar(){const t=V.ics(jar(),{place:o.place,url:o.url,now:now()}),a=el('a'),u=URL.createObjectURL(new Blob([t],{type:'text/calendar;charset=utf-8'}));a.href=u;a.download='tarro-aniversario.ics';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)}
    /* etiqueta escrita a mano */
    function write(){
      const j=jar(),f=j.known?j:fresh()&&{date:fresh().date,dish:dish<0?'':fresh().dish},x=tag.getContext('2d'),w=tag.width,hh=tag.height;x.clearRect(0,0,w,hh);if(!f){if(ready)putTag();return}
      x.fillStyle='#000';x.textAlign='center';x.textBaseline='middle';const words=f.dish.split(' '),fitText=(l,max)=>{let s=max;x.font=`400 ${s}px ${HAND}`;const m=Math.max(...l.map(t=>x.measureText(t).width));if(m>w*.70){s*=w*.70/m;x.font=`400 ${s}px ${HAND}`}return s};
      let L=[f.dish];if(f.dish.length>15&&words.length>1){let best=[f.dish],bw=1e9;for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),z=words.slice(i).join(' '),mm=Math.max(a.length,z.length);if(mm<bw){bw=mm;best=[a,z]}}L=best}
      const s=fitText(L,L.length>1?92:108),y0=hh*(L.length>1?.30:.38);L.forEach((t,i)=>x.fillText(t,w/2,y0+i*s*.94));x.font=`400 54px ${HAND}`;const [Y,Mo,D]=f.date.split('-');x.fillText(`${+D} · ${+Mo} · ${Y}`,w/2,hh*.82);if(ready)putTag();
    }
    const putTag=()=>{if(GL)GL.put(tex.uTag,tag,true)};
    /* posiciones del corcho: esperando encima, puesto y fuera */
    const K={w:.35,h:.35*A.corkRatio},seat=-.0125,wait=-.15;
    function snap(){const g=home();y=g===1?seat:wait;off=g===2?1:0;vy=0;ink=saved?1:.62;glow=g===2?1:0;if(ready)frame(0,0)}
    function place(){const tall=tallNow(),t=topPx(section);let s,cx,cy;if(tall){s=Math.min((H-t)*.94,W*1.5);cx=W/2;cy=t+(H-t)*.5}else{s=Math.min((H-t)*.93,W*.7);cx=W*.70;cy=t+(H-t)*.5}b=[cx-.503*s,cy-.365*s,s]}
    function frame(t,dt){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h||!ready)return false;if(f.w!==W||f.h!==H){W=f.w;H=f.h;place()}
      const g=home();if(!still){
        if(g===1){vy+=1.9*dt;y+=vy*dt;off=Math.max(0,off-dt*4);if(y>seat){y=seat;if(vy>.25)buzz(12);vy=vy>.12?-vy*.16:0}}
        else{const to=g===2?-.62:wait+Math.sin(t*1.25)*.008;vy=0;y+=(to-y)*(1-Math.exp(-dt*(g===2?2.4:4)));off+=((g===2?1:0)-off)*(1-Math.exp(-dt*1.6))}
        ink+=((saved?1:.62)-ink)*Math.min(1,dt*3);glow+=((g===2?1:0)-glow)*(1-Math.exp(-dt*1.7))}
      const kx=.503-K.w/2+off*.10,v={uRes:[W,H],uBox:b,uK:[kx,y,K.w,K.h],uL:[.5005,.2355,.697,.142],uOn:still?0:1,uGlow:still?glow*.8:glow,uT:t%600,uInk:ink*.92};
      if(GL)GL.draw(tex,v);else flat(kx);section.dataset.corcho=g===1&&y===seat?'puesto':'fuera';return still?false:undefined;
    }
    function flat(kx){const q=c.width/W,[x,yy,s]=b;x2.setTransform(q,0,0,q,0,0);x2.fillStyle='#000';x2.fillRect(0,0,W,H);x2.drawImage(ims[0],x,yy,s,s);
      const n=28,lw=.471*s,lx=x+.265*s;x2.globalAlpha=ink*.85;for(let i=0;i<n;i++){const a=(i+.5)/n*2-1,bow=Math.sqrt(1-a*a),T=q=>clamp(.5+Math.asin(clamp(q,-1,1))/2.9),t0=T(i/n*2-1),t1=T((i+1)/n*2-1);x2.drawImage(tag,t0*tag.width,0,Math.max(1,(t1-t0)*tag.width),tag.height,lx+i*lw/n,yy+(.697-(1-bow)*.067)*s,lw/n+.7,.142*s)}x2.globalAlpha=1;
      x2.globalAlpha=home()===2?0:1;x2.filter='brightness(.62)';x2.drawImage(ims[1],x+kx*s,yy+y*s,K.w*s,K.h*s);x2.filter='none';x2.globalCompositeOperation='lighter';x2.globalAlpha=.7;const S=ims[0].width;x2.drawImage(ims[0],.3*S,.13*S,.41*S,.08*S,x+.3*s,yy+.13*s,.41*s,.08*s);x2.globalCompositeOperation='source-over';x2.globalAlpha=1;
      for(const [x0,x1] of [[x,x+s*.13],[x+s,x+s*.87]]){const l=x2.createLinearGradient(x0,0,x1,0);l.addColorStop(0,'#000');l.addColorStop(1,'rgba(0,0,0,0)');x2.fillStyle=l;x2.fillRect(Math.min(x0,x1)-1,0,s*.13+2,H)}}
    const k=clock(section,frame);root.addEventListener('resize',()=>{lv.measure();k.kick();if(still)frame(0,0)},sig);
    words();lv.measure();
    const loaded=Promise.all([img(A.jar),img(A.cork),face(`400 80px ${HAND}`,'Merluza áéñ 2026',()=>write())]).then(([a,q])=>{if(!a||!q){section.classList.add('mo-sinfoto');section.dataset.ready='1';return}ims=[a,q];if(GL){for(const n of ['uImg','uTag','uCork'])tex[n]=GL.texture();GL.put(tex.uImg,a);GL.put(tex.uCork,q)}ready=true;write();snap();section.dataset.ready='1';frame(0,0);k.kick()});
    return {ready:loaded,close,wipe,refresh(){saved=st()?V.load(st(),id,now(),o.tz):null;ask='';go()},state:()=>({phase:phase(),saved:saved&&{...saved},y,glow,ink,cork:section.dataset.corcho,webgl:!!GL}),destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 17 · EL RETORNO ══════════════════════════
     Tres platos que ya no están en la carta, bajo sus campanas en la barra de pase. Se levantan, se vota uno
     y su lámpara se queda encendida. Vuelve el que el local confirma. */
  const FS_PASS=`uniform vec2 uRes;uniform vec4 uP0,uP1,uP2;uniform vec3 uS;uniform float uT,uD;${NOISE}
    void one(vec2 p,vec4 q,float s,inout vec3 c,inout float l){if(q.z<=0.)return;vec2 d=(p-q.xy)/q.z;float r=dot(d,d);l+=q.w*exp(-r*.62);c+=vec3(1.,.66,.33)*q.w*(exp(-r*1.15)*.17+exp(-r*.32)*.05);
      float y=-d.y+.35;if(s>0.&&y>0.){float w=.34+y*.22,x=d.x+(fb(vec2(d.x*1.6+q.x,y*1.5-uT*.28))-.5)*y*1.1;c+=vec3(1.,.93,.85)*exp(-x*x/(w*w))*smoothstep(0.,.5,y)*exp(-y*1.25)*pow(fb(vec2(x*4.2,y*2.7-uT*.55)),2.)*s*.62;}}
    void main(){vec2 p=v*uRes;vec3 c=vec3(0.);float l=0.;one(p,uP0,uS.x,c,l);one(p,uP1,uS.y,c,l);one(p,uP2,uS.z,c,l);gl_FragColor=vec4(c,uD*(1.-clamp(l,0.,1.)));}`;
  function retorno(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),A=o.media,q=V.poll(o,o.now?.(),o.tz),n=q.dishes.length;
    let mine=q.dishes.some(d=>d.id===o.mine)?o.mine:null,votes=o.votes||null,sending=null,note='',peek=0,T=0;
    const back=el('div','mo-r-barra'),head=el('header','mo-r-cab'),lead=el('p','mo-lead'),h=el('h2','mo-h mo-r-h'),line=el('p','mo-r-dicho'),grid=el('div','mo-r-platos'),foot=el('div','mo-r-pie'),live=el('p','mo-nota'),c=el('canvas','mo-r-luz');back.style.backgroundImage=`url("${A.pass}")`;c.setAttribute('aria-hidden','true');live.setAttribute('role','status');
    head.append(lead,h,line);foot.append(live);section.classList.add('mo-retorno');section.dataset.fase=q.known?q.phase:'sin-datos';section.style.setProperty('--n',String(n||1));section.replaceChildren(back,grid,c,head,foot);
    const it=q.dishes.map((d,i)=>{
      const a=el('article','mo-r-plato'),hole=el('div','mo-r-hueco'),shd=el('div','mo-r-sombra'),im=pic(d.src),dome=button('','mo-r-campana',()=>{lift(i,true);cap.querySelector('button')?.focus({preventScroll:true})}),cap=el('div','mo-r-texto'),nm=el('h3','',d.name),since=el('p','mo-r-de',d.note||''),res=el('p','mo-r-res'),bar=el('div','mo-r-tira'),bt=button('','mo-b',()=>vote(i));
      im.alt='';if(d.round)im.classList.add('mo-r-redonda');hole.append(shd,im,dome);dome.append(pic(A.cloche));dome.setAttribute('aria-label',`Levantar la campana: ${d.name}`);dome.disabled=q.phase==='vuelve'&&d.id!==q.winner.id;bar.setAttribute('aria-hidden','true');bar.append(el('i'));since.hidden=!d.note;cap.append(nm,since,bt);a.append(hole,cap);if(d.allergens){const de=el('details','mo-al');de.append(el('summary','','Alérgenos'),el('p','',d.allergens));cap.append(de)}cap.append(res,bar);
      a.dataset.plato=d.id;/* el que vuelve va en el centro */if(q.phase==='vuelve'){const w=q.dishes.indexOf(q.winner);a.style.order=i===w?2:n===3&&i===(w===0?1:0)?1:3}grid.append(a);return {d,a,hole,dome,res,bar,bt,cap,up:false,steam:0,lamp:.5,g:null};
    });
    const lit=i=>{const x=it[i];if(q.phase==='vuelve')return x.d.id===q.winner.id?1:.12;return mine?x.d.id===mine?1.1:.34:x.up?.86:.5};
    function lift(i,now){const x=it[i];if(x.up||q.phase==='vuelve'&&x.d.id!==q.winner.id)return;x.up=true;x.steam=now&&!still?1.25:.55;x.a.dataset.arriba='1';x.dome.tabIndex=-1;x.dome.setAttribute('aria-hidden','true');x.dome.inert=true;buzz(8);k?.kick();if(still)frame(0,0)}
    function words(){
      const t=V.tally(votes,q.dishes),show=t.known&&t.total>0&&(mine||q.phase!=='abierta');
      if(!q.known){lead.textContent='El retorno';h.textContent='Ahora no hay votación';line.textContent='Cuando saquemos platos de la carta, aquí podrás pedir que vuelva uno.'}
      else if(q.phase==='vuelve'){lead.textContent='Lo pedisteis y vuelve';h.textContent=q.winner.name;line.textContent=q.here?'Ya está en la carta.':`En la carta desde el ${q.fromText}.`}
      else{lead.textContent=q.phase==='cerrada'?'Votación cerrada':'Ya no están en la carta';h.textContent=q.phase==='cerrada'?'Gracias por votar':'¿Cuál vuelve?';line.textContent=q.phase==='cerrada'?'El restaurante dirá aquí qué plato vuelve y desde qué día.':`Levanta las campanas y vota uno.${o.by?` El voto sale por ${o.by} y lo envías tú.`:''}${q.endsText?` ${q.endsText}.`:''}`}
      it.forEach((x,i)=>{const r=show?t.rows[i]:null,me=mine===x.d.id,win=q.phase==='vuelve'&&x.d.id===q.winner.id;x.a.dataset.mio=me?'1':'0';x.a.dataset.gana=win?'1':'0';x.res.hidden=x.bar.hidden=!r&&(q.phase!=='abierta'||!votes);x.res.dataset.nada=x.bar.dataset.nada=r?'0':'1';if(r){x.res.textContent=`${r.text} · ${Math.round(r.share*100)} %`;x.bar.firstChild.style.width=`${(r.share*100).toFixed(1)}%`}
        x.bt.hidden=q.phase==='cerrada'||q.phase==='vuelve'&&!(win&&can(o,'reserve'));x.bt.textContent=win?'Reservar para probarlo':sending===x.d.id?'Guardando…':me?o.by?'Escribirlo otra vez':'Tu voto':mine?'Cambiar a este':'Que vuelva';x.bt.className=me||mine?'mo-b mo-b2':'mo-b';if(q.phase==='abierta')x.bt.setAttribute('aria-pressed',String(me));x.bt.setAttribute('aria-label',win?`Reservar para probar ${x.d.name}`:`${x.bt.textContent}: ${x.d.name}`)});
      live.textContent=note||(show&&o.stamp?`Votos: ${o.stamp}.`:'');
    }
    /* el voto se da por hecho cuando la página dice que se ha guardado; repetir la petición lleva la misma clave */
    async function vote(i){
      const x=it[i];if(q.phase==='vuelve'){o.action?.('reserve',{dish:x.d.id});return}if(sending||q.phase!=='abierta')return;lift(i,true);if(mine===x.d.id&&!o.by)return;
      sending=x.d.id;note='';words();let r=false;try{r=await o.action?.('vote',{dish:x.d.id,previous:mine})}catch{}if(ac.signal.aborted)return;sending=null;
      if(r===false||r==null)note=o.by?'No se ha podido escribir el mensaje. Inténtalo otra vez.':'No se ha podido guardar el voto. Inténtalo otra vez.';else{mine=x.d.id;if(r.votes)votes=r.votes;note=o.by?`Tu voto por ${x.d.name} está escrito en ${o.by}. Cuenta cuando lo envías.`:`Tu voto: ${x.d.name}. Puedes cambiarlo mientras esté abierta.`;again(x.a,'mo-votado');buzz(20)}
      words();k.kick();if(still)frame(0,0);x.bt.focus({preventScroll:true});
    }
    let GL=o.webgl===false||!n?null:quad(c,FS_PASS,[],true),W=0,H=0;if(!GL)c.remove();
    function measure(){const s=section.getBoundingClientRect();for(const x of it){const r=x.hole.getBoundingClientRect();x.g=[r.x-s.x+r.width/2,r.y-s.y+r.height/2,r.width/2]}}
    function frame(t,dt){
      T=t;if(!GL)return false;const f=fit(c,null,1);if(!f.w||!f.h)return false;if(f.w!==W||f.h!==H||!it[0]?.g){W=f.w;H=f.h;measure()}
      let busy=false;for(let i=0;i<n;i++){const x=it[i],w=lit(i),d=w-x.lamp;x.lamp=still?w:x.lamp+d*(1-Math.exp(-dt*3.2));if(x.up){busy=true;x.steam+=((q.phase==='vuelve'||mine===x.d.id?.8:.42)-x.steam)*(1-Math.exp(-dt*.7))}if(Math.abs(d)>.004)busy=true}
      const P=i=>it[i]?[...it[i].g,it[i].lamp]:[0,0,0,0];GL.draw({},{uRes:[W,H],uP0:P(0),uP1:P(1),uP2:P(2),uS:[0,1,2].map(i=>it[i]?.up?it[i].steam:0),uT:still?3:t%600,uD:.62});return still||!busy?false:undefined;
    }
    const k=clock(section,frame),ro=root.ResizeObserver?new ResizeObserver(()=>{W=0;k.kick();if(still)frame(0,0)}):null;ro?.observe(grid);
    words();
    /* sin movimiento, o con la votación cerrada, todo está a la vista desde el principio */
    if(still||q.phase==='cerrada')it.forEach((x,i)=>lift(i));if(mine)it.forEach((x,i)=>x.d.id===mine&&lift(i));
    /* al llegar, la primera campana se asoma para que se entienda; si gana un plato, se levanta la suya */
    const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting)||peek)return;peek=1;io.disconnect();if(q.phase==='vuelve')setTimeout(()=>lift(it.findIndex(x=>x.d.id===q.winner.id),true),still?0:500);else if(!still&&it[0]&&!it.some(x=>x.up))again(it[0].a,'mo-asoma')},{threshold:.45});if(n)io.observe(grid);
    const loaded=drawn(it.flatMap(x=>[...x.hole.querySelectorAll('img')])).then(()=>{section.dataset.ready='1';W=0;frame(0,.016);k.kick()});
    return {ready:loaded,lift:i=>lift(i,true),vote,state:()=>({phase:section.dataset.fase,mine,up:it.map(x=>x.up),lamps:it.map(x=>+x.lamp.toFixed(2)),sending,webgl:!!GL}),destroy(){ac.abort();io.disconnect();ro?.disconnect();k.stop();GL?.free();section.replaceChildren()}};
  }
  Object.assign(M,{fuego,conserva,retorno});
})(window);
