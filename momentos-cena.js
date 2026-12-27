/* Momentos · lote 2 «Antes y después de la cena» (27/12/2026): La Sobremesa al Revés, La Vela de tu Reserva y Te Invito.
   Momentos.sobremesa|vela|invito(sección, opciones) → {ready,state,destroy,…}. Necesita momentos-datos.js, momentos.js y
   momentos-cena-datos.js. Mismas reglas que el lote 1:
   · El texto importante es HTML; sin WebGL o sin movimiento se lee y se pulsa igual.
   · Nada secuestra el scroll: la noche se rebobina CON la bajada normal de la página.
   · Nada se envía desde aquí: los botones llaman a opciones.action(tipo,datos) y la página decide.
   DORMIDO: ver docs/MOMENTOS-LOTE-2.md. */
(function(root){
  'use strict';
  const doc=root.document,M=root.Momentos,C=root.MomentosCenaDatos,{clamp,mix,smooth,rand,el,img,cv,calm,face,cover,fit,button,clock}=M._kit;
  const HAND='"Caveat Brush","Segoe Print",cursive';
  const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.3+no(p*4.3+3.)*.15;}`;
  /* lienzo a pantalla completa con un sombreador: texturas por nombre y valores por nombre */
  function quad(c,fs,names,alpha=false){
    const gl=c.getContext('webgl',{alpha,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)return null;
    const P=build(gl,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}','precision highp float;varying vec2 v;'+fs);if(!P)return null;
    gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    const U={},u=k=>U[k]??=gl.getUniformLocation(P,k);
    return {gl,texture:()=>texture(gl),put(t,src,pre){put(gl,t,src,pre)},
      draw(tex,vals){gl.viewport(0,0,c.width,c.height);names.forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.uniform1i(u(n),i)});
        for(const k in vals){const x=vals[k];Array.isArray(x)?gl['uniform'+x.length+'fv'](u(k),x):gl.uniform1f(u(k),x)}gl.drawArrays(gl.TRIANGLES,0,3)},
      free(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};
  }
  function build(gl,vs,fs){
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(gl.getShaderParameter(x,gl.COMPILE_STATUS))return x;if(!gl.isContextLost())root.console?.warn('Momentos: sombreador',gl.getShaderInfoLog(x));return null};
    const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);if(!a||!b)return null;const P=gl.createProgram();gl.attachShader(P,a);gl.attachShader(P,b);gl.linkProgram(P);return gl.getProgramParameter(P,gl.LINK_STATUS)?P:null;
  }
  function texture(gl){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [q,z] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,q,z);return t}
  function put(gl,t,src,pre=false){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)}
  /* foto a sangre: qué trozo se ve y dónde cae en pantalla un punto de la foto */
  function framing(im,W,H,fx=.5,fy=.5){
    const s=Math.max(W/im.width,H/im.height),cov=[W/(im.width*s),H/(im.height*s)],foc=[clamp(fx,cov[0]/2,1-cov[0]/2),clamp(fy,cov[1]/2,1-cov[1]/2)];
    return {cov,foc,s,at:(u,v)=>[((u-foc[0])/cov[0]+.5)*W,((v-foc[1])/cov[1]+.5)*H]};
  }
  const uid=()=>'mo'+Math.random().toString(36).slice(2,8);

  /* ══════════════════════════ 5 · LA SOBREMESA AL REVÉS ══════════════════════════
     Se llega a la mesa cuando todos se han ido. Al bajar la página, la noche vuelve atrás: el pan se rehace,
     el vino sube a la botella, la vela crece. Al final la mesa está puesta y la tarjeta lleva el nombre del cliente. */
  const FS_NIGHT=`uniform sampler2D uA,uB;uniform vec2 uCov,uFoc,uFire;uniform float uM,uVel,uT,uAsp;${NOISE}
    void main(){vec2 u=uFoc+(v-.5)*uCov;vec2 d=(u-uFire)*vec2(uAsp,1.);float r=length(d);
      /* cada cosa vuelve a su sitio cuando le toca: primero lo que está junto a la vela */
      float th=clamp(r*.85,0.,1.)*.62+fb(u*vec2(uAsp,1.)*7.)*.52;float m=uM*1.5-.25;float k=smoothstep(th-.13,th+.13,m);float e=4.*k*(1.-k);
      vec2 pull=normalize(d+1e-4)/vec2(uAsp,1.);float w=(no(u*26.+uT*.6)-.5);
      vec3 a=vec3(0.),b=vec3(0.);float s=abs(uVel);
      for(int i=0;i<5;i++){float q=(float(i)/4.-.5)*s*.05*(.25+r);a+=texture2D(uA,u+pull*(q+e*.010)+w*e*.0016).rgb;b+=texture2D(uB,u+pull*(q-e*.010)+w*e*.0016).rgb;}
      vec3 col=mix(a,b,k)/5.;col+=vec3(1.,.52,.18)*e*.05*sin(clamp(uM,0.,1.)*3.1416);
      float fl=no(vec2(uT*3.1,2.))*.6+no(vec2(uT*7.7,9.))*.4-.5;col*=1.+fl*.16*exp(-r*r*7.);
      col*=1.-.34*smoothstep(.42,.95,length((v-.5)*vec2(1.,.92)));gl_FragColor=vec4(col,1.);}`;
  function sobremesa(section,o={}){
    const ac=new AbortController(),still=calm(),N=o.frames.length,last=N-1,id=uid();
    const wrap=el('div','mo-sticky'),c=el('canvas'),c2=el('canvas','mo-crumbs'),ctx=c2.getContext('2d');c.setAttribute('aria-hidden','true');c2.setAttribute('aria-hidden','true');
    const head=el('div','mo-hora'),clk1=el('p','mo-reloj'),say=el('p','mo-dicho'),h=el(o.level||'h2','mo-sr',o.heading||'La sobremesa al revés'),sr=el('ol','mo-sr');
    o.frames.forEach(f=>sr.append(el('li','',`${f.time}. ${f.text}`)));clk1.setAttribute('aria-hidden','true');say.setAttribute('aria-hidden','true');head.append(clk1,say);
    const card=el('div','mo-tarjeta');card.setAttribute('aria-hidden','true');
    const form=el('form','mo-nombre'),lab=el('label','mo-sr','¿A nombre de quién?'),inp=el('input');lab.htmlFor=inp.id=id;inp.type='text';inp.maxLength=18;inp.autocomplete='off';inp.placeholder='¿A nombre de quién?';
    const go=el('button','mo-b',o.cta||'Reservar esta mesa');go.type='submit';form.append(lab,inp,go);
    const hint=el('p','mo-pista','Baja y la noche vuelve atrás');
    wrap.append(c,c2,h,sr,head,card,hint,form);section.classList.add('mo-sobremesa');section.replaceChildren(wrap);if(still)section.classList.add('mo-quieta');
    let GL=o.webgl===false?null:quad(c,FS_NIGHT,['uA','uB']),x2=GL?null:c.getContext('2d'),W=0,H=0,set='',ims=[],tex=[],turn=0,p=still?1:0,shown=-1,seen=p,vel=0,fr=null,crumbs=[],T=0;
    const place=()=>o.media[set],near=i=>{for(let k=0;k<N;k++){if(ims[i-k])return i-k;if(ims[i+k])return i+k}return -1};
    async function load(){
      const mine=++turn,list=o.frames.map(f=>place().src(f.key));ims=[];if(GL)tex=list.map(()=>GL.texture());
      const one=async i=>{const im=await img(list[i]);if(mine!==turn||!im)return;if(GL)GL.put(tex[i],im);ims[i]=im;fr=null;k.kick();if(still)frame(0,0)};
      await one(still?last:0);if(mine!==turn)return;section.dataset.ready='1';await Promise.all(list.map((_,i)=>ims[i]?null:one(i)));
    }
    function size(){
      const f=fit(c,null,GL?1.6:1.25);fit(c2,ctx,1.5);if(!f.w||!f.h)return false;const s=f.w/f.h>.95?'wide':'tall';
      if(f.w!==W||f.h!==H){W=f.w;H=f.h;fr=null;const q=rand(31);crumbs=Array.from({length:W<600?34:52},()=>({u:.18+q()*.66,v:.70+q()*.2,to:[.34+q()*.3,.77+q()*.06],r:1.3+q()*2.6,d:q()*.5,a:q()*6,c:q(),up:.05+q()*.12}))}
      if(s!==set){set=s;load()}return true;
    }
    const progress=()=>{const b=section.getBoundingClientRect(),room=b.height-wrap.clientHeight;return room>4?clamp(-b.top/room):1};
    function label(){const s=C.rewind(p,o.frames.map(f=>f.time)),i=s.at;clk1.textContent=s.clock;section.dataset.clock=s.clock;section.dataset.frame=String(i);
      if(i!==shown){shown=i;say.textContent=o.frames[i].text;say.classList.remove('mo-sale');void say.offsetWidth;say.classList.add('mo-sale')}
      hint.style.opacity=String(1-smooth(0,.05,p));const on=smooth(.78,.9,p);form.style.opacity=String(on);form.inert=on<.5;return s}
    function name(){const t=C.name(inp.value)||o.nameHint||'Tu nombre';card.textContent=t;card.dataset.own=C.name(inp.value)?'1':'0';if(!fr)return;const q=place().card,[x,y]=fr.at(q.u,q.v),w=q.w/fr.cov[0]*W;
      card.style.cssText=`left:${x}px;top:${y}px;width:${w}px;font-size:${Math.min(w*.3,w*1.45/Math.max(4,t.length))}px;transform:translate(-50%,-50%) rotate(${q.turn||0}deg);opacity:${card.style.opacity||0}`}
    function dust(s){ /* las migas del mantel vuelven al pan */
      ctx.clearRect(0,0,W,H);if(still||!fr)return;const q=clamp(p/.3);if(q<=0||q>=1)return;
      for(const m of crumbs){const k=clamp((q-m.d)/.5);if(k<=0||k>=1)continue;const e=k*k*(3-2*k),[x0,y0]=fr.at(m.u,m.v),[x1,y1]=fr.at(...m.to),x=mix(x0,x1,e),up=Math.sin(k*Math.PI)*m.up*H,y=mix(y0,y1,e)-up,r=m.r*(W<600?.9:1.25)*(1-.4*k),a=smooth(0,.12,k)*(1-smooth(.85,1,k));
        ctx.globalAlpha=a*.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x+up*.12,mix(y0,y1,e)+3,r*1.2,r*.5,0,0,7);ctx.fill();
        ctx.globalAlpha=a;ctx.save();ctx.translate(x,y);ctx.rotate(m.a+k*5);ctx.fillStyle=['#b07a3e','#d8a968','#8a5526'][Math.floor(m.c*3)];ctx.beginPath();for(let i=0;i<6;i++){const g=i/6*6.283,z=r*(.7+.5*((m.c*97+i*37)%10)/10);ctx.lineTo(Math.cos(g)*z,Math.sin(g)*z*.8)}ctx.closePath();ctx.fill();ctx.restore()}
      ctx.globalAlpha=1;
    }
    function frame(t,dt){
      if(!size())return false;T=t;const goal=still?1:progress(),old=p;p=still?1:Math.abs(goal-p)<.0006?goal:p+(goal-p)*Math.min(1,dt*9||1);
      vel+=(clamp((p-old)/Math.max(dt,.008)*1.6,-1,1)-vel)*Math.min(1,dt*7);const s=label();
      const a=near(s.from),b=near(s.to);if(a<0)return still?false:undefined;
      const im=ims[a];if(!fr){fr=framing(im,W,H,.5,place().focus??.5);name()}
      const m=a===b?0:s.mix;card.style.opacity=String(b===last&&ims[last]?smooth(.55,1,a===last?1:m):0);
      const F=place().fire;
      if(GL)GL.draw({uA:tex[a],uB:tex[b]},{uCov:fr.cov,uFoc:fr.foc,uFire:F,uM:m,uVel:vel,uT:still?0:T%600,uAsp:im.width/im.height});
      else{x2.globalAlpha=1;cover(x2,im,c.width,c.height,1,.5,.5);if(m>0){x2.globalAlpha=m;cover(x2,ims[b],c.width,c.height,1,.5,.5);x2.globalAlpha=1}}
      dust(s);seen=Math.max(seen,p);section.dataset.p=p.toFixed(3);return still?false:undefined;
    }
    const k=clock(section,frame),bump=()=>{k.kick();if(still)frame(0,0)};
    inp.addEventListener('input',()=>{name();bump()},{signal:ac.signal});root.addEventListener('resize',bump,{signal:ac.signal});
    form.addEventListener('submit',e=>{e.preventDefault();o.action?.('reserve',{name:C.name(inp.value),time:o.frames[last].time})},{signal:ac.signal});
    form.style.opacity=still?'1':'0';form.inert=!still;
    const ready=face(`400 60px ${HAND}`,'Tu',()=>bump()).then(async()=>{size();await new Promise(r=>{const q=()=>section.dataset.ready==='1'?r():setTimeout(q,40);q()});if(still)frame(0,0)});
    return {ready,state:()=>({p,clock:section.dataset.clock,frame:shown,webgl:!!GL,loaded:ims.filter(Boolean).length,set}),
      jump(v){p=clamp(v);const b=section.getBoundingClientRect();root.scrollTo({top:root.scrollY+b.top+v*(b.height-wrap.clientHeight),behavior:'instant'});vel=0;k.kick()},
      destroy(){turn++;ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 6 · LA VELA DE TU RESERVA ══════════════════════════
     Se enciende al reservar y se consume noche a noche. El nombre está grabado abajo: cuando la llama llega a él, es hoy.
     Al anular, se sopla. Todo lo que se puede hacer con la reserva está debajo, en botones normales. */
  const FS_CANDLE=`uniform sampler2D uBg,uC;uniform vec2 uCov,uFoc,uRes,uWick;uniform vec4 uBox;uniform float uT,uLit,uWind,uF,uSmoke,uBase,uAmb;${NOISE}
    void main(){vec2 px=v*uRes;vec2 u=uFoc+(v-.5)*uCov;vec3 col=texture2D(uBg,u).rgb;
      float fl=1.+(no(vec2(uT*2.7,1.))*.6+no(vec2(uT*8.3,5.))*.4-.5)*.22;float lit=uLit*fl;vec2 fire=uWick-vec2(-uWind*.10,.42)*uF*uLit;float R=length(px-fire)/uF;
      col*=uAmb+(1.-uAmb)*.75*uLit+lit*1.5*exp(-R*.62);col+=vec3(1.,.50,.17)*lit*(.30*exp(-R*1.15)+.055*exp(-R*.32));
      /* sombra del plato de latón sobre la mesa y su brillo */
      vec2 sh=(px-vec2(uBox.x+uBox.z*.5,uBase))/vec2(uBox.z*.62,uBox.z*.13);col*=1.-.72*exp(-dot(sh,sh)*1.4);
      vec2 q=(px-uBox.xy)/uBox.zw;
      if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 c=texture2D(uC,q);float dy=max(0.,px.y-uWick.y)/uF;
        /* la cera deja pasar la luz: más cuanto más cerca de la llama */
        vec3 w=c.rgb*mix(vec3(1.),vec3(1.06,.92,.74),uLit)*(uAmb*.42+.10+lit*(.52*exp(-dy*.30)+.72*exp(-dy*2.1)))+vec3(1.,.42,.10)*c.a*lit*(.55*exp(-dy*2.6)+.07*exp(-dy*.6));
        col=mix(col,vec3(0.),c.a)+w;}
      /* llama */
      vec2 f=(px-uWick)/uF;f.y=-f.y;float L=max(uLit,.001)*(1.+(no(vec2(uT*5.,3.))-.5)*.14);float y=f.y/L;
      f.x-=uWind*.34*y*y*L+(no(vec2(uT*1.6,y*1.7-uT*2.2))-.5)*.16*y*y+.012*sin(uT*3.+y*4.)*y;
      if(uLit>.01&&y>-.09&&y<1.02){float g=clamp(y+.075,0.,1.);float wd=.265*pow(g,.52)*pow(clamp(1.-y,0.,1.),.70)*(.55+.45*uLit);float d=abs(f.x)/max(wd,.0008);
        float body=1.-smoothstep(.60,1.,d),core=1.-smoothstep(.12,.82,d);vec3 fc=mix(vec3(1.,.40,.05),vec3(1.,.74,.26),smoothstep(.95,.35,d));fc=mix(fc,vec3(1.,.95,.78),core*smoothstep(.10,.34,y)*(1.-.35*smoothstep(.62,1.,y)));
        float dark=(1.-smoothstep(.0,.23,y))*(1.-smoothstep(.0,.75,d));fc=mix(fc,vec3(.42,.17,.05),dark*.78);
        float blue=(1.-smoothstep(-.03,.15,y));fc=mix(fc,vec3(.10,.24,.95),blue*smoothstep(.15,.95,d)*.85);
        float al=body*mix(1.,.62,dark)*mix(1.,.55,blue)*smoothstep(1.02,.90,y)*min(1.,uLit*3.);col=mix(col,fc*(1.02+.10*fl),al);}
      /* humo al soplarla */
      if(uSmoke>.001){vec2 s=(px-uWick)/uF;s.y=-s.y;if(s.y>-.02&&s.y<4.5){float cx=(fb(vec2(s.y*1.1-uT*.55,2.))-.5)*.75*smoothstep(.0,2.2,s.y)+.04*sin(s.y*5.-uT*2.);float wd=.018+.085*s.y;float dn=exp(-pow((s.x-cx)/wd,2.))*(.35+.65*fb(vec2(s.x*5.,s.y*2.4-uT*.9)));col+=vec3(.62,.66,.72)*dn*uSmoke*.42*(1.-smoothstep(1.6,4.2,s.y));}}
      col*=1.-.30*smoothstep(.5,1.,length((v-.5)*vec2(1.,.9)));gl_FragColor=vec4(col,1.);}`;
  function vela(section,o={}){
    const ac=new AbortController(),still=calm(),A=o.candle;
    const stage=el('div','mo-stage'),c=el('canvas'),copy=el('div','mo-vela-t'),lead=el('p','mo-lead'),h=el('h2','mo-h'),line=el('p','mo-text'),box=el('div','mo-vela-b'),live=el('p','mo-nota');live.setAttribute('role','status');c.setAttribute('aria-hidden','true');
    copy.append(lead,h,line);stage.append(c,copy,box);section.classList.add('mo-vela');section.replaceChildren(stage);
    let GL=o.webgl===false?null:quad(c,FS_CANDLE,['uBg','uC']),x2=GL?null:c.getContext('2d'),r={...o.booking},st=C.candle(r,o.now?.()||new Date(),o.tz),ratio=null,goal=0,lit=0,want=1,smoke=0,wind=0,blow=0,W=0,H=0,set='',bg=null,wax=null,tB=null,tC=null,lay=null,g=null,dirty=true,turn=0,view='menu',cancelled=false;
    /* ── palabras y botones ── */
    const who=()=>C.name(r.name)||'';
    function words(){
      section.dataset.phase=cancelled?'anulada':st.known?st.phase:'sin-datos';
      if(!st.known){lead.textContent='';h.textContent='No encontramos tu reserva';line.textContent='Abre el enlace que recibiste o llama al restaurante.'}
      else if(cancelled){lead.textContent=who()?`${who()}, la reserva está anulada`:'Reserva anulada';h.textContent='Vela apagada';line.textContent='Gracias por avisar. La mesa queda libre para otra persona.'}
      else{lead.textContent=who()?`La vela de ${who()}`:'La vela de tu reserva';h.textContent=st.text;line.textContent=`${st.when[0].toUpperCase()+st.when.slice(1)} · ${r.people} ${r.people===1?'persona':'personas'}`}
    }
    function panel(v='menu',note=''){
      view=v;box.replaceChildren();const row=(cls,...n)=>{const d=el('div','mo-cta '+(cls||''));d.append(...n);return d},back=button('Volver','mo-b mo-b2',()=>{panel();box.querySelector('button')?.focus()}),q=t=>el('p','mo-preg',t);
      if(!st.known){box.append(live);return}
      if(cancelled)box.append(row('',button('Reservar otro día','mo-b',()=>o.action?.('reserve')),...(o.demo?[button('Volver a encenderla','mo-b mo-b2',()=>relight())]:[])));
      else if(st.past)box.append(row('',button('Encender otra','mo-b',()=>o.action?.('reserve'))));
      /* o.can: qué puede hacer de verdad la web con la reserva. Lo que no llega a nadie no se ofrece, y o.help dice qué hacer */
      else if(v==='menu'){box.append(row('',...[['time','Cambiar la hora','mo-b'],['late','Llegamos tarde','mo-b mo-b2'],['cancel','Anular','mo-b mo-b2']].filter(([k])=>!o.can||o.can.includes(k)).map(([k,t,c])=>button(t,c,()=>open(k)))));if(o.help)box.append(el('p','mo-al',o.help))}
      else if(v==='time')box.append(q('¿A qué hora os viene mejor?'),row('mo-horas',...(o.times||[]).filter(t=>t!==r.time).map(t=>button(t,'mo-b mo-b2',()=>send('change',{...r,time:t},()=>{r={...r,time:t};refresh();panel('menu',`Pedido: cambiar a las ${t}. El restaurante lo confirma.`)}))),back));
      else if(v==='late')box.append(q('¿Cuánto os retrasáis?'),row('mo-horas',...[10,20,30].map(m=>button(`${m} min`,'mo-b mo-b2',()=>send('late',{...r,minutes:m},()=>panel('menu',`Avisado: llegáis unos ${m} minutos tarde.`)))),back));
      else box.append(q('¿Apagamos la vela? La mesa quedará libre.'),row('',button('Sí, anular','mo-b mo-b3',()=>send('cancel',{...r},blowOut)),back));
      live.textContent=note;box.append(live);
    }
    const open=v=>{panel(v);box.querySelector('button')?.focus()};
    /* si la página responde false o falla, no se da por hecho y la vela sigue encendida */
    let busy=false;
    async function send(kind,data,done){if(busy)return;busy=true;let ok=false;try{ok=await o.action?.(kind,data)!==false}catch{}busy=false;if(ok)done();else panel(view,'No se ha podido enviar. Inténtalo otra vez o llama al restaurante.');box.querySelector('button')?.focus({preventScroll:true})}
    function blowOut(){cancelled=true;want=0;blow=1;smoke=still?0:1;words();panel('menu');if(still){lit=0;frame(0,0)}else k.kick()}
    function relight(){cancelled=false;want=1;smoke=0;refresh();panel('menu');if(still){lit=1;frame(0,0)}else k.kick()}
    function refresh(){st=C.candle(r,o.now?.()||new Date(),o.tz);goal=st.known?st.ratio:0;if(ratio===null||still)ratio=goal;if(!cancelled)want=st.known&&!st.past?1:0;words();dirty=true;k?.kick();if(still&&bg)frame(0,0)}
    /* ── la vela: tapa y cuerpo de una foto real; el cuerpo se acorta y la tapa baja ── */
    function layout(){
      const wide=W>860,q=o.media[set],f=framing(bg,W,H,q.focus?.[0]??.5,q.focus?.[1]??.5),t=wide?0:copy.getBoundingClientRect().bottom-stage.getBoundingClientRect().top;
      const [,baseY]=f.at(.5,q.base),bw=Math.min(wide?H*.27:W*.43,wide?250:190),s=bw/A.w,x=wide?W*.67:W*.5,F=bw*.62*1.05;
      /* en móvil la llama nunca tapa el texto de arriba */
      const base=wide?baseY:Math.min(baseY,box.getBoundingClientRect().top-stage.getBoundingClientRect().top-14),len=Math.max(bw*1.05,Math.min((A.h-6)*s,wide?Math.min(H*.52,base-H*.12-F):base-t-F*.95));
      g={f,s,bw,x:x-bw/2,base,len,F,w:bw,h:len};
    }
    function draw(){ /* capa de la vela con el nombre grabado y una raya por noche */
      const d=Math.min(2,root.devicePixelRatio||1),L=lay||=cv(8,8),w=Math.round(g.w*d),hh=Math.round(g.h*d);if(L.width!==w||L.height!==hh){L.width=w;L.height=hh}
      const x=L.getContext('2d'),s=g.s*d,rim=A.rim*s,holder=(A.h-A.rim)*s,body=hh-holder,nameH=A.bw*s*.62,stub=nameH+A.cap*s*1.15,top=mix(Math.max(0,body-stub),0,ratio);
      x.clearRect(0,0,w,hh);
      /* cuerpo, anclado abajo */
      const y0=top+A.cap*s*.55;x.save();x.beginPath();x.rect(0,y0,w,hh-y0);x.clip();x.drawImage(wax,0,hh-A.h*s,A.w*s,A.h*s);x.restore();
      /* tapa, fundida con el cuerpo */
      const cap=cv(w,A.cap*s),z=cap.getContext('2d');z.drawImage(wax,0,0,A.w,A.cap,0,0,A.w*s,A.cap*s);z.globalCompositeOperation='destination-in';const gr=z.createLinearGradient(0,0,0,cap.height);gr.addColorStop(.58,'#000');gr.addColorStop(1,'transparent');z.fillStyle=gr;z.fillRect(0,0,w,cap.height);x.drawImage(cap,0,top);
      const cx=(A.bx+A.bw/2)*s,bw=A.bw*s,t=who();
      const carve=(fn,lw)=>{for(const [dx,dy,col] of [[1,1.2,'rgba(255,250,225,.75)'],[-.6,-.8,'rgba(70,38,8,.55)'],[0,0,'rgba(122,78,26,.62)']]){x.save();x.translate(dx*d*lw,dy*d*lw);x.fillStyle=x.strokeStyle=col;fn();x.restore()}};
      if(t){let fs=bw*.44;x.textAlign='center';x.textBaseline='middle';x.font=`400 ${fs}px ${HAND}`;const m=x.measureText(t).width;if(m>bw*.8){fs*=bw*.8/m;x.font=`400 ${fs}px ${HAND}`}const y=body-nameH*.42;carve(()=>x.fillText(t,cx,y),.8)}
      const n=st.known?st.total:0,step=Math.max(1,Math.ceil(n/12)),a=body-stub,full=0;for(let i=step;i<n;i+=step){const y=mix(a,full,i/n)+A.cap*s*.35;if(y<top+A.cap*s*.62)continue;x.lineWidth=1.3*d;x.lineCap='round';carve(()=>{x.beginPath();x.moveTo(cx+bw*.24,y);x.lineTo(cx+bw*.42,y-bw*.012);x.stroke()},.55)}
      g.wick=[g.x+(A.wick[0]*s)/d,g.base-g.len+(top+A.wick[1]*s)/d];if(GL)GL.put(tC,L,true);dirty=false;
    }
    async function load(){const mine=++turn,[b,w]=await Promise.all([img(o.media[set].src),wax||img(A.src)]);if(mine!==turn||!b||!w)return;bg=b;wax=w;if(GL){tB||=GL.texture();tC||=GL.texture();GL.put(tB,b)}W=0;section.dataset.ready='1';k.kick();if(still)frame(0,0)}
    function frame(t,dt){
      const f=fit(c,null,GL?1.6:1.25);if(!f.w||!f.h)return false;const s=f.w/f.h>.95?'wide':'tall';if(s!==set){set=s;load();return}
      if(!bg)return;if(f.w!==W||f.h!==H){W=f.w;H=f.h;layout();dirty=true}
      if(still){lit=want;ratio=goal}else{
        if(Math.abs(goal-ratio)>.0005){ratio+=(goal-ratio)*Math.min(1,dt*2.6);dirty=true}
        blow*=Math.exp(-dt*3.2);wind+=(blow*2.2-wind)*Math.min(1,dt*(blow>.1?14:3.5));
        lit+=(want-lit)*Math.min(1,dt*(want?3.2:9));if(lit<.004)lit=0;if(!want&&smoke>0&&lit<.05)smoke=Math.max(0,smoke-dt/5.5)}
      if(dirty)draw();section.dataset.lit=lit.toFixed(2);section.dataset.ratio=ratio.toFixed(3);
      if(GL)GL.draw({uBg:tB,uC:tC},{uCov:g.f.cov,uFoc:g.f.foc,uRes:[W,H],uWick:g.wick,uBox:[g.x,g.base-g.len,g.w,g.len],uT:still?1:t%600,uLit:lit,uWind:clamp(wind,-1.4,2.2),uF:g.F,uSmoke:lit<.3?smoke:0,uBase:g.base,uAmb:.42});
      else{const q=c.width/W;x2.setTransform(q,0,0,q,0,0);x2.globalAlpha=1;cover(x2,bg,W,H,1,.5,.5);x2.drawImage(lay,g.x,g.base-g.len,g.w,g.len);if(lit){const [a,b]=g.wick,F=g.F*lit;for(const [ww,hh,col] of [[.2,1,'rgba(255,130,30,.85)'],[.13,.8,'rgba(255,205,90,.95)'],[.07,.55,'#fff6d8']]){x2.fillStyle=col;x2.beginPath();x2.moveTo(a,b-F*hh);x2.quadraticCurveTo(a+F*ww*1.7,b-F*hh*.25,a,b);x2.quadraticCurveTo(a-F*ww*1.7,b-F*hh*.25,a,b-F*hh);x2.fill()}}}
      return still?false:undefined;
    }
    const k=clock(section,frame);let px=null;
    /* el aire del dedo o del ratón mueve la llama */
    stage.addEventListener('pointermove',e=>{if(px!==null&&!still)wind=clamp(wind+(e.clientX-px)*.012,-1.2,1.2);px=e.clientX},{signal:ac.signal});stage.addEventListener('pointerleave',()=>{px=null},{signal:ac.signal});
    root.addEventListener('resize',()=>{k.kick();if(still)frame(0,0)},{signal:ac.signal});const tick=setInterval(()=>{if(!cancelled)refresh()},60000);
    refresh();panel();
    const ready=face(`400 60px ${HAND}`,'Marta',()=>{dirty=true;k.kick();if(still&&bg)frame(0,0)}).then(async()=>{frame(0,.016);await new Promise(r=>{const q=()=>section.dataset.ready==='1'?r():setTimeout(q,40);q()});dirty=true;frame(0,.016)});
    return {ready,state:()=>({...st,ratio,goal,lit,cancelled,view,webgl:!!GL,booking:{...r}}),set(b){r={...r,...b};cancelled=false;smoke=0;refresh();panel();if(still)frame(0,0)},
      destroy(){turn++;clearInterval(tick);ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 7 · TE INVITO ══════════════════════════
     Quien invita elige plato, día, hora y frase: una servilleta cae encima y sale un enlace que envía él mismo.
     Quien lo abre levanta la servilleta y, si acepta, la mesa pasa a ser de dos. */
  /* tela: se enrolla alrededor de un cilindro que avanza desde la esquina de abajo a la derecha */
  const VS_CLOTH=`attribute vec2 p;uniform vec2 uRes,uC;uniform float uN,uL,uShadow,uGo;varying vec2 v;varying float a;varying float ds;
    void main(){v=p;vec2 d=normalize(vec2(-.80,-.60)),e=vec2(-d.y,d.x);vec2 q=(p-.5)*uN;float s=dot(q,d),n=dot(q,e);float R=uN*(.085+.035*sin(n/uN*7.+1.));
      float L=uL*uN+uN*.030*sin(n/uN*9.+uL*5.);float x=L-s;float z=0.;ds=x/uN;a=0.;
      if(x>0.){a=x/R;if(a<3.14159){s=L-R*sin(a);z=R*(1.-cos(a));}else{s=L+(x-3.14159*R);z=2.*R+uN*.018*sin(n/uN*13.+x/uN*11.);a=3.14159+.35*sin(n/uN*13.+x/uN*11.);}}
      s+=uGo*uN*1.5;z+=uGo*uN*.25;vec2 o=uC+d*s+e*n;if(uShadow>.5)o+=vec2(.42,.55)*z+vec2(.010,.016)*uN;o+=(o-uC)*z/uN*.32*(1.-uShadow);
      vec2 g=o/uRes*2.-1.;gl_Position=vec4(g.x,-g.y,uShadow>.5?.5:-z/uN*.4,1.);}`;
  const FS_CLOTH=`precision highp float;uniform sampler2D uT;uniform float uShadow,uFade;varying vec2 v;varying float a;varying float ds;
    void main(){vec4 c=texture2D(uT,v);if(c.a<.05)discard;float e=smoothstep(.1,.9,c.a);if(uShadow>.5){gl_FragColor=vec4(0.,0.,0.,.34*uFade*e);return;}
      float back=step(1.5708,a);vec3 k=c.rgb/max(c.a,.01);k=mix(k,k*vec3(.93,.91,.88),back);float n=cos(a);float l=mix(.80+.20*n,.70+.26*abs(n),back);l+=.10*sin(min(a,3.1416))*(1.-back);
      l*=1.-.26*smoothstep(-.10,0.,ds)*step(ds,0.);gl_FragColor=vec4(k*l,1.)*uFade*e;}`;
  function cloth(c){
    const gl=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,depth:true,powerPreference:'low-power'});if(!gl)return null;const P=build(gl,VS_CLOTH,FS_CLOTH);if(!P)return null;gl.useProgram(P);
    const n=72,V=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)V.push(i/n,j/n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
    const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);const t=texture(gl),u=k=>gl.getUniformLocation(P,k),U=Object.fromEntries(['uRes','uC','uN','uL','uShadow','uFade','uGo'].map(k=>[k,u(k)]));
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
    /* a 1024 y con mipmaps: reducida en el móvil, el dobladillo no sale dentado */
    return {put(s){const k=el('canvas');k.width=k.height=1024;const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,1024,1024);put(gl,t,k,true);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)},clear(){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
      draw(W,H,x,y,N,L,go,fade){gl.viewport(0,0,c.width,c.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(U.uRes,W,H);gl.uniform2f(U.uC,x,y);gl.uniform1f(U.uN,N);gl.uniform1f(U.uL,L);gl.uniform1f(U.uGo,go);gl.uniform1f(U.uFade,fade);
        for(const s of [1,0]){gl.depthFunc(s?gl.LESS:gl.LEQUAL);if(!s)gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.uShadow,s);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)}},
      free(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};
  }
  function invito(section,o={}){
    const ac=new AbortController(),still=calm(),dishes=o.dishes,phrases=o.phrases,now=()=>o.now?.()||new Date(),guest=o.code!=null,inv=guest?C.unpack(o.code,{dishes,phrases,now:now(),tz:o.schedule?.tz}):null;
    section.classList.add('mo-invito',guest?'mo-abre':'mo-crea');
    const table=el('div','mo-mantel');table.style.backgroundImage=`url("${o.media.table}")`;
    const plates=[el('div','mo-pl'),el('div','mo-pl mo-pl2')],pics=plates.map(p=>{const i=el('img');i.alt='';i.decoding='async';p.append(i);return i}),wines=[el('img','mo-vino mo-v1'),el('img','mo-vino mo-v2')];wines.forEach(w=>{w.alt='';w.src=o.media.wine});plates.forEach(p=>p.setAttribute('aria-hidden','true'));
    const c=el('canvas','mo-tela');c.setAttribute('aria-hidden','true');const lift=button('Levanta la servilleta','mo-lift mo-alza',()=>raise());
    table.append(...plates,...wines,c,lift);
    let GL=o.webgl===false?null:cloth(c),x2=GL?null:c.getContext('2d'),nap=null,W=0,H=0,cur=guest&&inv.ok?inv.dish:dishes[0],up=guest?0:1,goal=up,drag=null,pair=false,drawn='';
    const show=()=>pics.forEach(i=>{i.src=cur.top;i.style.scale=String(cur.scale||1);i.parentNode.classList.toggle('mo-pl-ph',!!cur.round)});show();
    function geo(){const r=table.getBoundingClientRect(),p=plates[0];return {x:p.offsetLeft+p.offsetWidth/2,y:p.offsetTop+p.offsetHeight/2,N:p.offsetWidth/.64,w:r.width,h:r.height}}
    function frame(t,dt){
      const f=fit(c,x2,GL?1.75:1.25);if(!f.w||!f.h||!nap)return false;W=f.w;H=f.h;const q=geo();
      if(drag===null)up=still||Math.abs(goal-up)<.002?goal:up+Math.sign(goal-up)*Math.min(Math.abs(goal-up),dt*(goal?1.05:1.5)*(.35+Math.sin(clamp(up,.04,.96)*Math.PI)));
      section.dataset.up=up.toFixed(2);lift.hidden=!guest||up>.04;const s=[W,H,q.x|0,q.y|0,q.N|0,up.toFixed(3)].join();
      if(s!==drawn){drawn=s;if(up>=.999)GL?GL.clear():x2.clearRect(0,0,W,H);
        else if(GL)GL.draw(W,H,q.x,q.y,q.N,mix(-.72,.80,clamp(up/.82)),smooth(.72,1,up)*.9,1-smooth(.9,1,up));
        else{x2.clearRect(0,0,W,H);x2.save();x2.globalAlpha=1-smooth(.6,1,up);x2.translate(q.x-up*W*.6,q.y-up*H*.5);x2.rotate(-up*.4);x2.drawImage(nap,-q.N/2,-q.N/2,q.N,q.N);x2.restore()}}
      if(up>=.999&&goal===1&&drag===null){settle?.();return false}return up===goal&&drag===null?false:undefined;
    }
    const k=clock(section,frame),bump=()=>{drawn='';k.kick();if(still)frame(0,0)};let settle=null;
    function raise(){goal=1;settle=()=>{settle=null;reveal()};bump()}
    /* se puede tirar de ella con el dedo o el ratón */
    const at=e=>[e.clientX,e.clientY];
    c.addEventListener('pointerdown',e=>{if(up>.98||(!guest))return;drag={from:at(e),up};c.setPointerCapture?.(e.pointerId);k.kick()},{signal:ac.signal});
    c.addEventListener('pointermove',e=>{if(!drag)return;const [x,y]=at(e),q=geo(),m=Math.max(-(x-drag.from[0])*.8-(y-drag.from[1])*.6,Math.abs(y-drag.from[1])*.55*(y<drag.from[1]));up=clamp(drag.up+m/(q.N*1.25),0,.8);k.kick();if(still)frame(0,0)},{signal:ac.signal});
    for(const n of ['pointerup','pointercancel'])c.addEventListener(n,()=>{if(!drag)return;drag=null;if(up>.22||(up<.02&&n==='pointerup'))raise();else{goal=0;bump()}},{signal:ac.signal});
    root.addEventListener('resize',bump,{signal:ac.signal});
    const side=el('div','mo-lado'),cardBox=el('div','mo-carta'),live=el('p','mo-nota');live.setAttribute('role','status');const al=d=>el('p','mo-al',`Alérgenos: ${d.allergens||'pregunta en sala'}`);
    let reveal=()=>{},api={};
    const invitation=(from,d,when,phrase)=>{cardBox.replaceChildren(el('p','mo-de',`${from||'Tu nombre'} te invita`),el('h2','mo-plato',d.name),el('p','mo-cuando',when));if(phrase)cardBox.append(el('p','mo-frase',phrase));return cardBox};

    if(guest){
      const cta=el('div','mo-cta');
      if(!inv.ok){table.classList.add('mo-sola');up=goal=0;lift.remove();c.remove();const T={caducada:['Esta invitación ya ha pasado','La fecha de la cena ya pasó. Pide otra a quien te la envió o reserva tú.'],'sin-plato':['Ese plato ya no está en la carta','La cita puede seguir en pie. Habla con quien te invitó o mira la carta de hoy.'],rota:['No podemos leer esta invitación','El enlace está incompleto. Pide que te lo envíen otra vez.']}[inv.reason];
        cardBox.append(el('h2','mo-plato',T[0]),el('p','mo-cuando',T[1]));cta.append(button('Reservar mesa','mo-b',()=>o.action?.('reserve')),button('Ver la carta','mo-b mo-b2',()=>o.action?.('menu')));side.append(cardBox,cta);section.dataset.invito=inv.reason}
      else{
        section.dataset.invito='cerrada';cardBox.append(el('p','mo-de',`${inv.from} te invita`),el('p','mo-cuando','Hay algo debajo de la servilleta.'));side.append(cardBox,cta,live);
        reveal=()=>{section.dataset.invito='abierta';invitation(inv.from,inv.dish,inv.when,inv.phrase);cardBox.append(al(inv.dish));
          cta.replaceChildren(button('Acepto','mo-b',yes),button('Ese día no puedo','mo-b mo-b2',no));live.classList.add('mo-sr');live.textContent=`${inv.from} te invita a ${inv.dish.name}, ${inv.when}.`;if(lift===doc.activeElement||doc.activeElement===doc.body)cta.firstChild.focus({preventScroll:true})};
        const yes=()=>{pair=true;table.classList.add('mo-dos');section.dataset.invito='aceptada';cardBox.replaceChildren(el('h2','mo-plato','Ya sois dos'),el('p','mo-cuando',`${inv.dish.name}, ${inv.when}`),al(inv.dish));cta.replaceChildren(button('Pedir mesa para dos','mo-b',()=>o.action?.('reserve-two',{date:inv.date,time:inv.time,dish:inv.dish.id,people:2})));live.classList.remove('mo-sr');live.textContent='La mesa todavía no está reservada: falta pedirla.';cta.firstChild.focus({preventScroll:true});bump()};
        const no=()=>{section.dataset.invito='otro-dia';cardBox.replaceChildren(el('h2','mo-plato','Otro día será'),el('p','mo-cuando',`Díselo a ${inv.from} y elegid otra fecha.`));cta.replaceChildren(button(`Avisar a ${inv.from}`,'mo-b',()=>o.action?.('tell',{text:`¡Gracias por invitarme a ${inv.dish.name}! Ese día no puedo. ¿Buscamos otro?`})),button('Sí puedo','mo-b mo-b2',yes));live.textContent='';cta.firstChild.focus({preventScroll:true})};
      }
      section.replaceChildren(table,side);
    }else{
      const D=C.days(o.schedule,now()),n=uid(),f=el('form','mo-forma'),pick=(leg,list,name,cls,on)=>{const s=el('fieldset',cls);s.append(el('legend','',leg));const w=el('div','mo-ops');list.forEach(([v,node,label],i)=>{const l=el('label'),r=el('input');r.type='radio';r.name=n+name;r.value=v;r.checked=!i;if(label)r.setAttribute('aria-label',label);r.addEventListener('change',on);l.append(r,node);w.append(l)});s.append(w);return s};
      const thumb=d=>{const i=el('img');i.src=d.top;i.alt='';if(d.round)i.className='mo-th-ph';return i},val=k=>f.querySelector(`input[name="${n+k}"]:checked`)?.value;
      const nm=el('input');nm.type='text';nm.maxLength=18;nm.autocomplete='off';nm.placeholder='Tu nombre';nm.id=n+'n';const nl=el('label','mo-lb','¿Quién invita?');nl.htmlFor=nm.id;
      const dayS=el('select'),timeS=el('select');dayS.setAttribute('aria-label','Día');timeS.setAttribute('aria-label','Hora');for(const d of D)dayS.append(new Option(d.label[0].toUpperCase()+d.label.slice(1),d.date));
      const hours=()=>{const d=D.find(x=>x.date===dayS.value),keep=timeS.value;timeS.replaceChildren(...(d?.times||[]).map(t=>new Option(t,t)));const w=d?.times.includes(keep)?keep:d?.times.includes('21:00')?'21:00':d?.times.at(-1);if(w)timeS.value=w};
      const go=el('button','mo-b','Crear la invitación');go.type='submit';const out=el('div','mo-enlace');out.hidden=true;const price=el('p','mo-al'),when=()=>dayS.value&&timeS.value?`${C.longDate(dayS.value)}, ${timeS.value}`:'';
      const sync=()=>{const d=dishes.find(x=>x.id===val('d'))||dishes[0];if(d!==cur){cur=d;show()}price.textContent=[d.name,d.price].filter(Boolean).join(' · ');invitation(C.name(nm.value),d,when(),phrases[val('p')]);if(!out.hidden){out.hidden=true;go.hidden=false;section.dataset.invito='creando';goal=1;bump()}};
      const row=el('div','mo-citas');row.append(dayS,timeS);const wl=el('p','mo-lb','¿Cuándo?');
      f.append(el('h2','mo-h mo-h-s',o.heading||'Te invito'),pick('¿A qué?',dishes.map(d=>[d.id,thumb(d),d.name]),'d','mo-platos',sync),price,wl,row,pick('¿Por qué?',Object.entries(phrases).map(([k,t])=>[k,el('span','',t)]),'p','mo-frases',sync),nl,nm,go,out,live);
      const need=el('p','mo-al','');if(!D.length){go.disabled=true;need.textContent='El restaurante no ha publicado su horario: todavía no se puede elegir día.';f.append(need)}
      dayS.addEventListener('change',()=>{hours();sync()});timeS.addEventListener('change',sync);nm.addEventListener('input',sync);{const d=D.find(x=>x.date!==C.wall(now(),o.schedule?.tz).date&&x.times.includes('21:00'));if(d)dayS.value=d.date}hours();
      f.addEventListener('submit',e=>{e.preventDefault();if(!C.name(nm.value)){live.textContent='Pon tu nombre para que sepa quién invita.';nm.focus();return}
        const code=C.pack({from:nm.value,dish:cur.id,date:dayS.value,time:timeS.value,phrase:val('p')}),url=o.link(code);section.dataset.invito='creada';section.dataset.code=code;goal=0;settle=null;bump();go.hidden=true;out.hidden=false;live.textContent='';
        const a=el('a','mo-b mo-b2','Verla como la verá');a.href=url;const cp=button('Copiar el enlace','mo-b mo-b2',async()=>{try{await root.navigator.clipboard.writeText(url);live.textContent='Enlace copiado.'}catch{live.textContent=url}}),r=el('div','mo-cta');
        if(root.navigator.share)r.append(button('Enviar','mo-b',()=>root.navigator.share({title:`${C.name(nm.value)} te invita`,text:`${C.name(nm.value)} te invita a cenar`,url}).catch(()=>{})));r.append(cp,a);
        out.replaceChildren(r,el('p','mo-al','Lo envías tú. El enlace lleva tu nombre, el plato y la cita; no se guarda en ningún sitio y deja de valer al llegar la hora.'));out.querySelector('button')?.focus({preventScroll:true});table.scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'})});
      table.append(cardBox);side.append(f);section.replaceChildren(table,side);section.dataset.invito='creando';sync();
    }
    const ready=Promise.all([img(o.media.napkin),face(`400 40px ${HAND}`,'Te invita',null),face('700 40px "Barlow Condensed"','Ya sois dos',null)]).then(([i])=>{nap=i;if(i&&GL)GL.put(i);section.dataset.ready='1';bump();frame(0,.016)});
    return {ready,state:()=>({up,goal,pair,guest,invitation:inv,webgl:!!GL,phase:section.dataset.invito,code:section.dataset.code}),raise,destroy(){ac.abort();k.stop();GL?.free();section.replaceChildren()}};
  }
  M._kit.quad=quad;/* lo usan los lotes 3 y 4 */M._kit.framing=framing;/* lo usa el lote 4 */
  Object.assign(M,{sobremesa,vela,invito});
})(window);
