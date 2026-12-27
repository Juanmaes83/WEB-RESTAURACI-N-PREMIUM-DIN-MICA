/* Momentos · lote 6 «Marca y oficio» (27/12/2026): La Cuchara, Mundo en Miniatura y Una Barra, Cien Años.
   Momentos.cuchara|mundo|barra(sección, opciones) → {ready,state,destroy,…}. Necesita momentos-datos.js, momentos.js,
   momentos-cena(-datos).js y momentos-oficio-datos.js. Mismas reglas que los lotes anteriores:
   · Nombres, textos, precios, alérgenos y fechas salen del local y son HTML: se leen y se pulsan sin fotos, sin WebGL y sin movimiento.
   · Nada secuestra la página: la cuchara se gira arrastrando de lado, la cámara sube con su botón o su mando y los años se eligen.
   · La gente de la paella no va en el plato, y se dice. Las décadas de la barra son recreaciones, y se dice siempre.
   · Sin dos fechas de verdad no hay historia: la pieza no se monta.
   DORMIDO: ver docs/MOMENTOS-LOTE-6.md. */
(function(root){
  'use strict';
  const doc=root.document,M=root.Momentos,D=root.MomentosOficioDatos,smooth=D.smooth,{clamp,mix,el,img,cv,calm,fit,button,clock,quad,framing,level}=M._kit;
  const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.3+no(p*4.3+3.)*.15;}`;
  const tallNow=()=>root.matchMedia('(max-aspect-ratio:105/100)').matches;
  const can=(o,k)=>!o.can||o.can.includes(k);
  const topPx=n=>parseFloat(root.getComputedStyle(n).getPropertyValue('--mo-top'))||0;
  const row=(cls,...n)=>{const d=el('div','mo-cta '+(cls||''));d.append(...n.filter(Boolean));return d};
  const expo=(dt,k)=>1-Math.exp(-dt*k);
  /* textura cuadrada de potencia de dos: así el navegador la reduce sin que centellee al alejarse */
  function mip(G,im,w,h){const gl=G.gl,c=cv(w,h);c.getContext('2d').drawImage(im,0,0,w,h);const t=G.texture();G.put(t,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);c.width=c.height=1;return t}

  /* ══════════════════════════ 18 · LA CUCHARA ══════════════════════════
     Una cuchara de plata y, en su cuenco, el local entero reflejado y curvo. Se gira y pasa de un espacio a otro; se entra y la foto se endereza. */
  /* forma del cuenco medida sobre la foto, con 3 px de error: centro y medias medidas en altos de foto */
  const BOWL={c:[.49897*.746575,.378639],a:.245075*.746575,b:.304152};
  const FS_SPOON=`uniform sampler2D uS,uR0,uR1,uR2;uniform vec2 uRes,uC,uBow,uHalf,uCovB,uTip;uniform float uSc,uAng,uU,uK,uT,uVel,uRef;uniform vec3 uTint;${NOISE}
    vec2 mr(vec2 u){return 1.-abs(mod(u,2.)-1.);}
    vec3 room(vec2 u,float w){vec3 c=vec3(0.);float n=0.;
      for(int i=0;i<3;i++){float l=mod(u.x-float(i)+1.,3.)-1.;float a=smoothstep(-w,w,l)*(1.-smoothstep(1.-w,1.+w,l));vec2 q=mr(vec2(l,u.y));vec3 t=i==0?texture2D(uR0,q).rgb:i==1?texture2D(uR1,q).rgb:texture2D(uR2,q).rgb;c+=t*a;n+=a;}return c/max(n,.001);}
    void main(){vec2 d=v*uRes-uC;float ca=cos(uAng),sa=sin(uAng);vec2 l=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y)/uSc;vec2 q=uBow+l;
      vec3 ph=texture2D(uS,vec2(q.x/.746575,q.y)).rgb*step(0.,q.x)*step(q.x,.746575)*step(0.,q.y)*step(q.y,1.);
      float t=l.y/uHalf.y,s=l.x/(uHalf.x*(1.+.105*t+.031*t*t)),r=sqrt(s*s+t*t),L=dot(ph,vec3(.333));
      /* espejo convexo: el centro casi plano y el borde lo recoge todo */
      float m=1.+.42*r*r+1.1*pow(min(r,1.),7.);vec2 e=d/uRef*m+uTip*(1.-r*r);
      vec2 ua=vec2(uU+.5+e.x/1.506,.5+e.y),ub=vec2(uU+.5,.5)+(v-.5)*uCovB;vec2 u=mix(ua,ub,uK);
      vec3 rf=room(u,mix(.12,.004,uK));float hot=dot(rf,vec3(.3,.6,.1));
      /* plata: devuelve la sala un poco fría, con su propio brillo encima */
      vec3 sil=rf*vec3(.97,1.,1.04)*(.44+1.12*L);sil/=1.+max(0.,hot-.45)*.55;sil+=pow(L,3.)*vec3(.115,.12,.13)+hot*hot*.12;
      float g=l.x*.8+l.y*.35-uVel*.11+sin(uT*.37)*.012;sil+=vec3(1.,.98,.95)*exp(-pow((g+.105)/.016,2.))*.10*smoothstep(1.,.72,r)*(1.+abs(uVel)*1.2);
      sil*=1.-.62*smoothstep(.80,1.,r);sil+=(no(vec2(l.x*900.,l.y*60.))-.5)*.014;
      vec3 back=ph*mix(vec3(1.),uTint*2.4,.42);back*=smoothstep(.05,.13,L)*.9+.1;
      vec3 c=mix(sil,rf,uK);float in_=1.-smoothstep(.975,.995,r);c=mix(back,c,in_);
      gl_FragColor=vec4(c,1.);}`;
  function cuchara(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),A=o.media,rooms=D.rooms(o.rooms),n=rooms.length;
    if(!n){section.hidden=true;return {ready:Promise.resolve(),state:()=>({known:false}),destroy(){}}}
    const stage=el('div','mo-k-foto'),c=el('canvas'),side=el('div','mo-k-lado'),lead=el('p','mo-lead',o.brand||''),h=el(o.heading||'h2','mo-h mo-k-h'),line=el('p','mo-k-dicho'),tabs=el('div','mo-k-sitios'),box=el('div'),fill=el('div'),live=el('p','mo-sr');c.setAttribute('aria-hidden','true');live.setAttribute('role','status');
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Espacios del local');const tab=rooms.map((r,i)=>button(r.name,'mo-k-sitio',()=>go(i)));tabs.append(...tab);tabs.hidden=n<2;
    stage.append(c);side.append(lead,h,line,tabs,box,fill);if(o.stamp)side.append(el('p','mo-src',o.stamp));side.append(live);section.classList.add('mo-cuchara');section.replaceChildren(stage,side);
    let GL=o.webgl===false?null:quad(c,FS_SPOON,['uS','uR0','uR1','uR2']),x2=GL?null:c.getContext('2d'),tex={},ims=[],tint=[],W=0,H=0,ready=false,B=null;
    let i=0,lon=0,goal=0,vel=0,zoom=0,inside=false,drag=null,tip=[0,0],aim=[0,0];
    function words(ph){
      const r=rooms[ph?ph.i:i],on=ph?ph.inside:inside;h.textContent=r.name;line.textContent=r.text;tab.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===(ph?ph.i:i))));if(!ph)section.dataset.dentro=on?'1':'0';
      box.replaceChildren(on?row('',can(o,'reserve')&&button('Reservar aquí','mo-b',()=>o.action?.('reserve',{room:r.id})),button('Volver a la cuchara','mo-b mo-b2',()=>enter(false))):row('',button('Entrar','mo-b',()=>enter(true)),can(o,'reserve')&&button('Reservar mesa','mo-b mo-b2',()=>o.action?.('reserve'))));lv.fit();
    }
    const lv=level(side,fill,ph=>words(ph),()=>rooms.flatMap((_,k)=>[{i:k,inside:false},{i:k,inside:true}]),sig);
    const kick=()=>{k.kick();if(still)settle()};
    function settle(){lon=goal;vel=0;zoom=inside?1:0;if(ready)frame(0,0)}
    function pick(k){if(k===i)return;i=k;words();live.textContent=rooms[i].name}
    function go(k){goal=D.turn(lon,k);pick(k);kick()}
    function enter(v){inside=v;words();live.textContent=v?`Dentro: ${rooms[i].name}`:'La cuchara';box.querySelector('button')?.focus({preventScroll:true});kick()}
    /* en apaisado la cuchara va tumbada y el cuenco es ancho, como la sala; en vertical, de pie */
    function place(){const t=topPx(section),tall=tallNow(),V=H-t;let s,ang,cx,cy;if(tall){s=Math.min(V*.86/(2*BOWL.b),W*.86/(2*BOWL.a));ang=0;cx=W/2;cy=t+V*.03+s*(BOWL.b+.004)+Math.max(0,(V*.9-s*2*BOWL.b)/3)}else{s=Math.min(W*.545/(2*BOWL.b),V*.82/(2*BOWL.a));ang=-Math.PI/2-.14;cx=W*.675;cy=t+V*.5}
      const cw=W*V>0?Math.max(W/1.506,H):1;B={s,ang,cx,cy,ref:1.86*2*s*(tall?BOWL.b*.92:BOWL.a),cov:[W/(cw*1.506),H/cw]}}
    function frame(t,dt){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h||!ready)return false;if(f.w!==W||f.h!==H){W=f.w;H=f.h;place()}
      if(dt){if(!drag){const a=(goal-lon)*26-vel*8.4;vel+=a*dt;lon+=vel*dt}zoom=clamp(zoom+(inside?1:-1)*dt/1.55);for(const j of [0,1])tip[j]+=(aim[j]-tip[j])*expo(dt,3)}
      const e=smooth(zoom),K=smooth(clamp((zoom-.12)/.88)),sway=still?0:Math.sin(t*.46)*.035*(1-e),U=(lon+sway)/D.SPAN,S=B.s*Math.pow(7.5,e),cx=mix(B.cx,W/2,e),cy=mix(B.cy,H/2,e)+(still?0:Math.sin(t*.6)*3*(1-e)),ang=B.ang+(still?0:Math.sin(t*.46)*.008-clamp(vel,-3,3)*.012)*(1-e);
      if(GL){const w=((U%3)+3)%3,a=Math.floor(w),b=w-a,T=[0,1,2].map(j=>mix(tint[a%3][j],tint[(a+1)%3][j],b));GL.draw(tex,{uRes:[W,H],uC:[cx,cy],uBow:BOWL.c,uHalf:[BOWL.a,BOWL.b],uCovB:B.cov,uTip:still?[0,0]:[tip[0]*.05,tip[1]*.04],uSc:S,uAng:ang,uU:U,uK:K,uT:t%600,uVel:clamp(vel,-3,3),uRef:B.ref,uTint:T})}else flat(U,K,S,cx,cy,ang);
      section.dataset.quieto=Math.abs(goal-lon)<.004&&Math.abs(vel)<.01&&(zoom===0||zoom===1)&&!drag?'1':'0';return still||(section.dataset.quieto==='1'&&(zoom===1||!GL))?false:undefined;
    }
    /* sin WebGL: la foto dentro del cuenco, sin curvar */
    function flat(U,K,S,cx,cy,ang){
      const q=c.width/W,r=ims[1+(((Math.round(U)%3)+3)%3)];x2.setTransform(q,0,0,q,0,0);x2.fillStyle='#000';x2.fillRect(0,0,W,H);const cover=(x,y,w,hh)=>{const s=Math.max(w/r.width,hh/r.height);x2.drawImage(r,x+(w-r.width*s)/2,y+(hh-r.height*s)/2,r.width*s,r.height*s)};
      if(K>.5){cover(0,0,W,H);return}x2.save();x2.translate(cx,cy);x2.rotate(ang);const egg=z=>{for(let j=0;j<=80;j++){const a=j/80*Math.PI*2,t=-Math.cos(a)*z,w=BOWL.a*Math.sin(a)*(1+.105*t+.031*t*t)*z;x2[j?'lineTo':'moveTo'](w*S,t*BOWL.b*S)}};x2.save();x2.beginPath();egg(1.02);x2.rect(-.075*S,.28*S,.15*S,S);x2.clip();x2.drawImage(ims[0],-BOWL.c[0]*S,-BOWL.c[1]*S,.746575*S,S);x2.restore();x2.beginPath();egg(.985);x2.clip();x2.rotate(-ang);const ex=(tallNow()?BOWL.a:BOWL.b)*S*1.12,ey=(tallNow()?BOWL.b:BOWL.a)*S*1.12;cover(-ex,-ey,2*ex,2*ey);
      x2.rotate(ang);x2.globalCompositeOperation='soft-light';x2.drawImage(ims[0],-BOWL.c[0]*S,-BOWL.c[1]*S,.746575*S,S);x2.restore();
    }
    const k=clock(section,frame);
    if(n>1){
      stage.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,at:e.timeStamp,id:e.pointerId};vel=0;try{stage.setPointerCapture(e.pointerId)}catch{}k.kick()},sig);
      stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dt=Math.max(1,e.timeStamp-drag.at)/1000,d=-dx/Math.min(W*.8,640)*D.SPAN;lon+=d;vel=mix(vel,d/dt,.4);drag.x=e.clientX;drag.at=e.timeStamp;k.kick();if(still)frame(0,0)},sig);
      for(const m of ['pointerup','pointercancel'])stage.addEventListener(m,e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;vel=clamp(vel,-5,5);const s=Math.round((lon+vel*.16)/D.SPAN);goal=s*D.SPAN;pick(D.facing(goal,n));kick()},sig);
    }
    stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){aim=[(e.clientX/Math.max(1,W)-.5)*2,((e.clientY-stage.getBoundingClientRect().top)/Math.max(1,H)-.5)*2]}},sig);
    /* Safari no da el foco al botón que se pulsa: la tecla se escucha en la página, solo con la pieza a la vista */
    doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&inside&&k.visible())enter(false)},sig);
    root.addEventListener('resize',()=>{lv.measure();k.kick();if(still)frame(0,0)},sig);
    words();lv.measure();
    const loaded=Promise.all([img(A.spoon),...rooms.map(r=>img(r.src))]).then(l=>{
      if(ac.signal.aborted)return;if(l.some(x=>!x)){section.classList.add('mo-sinfoto');section.dataset.ready='1';return}
      ims=[l[0],...[0,1,2].map(j=>l[1+j%n])];if(GL){const p=cv(1,1).getContext('2d',{willReadFrequently:true});tint=[0,1,2].map(j=>{p.drawImage(ims[1+j],0,0,1,1);const a=p.getImageData(0,0,1,1).data;return [a[0]/255+.12,a[1]/255+.12,a[2]/255+.12]});
      tex.uS=GL.texture();GL.put(tex.uS,l[0]);const t=l.slice(1).map(r=>mip(GL,r,2048,1024));for(const j of [0,1,2])tex['uR'+j]=t[j%n]}
      ready=true;section.dataset.ready='1';frame(0,0);k.kick()});
    return {ready:loaded,go,enter,state:()=>({known:true,room:rooms[i].id,i,lon,goal,zoom,inside,dragging:!!drag,still:section.dataset.quieto==='1',webgl:!!GL}),
      destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 19 · MUNDO EN MINIATURA ══════════════════════════
     Un campo amarillo con gente trabajando. La cámara sube, atraviesa las nubes, que son vapor, y resulta ser la paella. */
  /* cada foto lleva dentro la siguiente. Medidas en anchos de la foto «entera» */
  const NEST={table:[-.388889,-.388889,1.777778],near:[.340625,.355556,.298611],men:[.469080,.454121,.104397]};
  /* pies y alto de los cuatro que trabajan: x, y, alto, ritmo */
  const near=(x,y,hh)=>[NEST.near[0]+x*NEST.near[2],NEST.near[1]+y*NEST.near[2],hh*NEST.near[2]];
  const MEN=[[...near(.566,.552,.108),.9],[...near(.745,.577,.105),1.3],[...near(.357,.676,.095),1.9],[...near(.786,.758,.108),1.7]];
  const FS_WORLD=`uniform sampler2D uTb,uL0,uL1,uL2;uniform vec2 uRes,uOff;uniform vec4 uCam,uF0,uF1,uF2,uF3;uniform vec3 uN1,uN2;uniform float uTilt,uT,uP,uDof,uLive;${NOISE}
    /* vapor: cada octava girada, para que no se note la rejilla */
    float va(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*no(p);p=mat2(.80,.60,-.60,.80)*p*2.07+11.3;a*=.5;}return s;}
    float in_(vec2 u,float f){vec2 a=smoothstep(vec2(0.),vec2(f),u)*smoothstep(vec2(0.),vec2(f),1.-u);return a.x*a.y;}
    /* se inclinan sobre su trabajo: los pies quietos y el cuerpo que va y viene */
    float work(vec2 w,vec4 f){vec2 d=w-f.xy;float up=-d.y/f.z,x=d.x/(f.z*.52);return f.z*sin(uT*f.w*1.7+f.x*90.)*.050*up*exp(-x*x*2.2)*smoothstep(0.,.3,up)*(1.-smoothstep(1.,1.4,up));}
    void main(){vec2 s=v*uRes-uRes*.5-uOff;float pd=max(.25,1.+uTilt*s.y/uRes.y);vec2 g=s*uCam.z/pd;float ca=cos(uCam.w),sa=sin(uCam.w);vec2 w=uCam.xy+vec2(ca*g.x-sa*g.y,sa*g.x+ca*g.y);
      w.x+=uLive*(work(w,uF0)+work(w,uF1)+work(w,uF2)+work(w,uF3));
      float b=uDof*smoothstep(.16,.62,abs(s.y/uRes.y+.02))*3.2;
      vec2 t=(w+.388889)/1.777778;float o=length(max(vec2(0.),max(-t,t-1.)));vec3 c=texture2D(uTb,1.-abs(mod(t,2.)-1.),b).rgb;
      c=mix(c,texture2D(uL0,w,b).rgb,in_(w,.035));vec2 u1=(w-uN1.xy)/uN1.z,u2=(w-uN2.xy)/uN2.z;c=mix(c,texture2D(uL1,u1,b).rgb,in_(u1,.10));c=mix(c,texture2D(uL2,u2,b).rgb,in_(u2,.10));
      float lo=1.-smoothstep(.25,.75,uP);
      /* sombras de nubes que cruzan el campo y brillos del aceite */
      c*=1.-lo*.42*smoothstep(.42,.72,fb(w*24.+vec2(uT*.05,uT*.021)));float lum=dot(c,vec3(.3,.6,.1));c+=vec3(1.,.93,.72)*smoothstep(.62,.95,lum)*pow(no(w*900.+uT*.7),3.)*.5*lo;
      c=mix(c,c*vec3(1.05,1.,.90)+vec3(.035,.026,.008),lo);
      /* nubes: al atravesarlas están encima y luego se quedan abajo */
      vec2 y=s/uRes.y;for(int i=0;i<3;i++){float hh=.14+float(i)*.15,k=uP-hh;if(k>0.&&k<.36){float a=smoothstep(0.,.05,k)*(1.-smoothstep(.16,.36,k)),z=1.2+k*13.,n;vec2 e=y*z+vec2(float(i)*9.+uT*.035,uT*.02);n=va(e+(va(e*1.3+3.)-.5)*1.5);c=mix(c,vec3(1.,.975,.93),a*smoothstep(.40,.70,n)*.86);}}
      c=mix(c,vec3(1.,.96,.87),lo*.30*smoothstep(.46,.86,fb(w*13.+vec2(uT*.028,-uT*.02))));
      /* ya es un plato: humea */
      float hi=smoothstep(.72,1.,uP),r=length(w-vec2(.501,.482));c=mix(c,vec3(.95,.93,.90),hi*(1.-smoothstep(.12,.46,r))*.30*smoothstep(.42,.80,fb(vec2(w.x*5.+fb(w*3.+uT*.1),w.y*3.4+uT*.16))));
      c*=1.-.5*smoothstep(0.,.35,o);vec2 q=v-.5;c*=1.-dot(q,q)*.55;gl_FragColor=vec4(c,1.);}`;
  function mundo(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),A=o.media,d=D.dish(o.dish);
    if(!d.known){section.hidden=true;return {ready:Promise.resolve(),state:()=>({known:false}),destroy(){}}}
    const stage=el('div','mo-g-foto'),c=el('canvas'),side=el('div','mo-g-lado'),lead=el('p','mo-lead'),h=el('h2','mo-h mo-g-h'),line=el('p','mo-g-dicho'),facts=el('div','mo-g-datos'),price=el('p','mo-g-precio',[d.priceText,D.minText(d)].filter(Boolean).join(' · ')),fill=el('div'),live=el('p','mo-sr');c.setAttribute('aria-hidden','true');live.setAttribute('role','status');
    price.hidden=!price.textContent;facts.append(price);if(d.allergens)facts.append(el('p','mo-g-al',`Alérgenos: ${d.allergens}`));
    const lab=el('label','mo-g-alto'),range=el('input','mo-range');range.type='range';range.min=0;range.max=100;range.step=1;lab.append(el('span','','Altura'),range);
    const act=button('','mo-b',()=>fly(up?0:1)),res=can(o,'reserve')&&button('Reservar mesa','mo-b mo-b2',()=>o.action?.('reserve',{dish:d.name})),note=el('p','mo-src',o.note||'Escena de ficción: la gente diminuta no va en el plato.');
    stage.append(c);side.append(lead,h,line,row('',act,res),lab,facts,note);if(o.stamp)side.append(el('p','mo-src',o.stamp));side.append(fill,live);section.classList.add('mo-mundo');section.replaceChildren(stage,side);
    let GL=o.webgl===false?null:quad(c,FS_WORLD,['uTb','uL0','uL1','uL2']),x2=GL?null:c.getContext('2d'),tex={},ims=[],W=0,H=0,ready=false,cam=null,off=[0,0];
    let p=still?1:0,goal=p,auto=false,up=p>.7;
    function words(ph){
      const on=ph?ph.up:up;lead.textContent=on?(o.brand||''):'Mira bien';h.textContent=on?d.name:(o.tease||'Un campo amarillo');line.textContent=on?(d.text||''):(o.teaseText||'Hay gente trabajando. Sube y verás dónde estás.');line.hidden=!line.textContent;
      facts.dataset.nada=on?'0':'1';if(res)res.dataset.nada=on?'0':'1';act.textContent=on?'Volver a bajar':'Subir';act.className=on?'mo-b mo-b2':'mo-b';if(res)res.className=on?'mo-b':'mo-b mo-b2';if(!ph)section.dataset.arriba=on?'1':'0';lv.fit();
    }
    const lv=level(side,fill,ph=>words(ph),()=>[{up:false},{up:true}],sig);
    const show=()=>{const v=p>.7;if(v===up)return;up=v;words();live.textContent=v?`Es ${d.name}. ${price.textContent}`:'Entre la gente'};
    /* la subida dura lo mismo en un móvil lento: cuenta el tiempo de verdad, no los fotogramas */
    let tick=0;
    function fly(to){goal=to;auto=true;k.kick();if(still){p=to;show();mark();if(ready)frame(0,0)}}
    const mark=()=>{const q=Math.round(p*100);if(doc.activeElement!==range||auto)range.value=q;range.style.setProperty('--f',range.value+'%');range.setAttribute('aria-valuetext',p<.15?'A ras de arroz':p<.7?'Subiendo':'La mesa entera')};
    range.addEventListener('input',()=>{goal=range.value/100;auto=false;if(still||!ready){p=goal;show();mark();if(ready)frame(0,0)}k.kick()},sig);
    function place(){const t=topPx(section),tall=tallNow(),V=H-t;off=tall?[[0,t/2],[0,t/2]]:[[W*.10,t/2],[W*.185,t/2]];const b=1/(tall?Math.min(W*.97,V*1.02):Math.min(V*1.0,W*.60));cam=[{x:.5195,y:.5095,w:(tall?.082:.120)/W,r:-.10},{x:.5025,y:.4824,w:b,r:0}]}
    function frame(t,dt){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h||!ready)return false;if(f.w!==W||f.h!==H){W=f.w;H=f.h;place()}
      const real=Math.min(.25,Math.max(dt,tick?t-tick:0));if(dt)tick=t;
      if(dt&&p!==goal){if(auto){const s=real/(goal?6.2:4.2);p=goal>p?Math.min(goal,p+s):Math.max(goal,p-s)}else{p+=(goal-p)*expo(dt,7);if(Math.abs(goal-p)<.002)p=goal}if(p===goal)auto=false;show();mark()}
      const q=D.camera(p,cam[0],cam[1]),e=smooth(p),lo=1-e,sw=still?0:lo;q.x+=Math.sin(t*.13)*.0042*sw;q.y+=Math.cos(t*.17)*.0024*sw;q.w*=1+Math.sin(t*.21)*.03*sw;q.r+=Math.sin(t*.11)*.03*sw;const O=[mix(off[0][0],off[1][0],e),mix(off[0][1],off[1][1],e)];
      if(GL)GL.draw(tex,{uRes:[W,H],uOff:O,uCam:[q.x,q.y,q.w,q.r],uF0:MEN[0],uF1:MEN[1],uF2:MEN[2],uF3:MEN[3],uN1:NEST.near,uN2:NEST.men,uTilt:.78*lo*lo,uT:t%600,uP:p,uDof:lo,uLive:still?0:1-smooth(clamp(p*1.6))});else flat(q,O);
      section.dataset.quieto=p===goal?'1':'0';return still||(!GL&&p===goal)?false:undefined;
    }
    function flat(q,O){const z=c.width/W;x2.setTransform(z,0,0,z,0,0);x2.fillStyle='#17120d';x2.fillRect(0,0,W,H);x2.translate(W/2+O[0],H/2+O[1]);x2.rotate(-q.r);x2.scale(1/q.w,1/q.w);x2.translate(-q.x,-q.y);const [a,b,e]=NEST.table;/* la mesa sigue en espejo a los lados */for(const g of [a,a+e]){x2.save();x2.translate(2*g,0);x2.scale(-1,1);x2.drawImage(ims[0],a,b,e,e);x2.restore()}[NEST.table,[0,0,1],NEST.near,NEST.men].forEach(([x,y,s],j)=>x2.drawImage(ims[j],x,y,s,s))}
    const k=clock(section,frame);
    root.addEventListener('resize',()=>{lv.measure();k.kick();if(still)frame(0,0)},sig);
    words();mark();lv.measure();
    const loaded=Promise.all([A.table,A.whole,A.near,A.men].map(img)).then(l=>{
      if(ac.signal.aborted)return;if(l.some(x=>!x)){section.classList.add('mo-sinfoto');p=goal=1;show();section.dataset.ready='1';return}
      ims=l;if(GL){const s=Math.max(c.clientWidth,c.clientHeight)*Math.min(root.devicePixelRatio||1,1.6)>1500?2048:1024;['uTb','uL0','uL1','uL2'].forEach((m,j)=>{tex[m]=mip(GL,l[j],j||s<2048?s:1024,j||s<2048?s:1024)})}
      ready=true;section.dataset.ready='1';frame(0,0);k.kick()});
    return {ready:loaded,fly,state:()=>({known:true,p,goal,up,still:p===goal,webgl:!!GL}),destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 20 · UNA BARRA, CIEN AÑOS ══════════════════════════
     La cámara no se mueve. Un rayo de sol cruza la barra y detrás de él ha cambiado la época. El plato de la casa sigue en su sitio. */
  const FS_BAR=`uniform sampler2D uA,uB,uP;uniform vec2 uCov,uFoc;uniform vec4 uPl,uFl;uniform float uM,uT,uOn,uAmb;${NOISE}
    void main(){vec2 u=uFoc+(v-.5)*uCov;vec3 a=texture2D(uA,u).rgb,b=texture2D(uB,u).rgb;
      float x=u.x-(u.y-.5)*.42,f=mix(-.42,1.42,uM),k=1.-smoothstep(f-.055,f+.055,x+(fb(u*vec2(7.,5.))-.5)*.12);vec3 c=mix(a,b,k);
      /* luces de cada época: el quinqué tiembla y el fluorescente tarda en arrancar */
      vec2 q=(u-uFl.xy)*vec2(1.5,1.);c*=1.+uFl.w*exp(-dot(q,q)/(uFl.z*uFl.z));
      vec2 p=(u-uPl.xy)/uPl.zw;if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec4 t=texture2D(uP,p);c=c*(1.-t.a)+t.rgb;}
      float w=(x-f)/.15,be=exp(-w*w)*uOn;c*=1.-.34*uOn*(1.-exp(-w*w*.35));c*=1.+be*vec3(1.60,1.24,.80);c/=1.+be*max(0.,dot(c,vec3(.333))-.42)*.85;
      float du=fb(vec2(x*9.+uT*.10,u.y*5.-uT*.06));c+=vec3(1.,.80,.50)*be*(.045+.17*du*du);
      /* polvo en suspensión: se ve cuando le da la luz */
      for(int i=0;i<3;i++){float s=float(i),z=16.+s*11.;vec2 g=vec2(u.x*1.5*z+uT*(.10+s*.05)+s*7.,u.y*z+uT*(.05-s*.03)),id=floor(g),e=fract(g)-.5;float h=h2(id+s*13.),d=length(e-vec2(h-.5,h2(id+5.)-.5)*.7);c+=vec3(1.,.85,.6)*smoothstep(.055,.0,d)*step(.72,h)*(be*.75+uAmb*.10*(.4+.6*sin(uT*.8+h*40.)));}
      gl_FragColor=vec4(c,1.);}`;
  /* dónde está la luz que se mueve en cada época: x, y, radio */
  const LAMP={1926:[.5,.13,.11],1986:[.787,.36,.20]};
  function barra(section,o={}){
    const ac=new AbortController(),sig={signal:ac.signal},still=calm(),A=o.media,h=D.history(o.history,o.now?.()),L=h.list,n=L.length;
    if(!h.known){section.hidden=true;return {ready:Promise.resolve(),state:()=>({known:false}),destroy(){}}}
    const stage=el('div','mo-b-foto'),c=el('canvas'),side=el('div','mo-b-lado'),cab=el('div','mo-b-cab'),year=el('p','mo-b-ano'),what=el('div','mo-b-que'),line=el('p','mo-b-dicho'),price=el('p','mo-b-precio'),nav=el('div','mo-b-anos'),box=el('div','mo-b-mandos'),fill=el('div'),live=el('p','mo-sr');c.setAttribute('aria-hidden','true');live.setAttribute('role','status');
    cab.append(el('p','mo-lead',o.brand||''),el('h2','mo-h mo-b-h',o.title||h.title));what.append(line,price);nav.setAttribute('role','group');nav.setAttribute('aria-label','Años');
    const last=new Date(o.now?.()||Date.now()).getFullYear(),name=y=>y===last?'Hoy':String(y),tab=L.map((e,i)=>button(name(e.year),'mo-b-an',()=>{play=false;go(i)}));nav.append(...tab);
    const run=!still&&n>2&&button('Ver pasar los años','mo-b',()=>{play=!play;if(play){if(i===n-1&&to===i)jump(0);wait=.5}paint();k.kick()});
    box.append(nav,row('',run,can(o,'reserve')&&button('Reservar mesa',run?'mo-b mo-b2':'mo-b',()=>o.action?.('reserve'))));
    stage.append(c);side.append(cab,year,what,box,fill,el('p','mo-src',`Recreación. No es una foto de archivo.${o.stamp?' '+o.stamp:''}`),live);section.classList.add('mo-barra');section.replaceChildren(stage,side);
    let GL=o.webgl===false?null:quad(c,FS_BAR,['uA','uB','uP']),x2=GL?null:c.getContext('2d'),T={},ims={},W=0,H=0,ready=false;
    let i=0,next=0,to=0,m=0,play=false,wait=0,since=9,pan=0;const eraOf=j=>D.era(L[j].year);
    function words(ph){const e=L[ph?ph.i:next];year.textContent=name(e.year);line.textContent=e.text;const v=el('span','',e.price||'');v.style.whiteSpace='nowrap';price.replaceChildren(...(e.price?[o.dish?o.dish+': ':'',v]:[]));price.hidden=!e.price&&!L.some(x=>x.price);if(!ph)paint();lv.fit()}
    const paint=()=>{tab.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===to)));if(run)run.textContent=play?'Parar':'Ver pasar los años';section.dataset.era=eraOf(next)};
    const lv=level(side,fill,ph=>words(ph),()=>L.map((_,j)=>({i:j})),sig);
    const say=()=>{live.textContent=`${name(L[to].year)}. ${L[to].text}`};
    function jump(j){i=next=to=j;m=0;since=0;words();if(ready)frame(0,0)}
    /* de un año a otro lejano se pasa por los de en medio */
    function go(j){if(j===to)return;to=j;say();paint();if(still||!ready)jump(j);else{if(!m)step();k.kick()}}
    function step(){if(i===to)return;next=i+Math.sign(to-i);m=.0001;turned=false}
    let turned=true;
    function frame(t,dt){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h||!ready)return false;W=f.w;H=f.h;since+=dt;
      if(m>0){m+=dt/(Math.abs(to-i)>1?.85:play?1.9:1.6);if(m>.46&&!turned){turned=true;words()}if(m>=1){i=next;m=0;since=0;step()}}
      else if(play){wait-=dt;if(wait<=0){if(i<n-1){to=i+1;say();paint();step();wait=1.5}else{play=false;paint()}}}
      /* la foto baja lo que ocupa la barra de la web solo si por arriba queda foto: sin ella, el borde se estiraba */
      let top=topPx(section);const im=ims.hoy,fr=(()=>{const tall=tallNow();pan+=((tall&&!still?Math.sin(t*.22)*.11:0)-pan)*(dt?expo(dt,2):1);const z=framing(im,W,H-top,.5+pan,tall?.52:1);if(!top||(z.foc[1]/z.cov[1]-.5)*(H-top)>=top)return z;top=0;return framing(im,W,H,.5+pan,tall?.52:1)})(),cov=[fr.cov[0],fr.cov[1]*H/(H-top)],foc=[fr.foc[0],fr.foc[1]-fr.cov[1]*top/(H-top)/2],w=smooth(m),e=eraOf(i),l=LAMP[e]||[0,0,1];
      const fl=still||m?0:e==='1926'?(no1(t*2.3)-.5)*.30+(no1(t*7.7)-.5)*.14:e==='1986'&&since<1.5?-(Math.sin(since*38)>.2-since?.72:0)*(since<1.2?1:0):0;
      if(GL)GL.draw({uA:T[e],uB:T[eraOf(next)],uP:T.dish},{uCov:cov,uFoc:foc,uPl:A.dishBox,uFl:[...l,fl],uM:w,uOn:m?Math.pow(Math.sin(Math.PI*w),.55):0,uT:t%600,uAmb:still?0:1});else flat(cov,foc,w);
      section.dataset.quieto=m||play?'0':'1';return still||(!GL&&!m&&!play)?false:undefined;
    }
    const no1=x=>{const a=Math.floor(x),f=x-a,r=j=>{const s=Math.sin(j*127.1)*43758.5453;return s-Math.floor(s)};return mix(r(a),r(a+1),f*f*(3-2*f))};
    function flat(cov,foc,w){const z=c.width/W;x2.setTransform(z,0,0,z,0,0);x2.fillStyle='#0c0806';x2.fillRect(0,0,W,H);const pw=W/cov[0],ph=H/cov[1],x=W/2-foc[0]*pw,y=H/2-foc[1]*ph;x2.drawImage(ims[eraOf(i)],x,y,pw,ph);if(m){x2.globalAlpha=w;x2.drawImage(ims[eraOf(next)],x,y,pw,ph);x2.globalAlpha=1}const b=A.dishBox;x2.drawImage(ims.dish,x+b[0]*pw,y+b[1]*ph,b[2]*pw,b[3]*ph)}
    const k=clock(section,frame);let sw=null;
    stage.addEventListener('pointerdown',e=>{if(!e.button)sw=[e.clientX,e.clientY]},sig);stage.addEventListener('pointerup',e=>{if(!sw)return;const dx=e.clientX-sw[0],dy=e.clientY-sw[1];sw=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){play=false;go(clamp(to+(dx<0?1:-1),0,n-1))}},sig);
    root.addEventListener('resize',()=>{lv.measure();k.kick();if(still)frame(0,0)},sig);
    words();lv.measure();
    const eras=[...new Set([...L.map((_,j)=>eraOf(j)),'hoy'])];
    /* sin plato que enseñar, la barra sale vacía */
    const loaded=Promise.all([A.dish?img(A.dish):cv(1,1),...eras.map(e=>img(A.eras[e]))]).then(l=>{
      if(ac.signal.aborted)return;if(l.some(x=>!x)){section.classList.add('mo-sinfoto');section.dataset.ready='1';return}
      ims.dish=l[0];eras.forEach((e,j)=>{ims[e]=l[j+1]});if(GL){T.dish=GL.texture();GL.put(T.dish,l[0],true);for(const e of eras){T[e]=GL.texture();GL.put(T[e],ims[e])}}
      ready=true;section.dataset.ready='1';frame(0,0);k.kick()});
    return {ready:loaded,go,state:()=>({known:true,year:L[next].year,i,to,m,play,eras:L.map((_,j)=>eraOf(j)),still:!m&&!play,webgl:!!GL}),destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  Object.assign(M,{cuchara,mundo,barra});
})(window);
