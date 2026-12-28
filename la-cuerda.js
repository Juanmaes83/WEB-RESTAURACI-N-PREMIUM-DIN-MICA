/* La Cuerda de la Casa (28/12/2026, lote B) · los recuerdos del local, colgados con pinzas de una cuerda de verdad.
   · Es otra forma de ver los Recuerdos (Class 23) que el restaurante ya tiene: no pide datos nuevos y no inventa ninguno.
   · Se recorre con el desplazamiento normal del navegador (dedo, rueda, teclado o flechas). La cuerda cede con el peso y las
     fotos se mecen como un péndulo al moverla o al rozarlas. Con «reducir movimiento», todo está quieto y se lee igual.
   · Cuerda, pinza, clavo, papel y pared: fotografía 3D propia (tools/cuerda-pinza-papel.blender.py). Idea de origen: la galería
     de cuerda de Juan; aquí rehecha sin three.js.
     RestaurantCuerda.render(recuerdos,{open}) → {node, destroy, state}
     recuerdo: {id, title, meta, text, src, kind:'image'|'video', poster, alt, pegs:1|2, sample}
   · Se agarra y se tira: la foto se queda atrás, la cuerda sigue sola un poco al soltar y todo vuelve a su sitio.
   · Cada pinza se suelta con un toque. Con dos, la foto se queda colgando de la otra; sin ninguna, cae, bota y espera en el suelo.
     Tocarla la vuelve a colgar. Nada de eso cambia el proyecto: al recargar, todo está colgado.
   Ver docs/LA-CUERDA-Y-LA-ENTRADA.md */
(function(root){
  'use strict';
  if(root.RestaurantCuerda)return;
  const doc=root.document,A='assets/biblioteca/entrada-cuerda/',TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const img=(cls,src)=>{const n=el('img',cls);n.alt='';n.decoding='async';n.draggable=false;n.src=src;return n};
  /* siempre los mismos ángulos: la misma foto cuelga igual en cada visita */
  const seed=i=>((i*.6180339887)%1);

  /* ───────── cálculo puro: la cuerda en reposo con sus pesos ─────────
     n nudos entre dos clavos, tensión T: T·(y[i-1]-2y[i]+y[i+1]) = -(peso propio + fotos). Sistema tridiagonal, solución exacta. */
  function rest(n,loads,own=1,T=1){
    const c=new Float64Array(n),d=new Float64Array(n),y=new Float64Array(n);
    for(let i=1;i<n-1;i++){const f=(own+(loads[i]||0))/T,m=2-(i>1?c[i-1]:0);c[i]=1/m;d[i]=(f+(i>1?d[i-1]:0))/m}
    for(let i=n-2;i>0;i--)y[i]=d[i]+c[i]*y[i+1];
    return y;
  }
  /* cuántas fotos caben entre clavo y clavo, sin dejar una sola en el último tramo si se puede evitar */
  function spans(count,per){const k=Math.max(1,Math.ceil(count/per)),out=[];for(let i=0,left=count;i<k;i++){const n=Math.ceil(left/(k-i));out.push(n);left-=n}return out}

  function render(items,{open=null,label='La cuerda de la casa'}={}){
    const words={'Soltar pinza':'Release peg','Volver a colgar':'Hang back up','Más recuerdos':'More memories','Recuerdos anteriores':'Previous memories','Vídeo':'Video','recuerdos':'memories','recuerdo':'memory','La cuerda de la casa':'The house line','Imagen orientativa':'Illustrative image'};
    const I=root.RestaurantIdiomas;I?.add(words);
    const tr=t=>I?.t(t)||(/^en/i.test(doc.documentElement.lang)?words[t]||t:t);
    /* cada rótulo sabe volver a escribirse cuando cambia el idioma */
    const says=[],say=fn=>{fn();says.push(fn)};
    const videos=new root.IntersectionObserver(entries=>{
      for(const entry of entries){
        const video=entry.target;
        if(entry.isIntersecting&&!still.matches&&!doc.hidden)video.play().catch(()=>{});
        else video.pause();
      }
    },{threshold:0});
    const list=(items||[]).filter(i=>i&&(txt(i.title)||txt(i.text)||i.src)),still=root.matchMedia('(prefers-reduced-motion: reduce)');
    const node=el('div','lc'),scroll=el('div','lc-scroll'),line=el('div','lc-line'),ul=el('ul','lc-list');node.dataset.lc='1';node.dataset.lcCount=list.length;
    scroll.tabIndex=0;scroll.setAttribute('role','group');say(()=>scroll.setAttribute('aria-label',`${tr(label)}: ${list.length} ${tr(list.length===1?'recuerdo':'recuerdos')}`));
    line.append(ul);scroll.append(line);node.append(scroll);
    const cards=list.map((it,i)=>{
      const li=el('li','lc-item'),b=el('button','lc-photo'),title=txt(it.title),meta=txt(it.meta);b.type='button';b.dataset.lcItem=it.id??i;
      if(it.src){
        const pic=el('span','lc-pic');let m;
        if(it.kind==='video'){m=el('video');m.muted=true;m.loop=true;if(it.poster)m.poster=it.poster;videos.observe(m);m.playsInline=true;m.preload='metadata';m.src=it.src;m.addEventListener('loadedmetadata',()=>fit(m.videoWidth,m.videoHeight))}
        else{m=img('',it.src);m.alt=txt(it.alt)||'';m.addEventListener('load',()=>fit(m.naturalWidth,m.naturalHeight));m.addEventListener('error',()=>{pic.remove();b.classList.add('is-note');if(!b.querySelector('.lc-text')&&txt(it.text)){const t=el('span','lc-text',txt(it.text)),h=b.querySelector('.lc-title');h?h.after(t):b.prepend(t)}measure()})}
        /* la foto manda en su forma, dentro de lo que cabe en un papel */
        const fit=(w,h)=>{if(w&&h){pic.style.aspectRatio=String(clamp(w/h,.8,1.3));measure()}};
        pic.append(m);for(const [on,word] of [[it.kind==='video','Vídeo'],[it.sample===true,'Imagen orientativa']])if(on){const tag=el('span',word==='Vídeo'?'lc-tag':'lc-tag lc-sample');say(()=>{tag.textContent=tr(word)});pic.append(tag)}b.append(pic);
      }else b.classList.add('is-note');
      if(title)b.append(el('span','lc-title',title));if(!it.src&&txt(it.text))b.append(el('span','lc-text',txt(it.text)));if(meta)b.append(el('span','lc-meta',meta));
      if(open)b.setAttribute('aria-haspopup','dialog');
      li.append(b);ul.append(li);
      const c={li,b,it,i,x:0,span:0,k:0,h:200,base:(seed(i+1)-.5)*.075,th:0,v:0,phase:seed(i+3)*TAU,m:1};
      c.pegs=[];
      const count=Number(it.pegs)===2?2:1;
      const again=el('span','lc-again');say(()=>{again.textContent=tr('Volver a colgar')});again.setAttribute('aria-hidden','true');
      function restore(){
        for(const pin of c.pegs)pin.hidden=false;
        c.side=0;c.fallen=false;delete li.dataset.fallen;li.classList.remove('lc-loose');again.remove();
        b.removeAttribute('aria-label');if(open)b.setAttribute('aria-haspopup','dialog');
        balance();lift(c);b.focus({preventScroll:true});
      }
      for(let j=0;j<count;j++){
        const pin=el('button','lc-release');
        pin.type='button';pin.style.left=(count===1?0:j?1:-1)*.27+'em';
        say(()=>pin.setAttribute('aria-label',tr('Soltar pinza')+' '+(j+1)+' · '+(title||i+1)));
        pin.append(img('lc-peg',A+'pinza.webp'));li.append(pin);c.pegs.push(pin);
        pin.onclick=()=>{
          pin.hidden=true;const was=pose(c);
          const other=c.pegs.find(p=>!p.hidden);
          c.fallen=!other;c.side=other?(j?-1:1):0;
          li.classList.add('lc-loose');
          if(c.fallen){li.dataset.fallen='1';b.removeAttribute('aria-haspopup');b.setAttribute('aria-label',tr('Volver a colgar')+' · '+(title||i+1));li.append(again)}
          balance();let_go(c,was);(other||b).focus({preventScroll:true});
        };
      }
      say(()=>{if(c.fallen)b.setAttribute('aria-label',tr('Volver a colgar')+' · '+(title||i+1))});
      if(count===2)li.dataset.pegs='2';
      b.addEventListener('click',()=>{if(drag.moved)return;if(c.fallen){restore();return}c.v+=.5;nudge(c,1.4);wake();open?.(it,b)});
      /* rozarla con el ratón la empuja en el sentido en que pasas */
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!still.matches){c.v+=clamp((e.movementX||0)*.05,-1.2,1.2);wake()}});
      return c;
    });
    const prev=el('button','lc-go lc-prev'),next=el('button','lc-go lc-next');
    for(const [b,d,t] of [[prev,-1,'Recuerdos anteriores'],[next,1,'Más recuerdos']]){b.type='button';say(()=>b.setAttribute('aria-label',tr(t)));b.append(el('span','',d<0?'‹':'›'));b.addEventListener('click',()=>scroll.scrollBy({left:d*scroll.clientWidth*.72,behavior:still.matches?'auto':'smooth'}));node.append(b)}

    /* ───────── medidas ───────── */
    const L={W:0,card:0,gap:0,y:0,rope:0,tile:0,dpr:1};let S=[],tile=null,texture=null,frame=0,alive=true,seen=false,last=0,sx=0,sv=0,calm=0,measuring=0,glide=0,far=0,hold=null,jump=0,tries=0,retry=0;
    const N=41;
    const drag={moved:false};
    function measure(){if(!measuring&&alive)measuring=root.requestAnimationFrame(()=>{measuring=0;if(alive)layout()})}
    function layout(){
      const W=node.clientWidth;if(!W||!list.length)return;
      L.W=W;L.dpr=Math.min(2,root.devicePixelRatio||1);L.card=W<640?clamp(W*.5,150,220):clamp(W*.19,190,250);L.gap=L.card*(W<640?1.2:1.26);L.rope=L.card*.088;L.y=L.card*.42;
      node.style.setProperty('--lc-card',L.card+'px');
      S.forEach(s=>s.c.remove());
      const width=Math.max(W,(cards.length+.32)*L.gap);
      line.style.width=width+'px';
      const canvas=el('canvas','lc-rope');
      canvas.setAttribute('aria-hidden','true');
      canvas.addEventListener('contextrestored',()=>{if(alive&&S[0]?.c===canvas){retile();paint(true)}});
      const sag=Math.min(W*.075,L.card*.39);
      const H=L.y+sag+L.card*.26;
      canvas.width=Math.round(W*L.dpr);canvas.height=Math.round(H*L.dpr);
      canvas.style.cssText='left:0;width:'+W+'px;height:'+H+'px';
      node.prepend(canvas);
      S=[{x:0,w:W,H,c:canvas,cards,u:new Float64Array(N),v:new Float64Array(N),d:new Float64Array(N),drawn:0,dirty:true,sag}];
      for(const c of cards){
        c.x=(c.i+.66)*width/(cards.length+.32);c.h=c.b.offsetHeight||c.h;
        c.m=clamp(c.h/(L.card*1.25),.7,1.4);
      }
      line.style.height=Math.ceil(H+Math.max(...cards.map(c=>c.h))+L.card*.19)+'px';
      balance();
      retile();paint(true);arrows();node.dataset.lcReady='1';
    }
    const at=(s,k)=>{const a=clamp(Math.floor(k),0,N-2),f=k-a;return (s.rest[a]+s.u[a])*(1-f)+(s.rest[a+1]+s.u[a+1])*f};
    const yAt=c=>L.y+at(S[c.span],c.k);
    const slope=c=>{const s=S[c.span];return Math.atan2(at(s,c.k+1)-at(s,c.k-1),2*s.w/(N-1))};
    /* la textura se reduce una vez al tamaño en que se va a ver: sin dientes y sin gastar */
    /* la foto se pide y se descodifica entera antes de usarla */
    function load(){const t=new Image(),go=()=>{if(!alive)return;texture=t;retile();if(S.length)paint(true)};t.onload=()=>t.decode?t.decode().then(go,go):go();t.onerror=()=>{if(alive&&tries<8){clearTimeout(retry);retry=root.setTimeout(load,Math.min(3e3,250*++tries))}};t.src=A+'cuerda.webp'}
    function retile(){
      if(!texture)return;const h=Math.max(8,Math.round(L.rope/.75*L.dpr)),w=h*2;tile=tile||el('canvas');let src=texture,sw=texture.naturalWidth,sh=texture.naturalHeight;
      while(sh>h*2){const t=el('canvas');t.width=sw=Math.round(sw/2);t.height=sh=Math.round(sh/2);t.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0,sw,sh);src=t}
      tile.width=w;tile.height=h;/* en memoria normal: con la tarjeta gráfica, Safari la devolvía vacía */const x=tile.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);
      /* Safari, a veces, devuelve la textura en blanco (28/12, visto en el Mac de GitHub): se comprueba, la cuerda sale lisa y se vuelve a pedir, sin rendirse: una cuerda sin textura no vale */
      if(x.getImageData(w>>1,h>>1,1,1).data[3]<200){tile=null;clearTimeout(retry);retry=root.setTimeout(()=>{if(alive)load()},Math.min(3e3,250*++tries))}else tries=0;
    }
    function draw(s){
      s.d.set(s.u);s.drawn++;/* también en memoria normal: con la tarjeta gráfica, Safari llegó a dejar en blanco la cuerda entera (28/12) */const x=s.c.getContext('2d',{willReadFrequently:true}),d=L.dpr,P=[];x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,s.w,s.H);
      /* curva suave que pasa por los nudos */
      const M=Math.max(24,Math.ceil(s.w/5));for(let i=0;i<=M;i++){const k=i/M*(N-1),a=clamp(Math.floor(k),0,N-2),f=k-a,g=q=>{q=clamp(q,0,N-1);return s.rest[q]+s.u[q]},p0=g(a-1),p1=g(a),p2=g(a+1),p3=g(a+2);
        P.push([i/M*s.w,L.y+.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f)])}
      /* sombra en la pared: luz de tarde desde arriba a la izquierda */
      x.lineCap='butt';x.lineJoin='round';for(const [w,a] of [[2.1,.05],[1.5,.07],[.95,.1]]){x.beginPath();P.forEach(([px,py],i)=>x[i?'lineTo':'moveTo'](px+L.rope*.5,py+L.rope*1.15));x.lineWidth=L.rope*w;x.strokeStyle=`rgba(58,36,14,${a})`;x.stroke()}
      /* debajo de la textura siempre hay una cuerda lisa, algo más fina: pase lo que pase con la textura, las fotos nunca cuelgan de nada */
      x.beginPath();P.forEach(([px,py],i)=>x[i?'lineTo':'moveTo'](px,py));x.lineWidth=L.rope*(tile?.66:1);x.strokeStyle='#a57c4b';x.stroke();if(!tile)return;
      let run=s.x*d%tile.width;const th=tile.height/d;
      for(let i=0;i<M;i++){const [ax,ay]=P[i],[bx,by]=P[i+1],len=Math.hypot(bx-ax,by-ay),an=Math.atan2(by-ay,bx-ax);x.save();x.translate(ax,ay);x.rotate(an);
        let left=len*d+1.2,pos=0;while(left>0){const o=run%tile.width,w=Math.min(left,tile.width-o);x.drawImage(tile,o,0,w,tile.height,pos/d,-th/2,w/d,th);pos+=w;left-=w;run+=w}
        run-=1.2;x.restore()}
    }
    // Coordenadas del lienzo fijas. El peso viaja con cada punto de apoyo.
    function balance(){
      const s=S[0];if(!s)return;
      const loads=new Float64Array(N);
      for(const c of cards){
        const k=(c.x-scroll.scrollLeft+(c.side||0)*L.card*.27)/L.W*(N-1);
        c.k=clamp(k,0,N-1);
        if(c.fallen||k<=0||k>=N-1)continue;
        const a=Math.floor(k),f=k-a;
        loads[a]+=c.m*7*(1-f);loads[a+1]+=c.m*7*f;
      }
      s.rest=rest(N,loads);
      const scale=s.sag/Math.max(520,...s.rest);
      for(let i=0;i<N;i++)s.rest[i]*=scale;
      s.dirty=true;
    }
    /* dónde descansa cada foto: colgada, de una sola pinza o en el suelo */
    const floor=c=>line.offsetHeight-c.h-L.card*.08,lean=c=>c.fallen?(seed(c.i+7)-.5)*.17:c.side?c.side*.42:c.base+slope(c)*.55;
    const pose=c=>({y:c.y??yAt(c),a:c.a??c.base});
    function paint(all){
      const s=S[0];if(!s)return;
      if(all||s.dirty){draw(s);s.dirty=false}
      for(const c of cards){
        const f=c.free,pivot=(c.side||0)*L.card*.27;
        c.y=f?f.y:c.fallen?floor(c):yAt(c);c.a=f?f.a:lean(c)+(c.fallen?0:c.th);
        /* al caer gira sobre su centro; colgada, sobre la pinza que la sujeta */
        c.li.style.transformOrigin=c.fallen||f?.up?'0 '+(c.h/2).toFixed(1)+'px':pivot.toFixed(1)+'px 0';
        c.li.style.transform='translate3d('+c.x.toFixed(2)+'px,'+c.y.toFixed(2)+'px,0) rotate('+c.a.toFixed(4)+'rad)';
      }
    }

    /* ───────── movimiento ───────── */
    function nudge(c,px){const s=S[c.span];if(!s||still.matches)return;const a=Math.round(c.k);for(let q=-3;q<=3;q++)if(a+q>0&&a+q<N-1)s.v[a+q]+=px*60*Math.exp(-q*q/4)*.16}
    /* suelta: con otra pinza, péndulo sobre ella; sin ninguna, cae. Quieto si se pidió menos movimiento */
    function let_go(c,was){
      if(still.matches){c.free=null;return paint(true)}
      c.free=c.fallen?{y:was.y,a:was.a,v:-60,w:(seed(c.i+2)-.5)*1.6+(was.a||.05)*2.4,hits:0}:{hang:true,y:yAt(c),a:was.a,w:0};
      nudge(c,-2.4);paint(true);wake();
    }
    function lift(c){if(still.matches){c.free=null;return paint(true)}c.free={up:true,y:c.y,a:c.a,from:c.y,tilt:c.a,t:0};paint(true);wake()}
    function free(c,dt){
      const f=c.free;
      if(f.hang){f.y=yAt(c);const d=f.a-lean(c);f.w+=(-34/c.m*Math.sin(d)-2.1*f.w)*dt;f.a+=f.w*dt;if(Math.abs(d)<.004&&Math.abs(f.w)<.02)c.free=null;return 1}
      if(f.up){f.t=Math.min(1,f.t+dt/.52);const k=1-(1-f.t)**3;f.y=f.from+(yAt(c)-f.from)*k;f.a=f.tilt+(lean(c)-f.tilt)*k;if(f.t>=1){c.free=null;c.th=0;c.v=(seed(c.i+4)-.5)*2.6;nudge(c,2.2)}return 1}
      /* papel: pesa poco y el aire lo frena; bota dos veces, cada una menos, y se acuesta */
      const g=L.card*9,y=floor(c),rest=lean(c);f.v+=(g-f.v*1.1)*dt;f.y+=f.v*dt;f.a+=f.w*dt;f.w+=(-9*(f.a-rest)-1.4*f.w)*dt;
      if(f.y>=y){f.y=y;f.hits++;f.v*=-.27;f.w=f.w*.45+(rest-f.a)*5;if(Math.abs(f.v)<L.card*.22)f.v=0}
      if(f.hits&&!f.v&&f.y>=y-.5){f.y=y;f.a+=(rest-f.a)*Math.min(1,dt*14);if(Math.abs(f.a-rest)<.003)c.free=null}
      return 1;
    }
    function step(now){
      frame=0;if(!alive||!seen||still.matches)return;
      /* tiempo real, en pasos cortos: en un equipo lento la cuerda va a saltos, pero tarda lo mismo */
      const gone=clamp((now-last)/1000,.001,.6),turns=Math.ceil(gone*30-1e-6),dt=gone/turns;last=now;
      const x=scroll.scrollLeft,v=now<jump?0:(x-sx)/gone;if(now<jump)sv=0;sx=x;const acc=clamp((v-sv)/gone,-9000,9000);sv+=(v-sv)*.5;
      let energy=0;
      for(let turn=1;turn<=turns;turn++){
      energy=Math.abs(sv)*.01;
      /* al soltar el ratón la cuerda sigue sola y se frena; en los extremos se para */
      if(glide){const a=scroll.scrollLeft;far+=glide*dt;const whole=Math.trunc(far);far-=whole;if(whole){scroll.scrollLeft=a+whole;if(scroll.scrollLeft===a)glide=0}glide*=Math.exp(-3.1*dt);if(Math.abs(glide)<24)glide=0;energy+=1}
      for(const s of S){
        let e=0,off=0;const h=dt/4;
        for(let r=0;r<4;r++){for(let i=1;i<N-1;i++)s.v[i]+=(5200*(s.u[i-1]+s.u[i+1]-2*s.u[i])-60*s.u[i]-3.4*s.v[i])*h;for(let i=1;i<N-1;i++){s.u[i]=clamp(s.u[i]+s.v[i]*h,-L.card*.16,L.card*.16);e+=Math.abs(s.v[i])}}
        /* se redibuja solo si algún punto se ha movido lo bastante para verse */
        for(let i=1;i<N-1;i++)off=Math.max(off,Math.abs(s.u[i]-s.d[i]));if(off>.3)s.dirty=true;energy+=e*.02;
      }
      for(const c of cards){
        if(c.free)energy+=free(c,dt);
        if(c===hold?.card&&drag.moved)continue;
        if(c.x<x-L.card*2||c.x>x+L.W+L.card*2){c.th=c.v=0;continue}
        /* péndulo: gravedad, aire, el tirón al desplazar y una brisa mínima */
        const air=Math.sin(now*.00063+c.phase)*.05+Math.sin(now*.00141+c.phase*2.3)*.03;
        c.v+=(-26/c.m*Math.sin(c.th)-1.7*c.v+(turn>1?0:acc)*.0011/c.m+air)*dt;c.th=clamp(c.th+c.v*dt,-.42,.42);energy+=Math.abs(c.v);
        if(turn===turns&&Math.abs(acc)>500)nudge(c,clamp(Math.abs(acc)*.00004,0,.12));
      }
      }
      calm=energy<.02?calm+1:0;paint(false);wake(true);
    }
    function wake(following){if(!frame&&alive&&seen&&S.length&&!still.matches&&!doc.hidden){if(following!==true&&(!last||performance.now()-last>120)){last=performance.now();sx=scroll.scrollLeft;sv=0}frame=root.requestAnimationFrame(step)}}
    function arrows(){const max=scroll.scrollWidth-scroll.clientWidth,x=scroll.scrollLeft;prev.hidden=next.hidden=max<8;prev.disabled=x<4;next.disabled=x>max-4}
    const onScroll=()=>{balance();arrows();paint(false);wake()};
    scroll.addEventListener('scroll',onScroll,{passive:true});
    /* con ratón también se puede agarrar y arrastrar; con el dedo lo hace el navegador */
    scroll.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.deltaX||!e.deltaY)return;
      const x=scroll.scrollLeft;
      scroll.scrollLeft+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?L.W:1);
      if(scroll.scrollLeft!==x)e.preventDefault();
    },{passive:false});
    /* con teclado, la foto que recibe el foco queda entera a la vista: Safari, a veces, la deja cortada */
    const show=e=>{const c=cards.find(k=>k.b===e.target);if(!c||hold||!e.target.matches(':focus-visible'))return;glide=0;jump=performance.now()+450;/* el salto al foco no sacude las fotos. Safari recoloca por su cuenta un poco después: se vuelve a mirar */const keep=()=>{if(!alive||hold||doc.activeElement!==c.b)return;const half=L.card*.62,x=c.x-scroll.scrollLeft,w=scroll.clientWidth;if(x-half<0)scroll.scrollTo({left:c.x-half,behavior:'instant'});else if(x+half>w)scroll.scrollTo({left:c.x+half-w,behavior:'instant'})};root.requestAnimationFrame(keep);root.setTimeout(keep,160);root.setTimeout(keep,340)};
    scroll.addEventListener('focusin',show);
    const down=e=>{glide=0;if(e.pointerType!=='mouse'||e.button||e.target.closest('.lc-release'))return;hold={card:cards.find(c=>c.b.contains(e.target)),x:e.clientX,s:scroll.scrollLeft,at:e.timeStamp,last:e.clientX,v:0};drag.moved=false};
    const move=e=>{
      if(!hold)return;const d=e.clientX-hold.x;if(!drag.moved&&Math.abs(d)<6)return;
      const dt=Math.max(1,e.timeStamp-hold.at)/1000;hold.v+=((hold.last-e.clientX)/dt-hold.v)*.45;hold.at=e.timeStamp;hold.last=e.clientX;
      /* la foto agarrada va por delante, hacia donde tiras; las demás se quedan atrás por su peso */
      const c=hold.card;if(c&&!c.fallen&&!c.free&&!still.matches){c.th=clamp(c.th+(clamp(-(d/L.card)*.24+hold.v*.00012,-.4,.4)-c.th)*.4,-.4,.4);c.v=0}
      drag.moved=true;node.classList.add('is-drag');scroll.scrollLeft=hold.s-d;wake()};
    const up=e=>{if(!hold)return;const h=hold;hold=null;node.classList.remove('is-drag');if(drag.moved&&!still.matches&&e.type==='pointerup'&&e.timeStamp-h.at<90){glide=clamp(h.v,-2600,2600);far=0}wake();root.setTimeout(()=>{drag.moved=false},0)};
    scroll.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
    const io=new root.IntersectionObserver(es=>{const on=es[es.length-1].isIntersecting;if(on&&!seen){seen=true;if(!node.dataset.lcSeen){node.dataset.lcSeen='1';/* al llegar, la cuerda acaba de recibir las fotos */if(!still.matches)cards.forEach(c=>{c.v+=(seed(c.i+5)-.5)*1.5;if(S.length)nudge(c,1.1)})}wake()}else if(!on){seen=false;if(frame){root.cancelAnimationFrame(frame);frame=0}}},{threshold:.08});
    io.observe(node);
    const ro=new root.ResizeObserver(()=>{if(Math.abs(node.clientWidth-L.W)>1)measure()});ro.observe(node);
    const syncVideos=()=>node.querySelectorAll('video').forEach(v=>{v.pause();videos.unobserve(v);videos.observe(v)});const vis=()=>{syncVideos();if(!doc.hidden)wake()},motion=()=>{syncVideos();glide=0;for(const c of cards){c.th=c.v=0;c.free=null}for(const s of S){s.u.fill(0);s.v.fill(0)}paint(true);wake()};doc.addEventListener('visibilitychange',vis);still.addEventListener?.('change',motion);
    const offLang=I?.onChange(()=>says.forEach(f=>f()));
    load();
    doc.fonts?.ready?.then(()=>measure());measure();
    return {node,destroy(){alive=false;offLang?.();root.cancelAnimationFrame(frame);root.cancelAnimationFrame(measuring);node.querySelectorAll("video").forEach(v=>v.pause());videos.disconnect();io.disconnect();ro.disconnect();root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',up);doc.removeEventListener('visibilitychange',vis);still.removeEventListener?.('change',motion);for(const s of S)s.c.width=s.c.height=0;node.remove()},
      state:()=>({count:cards.length,spans:S.map(s=>s.cards.length),running:!!frame,drawn:S.reduce((a,s)=>a+s.drawn,0),seen,textured:!!tile,angles:cards.map(c=>+c.th.toFixed(4)),poses:cards.map(c=>({y:c.y,a:c.a,free:!!c.free,fallen:!!c.fallen,side:c.side||0})),glide,floor:cards.map(floor),sag:S.map(s=>Math.max(...s.rest)),width:line.offsetWidth})};
  }
  root.RestaurantCuerda={render,rest,spans};
})(window);
