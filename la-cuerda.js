/* La Cuerda de la Casa (28/12/2026, lote B) · los recuerdos del local, colgados con pinzas de una cuerda de verdad.
   · Es otra forma de ver los Recuerdos (Class 23) que el restaurante ya tiene: no pide datos nuevos y no inventa ninguno.
   · Se recorre con el desplazamiento normal del navegador (dedo, rueda, teclado o flechas). La cuerda cede con el peso y las
     fotos se mecen como un péndulo al moverla o al rozarlas. Con «reducir movimiento», todo está quieto y se lee igual.
   · Cuerda, pinza, clavo, papel y pared: fotografía 3D propia (tools/cuerda-pinza-papel.blender.py). Idea de origen: la galería
     de cuerda de Juan; aquí rehecha sin three.js.
     RestaurantCuerda.render(recuerdos,{open}) → {node, destroy, state}
     recuerdo: {id, title, meta, text, src, kind:'image'|'video', alt}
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
    const words={'Soltar pinza':'Release peg','Volver a colgar':'Hang back up','Más recuerdos':'More memories','Recuerdos anteriores':'Previous memories','Vídeo':'Video','recuerdos':'memories','recuerdo':'memory','La cuerda de la casa':'House memories'};
    root.RestaurantIdiomas?.add(words);
    const tr=t=>root.RestaurantIdiomas?.t(t)||(/^en/i.test(doc.documentElement.lang)?words[t]||t:t);
    const videos=new root.IntersectionObserver(entries=>{
      for(const entry of entries){
        const video=entry.target;
        if(entry.isIntersecting&&!still.matches&&!doc.hidden)video.play().catch(()=>{});
        else video.pause();
      }
    },{threshold:0});
    const list=(items||[]).filter(i=>i&&(txt(i.title)||txt(i.text)||i.src)),still=root.matchMedia('(prefers-reduced-motion: reduce)');
    const node=el('div','lc'),scroll=el('div','lc-scroll'),line=el('div','lc-line'),ul=el('ul','lc-list');node.dataset.lc='1';node.dataset.lcCount=list.length;
    scroll.tabIndex=0;scroll.setAttribute('role','group');scroll.setAttribute('aria-label',`${tr(label)}: ${list.length} ${tr(list.length===1?'recuerdo':'recuerdos')}`);
    line.append(ul);scroll.append(line);node.append(scroll);
    const cards=list.map((it,i)=>{
      const li=el('li','lc-item'),b=el('button','lc-photo'),title=txt(it.title),meta=txt(it.meta);b.type='button';b.dataset.lcItem=it.id??i;
      if(it.src){
        const pic=el('span','lc-pic');let m;
        if(it.kind==='video'){m=el('video');m.muted=true;m.loop=true;if(it.poster)m.poster=it.poster;videos.observe(m);m.playsInline=true;m.preload='metadata';m.src=it.src;m.addEventListener('loadedmetadata',()=>fit(m.videoWidth,m.videoHeight))}
        else{m=img('',it.src);m.alt=txt(it.alt)||'';m.addEventListener('load',()=>fit(m.naturalWidth,m.naturalHeight));m.addEventListener('error',()=>{pic.remove();b.classList.add('is-note');if(!b.querySelector('.lc-text')&&txt(it.text)){const t=el('span','lc-text',txt(it.text)),h=b.querySelector('.lc-title');h?h.after(t):b.prepend(t)}measure()})}
        /* la foto manda en su forma, dentro de lo que cabe en un papel */
        const fit=(w,h)=>{if(w&&h){pic.style.aspectRatio=String(clamp(w/h,.8,1.3));measure()}};
        pic.append(m);if(it.kind==='video')pic.append(el('span','lc-tag',tr('Vídeo')));b.append(pic);
      }else b.classList.add('is-note');
      if(title)b.append(el('span','lc-title',title));if(!it.src&&txt(it.text))b.append(el('span','lc-text',txt(it.text)));if(meta)b.append(el('span','lc-meta',meta));
      if(open)b.setAttribute('aria-haspopup','dialog');
      li.append(b);ul.append(li);
      const c={li,b,it,i,x:0,span:0,k:0,h:200,base:(seed(i+1)-.5)*.075,th:0,v:0,phase:seed(i+3)*TAU,m:1};
      c.pegs=[];
      const count=Number(it.pegs)===2?2:1;
      function restore(){
        for(const pin of c.pegs)pin.hidden=false;
        c.side=0;c.fallen=false;delete li.dataset.fallen;li.classList.remove('lc-loose');
        b.removeAttribute('aria-label');if(open)b.setAttribute('aria-haspopup','dialog');
        balance();paint(true);b.focus({preventScroll:true});
      }
      for(let j=0;j<count;j++){
        const pin=el('button','lc-release');
        pin.type='button';pin.style.left=(count===1?0:j?1:-1)*.27+'em';
        pin.setAttribute('aria-label',tr('Soltar pinza')+' '+(j+1)+' · '+(title||i+1));
        pin.append(img('lc-peg',A+'pinza.webp'));li.append(pin);c.pegs.push(pin);
        pin.onclick=()=>{
          pin.hidden=true;
          const other=c.pegs.find(p=>!p.hidden);
          c.fallen=!other;c.side=other?(j?-1:1):0;
          li.classList.add('lc-loose');
          if(c.fallen){li.dataset.fallen='1';b.removeAttribute('aria-haspopup');b.setAttribute('aria-label',tr('Volver a colgar')+' · '+(title||i+1))}
          balance();paint(true);(other||b).focus({preventScroll:true});
        };
      }
      if(count===2)li.dataset.pegs='2';
      b.addEventListener('click',()=>{if(drag.moved)return;if(c.fallen){restore();return}c.v+=.5;nudge(c,1.4);wake();open?.(it,b)});
      /* rozarla con el ratón la empuja en el sentido en que pasas */
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!still.matches){c.v+=clamp((e.movementX||0)*.05,-1.2,1.2);wake()}});
      return c;
    });
    const prev=el('button','lc-go lc-prev'),next=el('button','lc-go lc-next');
    for(const [b,d,t] of [[prev,-1,'Recuerdos anteriores'],[next,1,'Más recuerdos']]){b.type='button';b.setAttribute('aria-label',tr(t));b.append(el('span','',d<0?'‹':'›'));b.addEventListener('click',()=>scroll.scrollBy({left:d*scroll.clientWidth*.72,behavior:still.matches?'auto':'smooth'}));node.append(b)}

    /* ───────── medidas ───────── */
    const L={W:0,card:0,gap:0,y:0,rope:0,tile:0,dpr:1};let S=[],tile=null,texture=null,frame=0,alive=true,seen=false,last=0,sx=0,sv=0,calm=0,measuring=0;
    const N=41;
    const drag={moved:false};
    function measure(){if(!measuring&&alive)measuring=root.requestAnimationFrame(()=>{measuring=0;if(alive)layout()})}
    function layout(){
      const W=node.clientWidth;if(!W||!list.length)return;
      L.W=W;L.dpr=Math.min(2,root.devicePixelRatio||1);L.card=W<640?clamp(W*.5,150,220):clamp(W*.19,190,250);L.gap=L.card*(W<640?1.2:1.26);L.rope=L.card*.062;L.y=L.card*.42;
      node.style.setProperty('--lc-card',L.card+'px');
      S.forEach(s=>s.c.remove());
      const width=Math.max(W,(cards.length+.32)*L.gap);
      line.style.width=width+'px';
      const canvas=el('canvas','lc-rope');
      canvas.setAttribute('aria-hidden','true');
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
    function retile(){
      if(!texture)return;const h=Math.max(8,Math.round(L.rope/.75*L.dpr)),w=h*2;tile=tile||el('canvas');let src=texture,sw=texture.naturalWidth,sh=texture.naturalHeight;
      while(sh>h*2){const t=el('canvas');t.width=sw=Math.round(sw/2);t.height=sh=Math.round(sh/2);t.getContext('2d').drawImage(src,0,0,sw,sh);src=t}
      tile.width=w;tile.height=h;const x=tile.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);
    }
    function draw(s){
      s.d.set(s.u);s.drawn++;const x=s.c.getContext('2d'),d=L.dpr,P=[];x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,s.w,s.H);
      /* curva suave que pasa por los nudos */
      const M=Math.max(24,Math.ceil(s.w/5));for(let i=0;i<=M;i++){const k=i/M*(N-1),a=clamp(Math.floor(k),0,N-2),f=k-a,g=q=>{q=clamp(q,0,N-1);return s.rest[q]+s.u[q]},p0=g(a-1),p1=g(a),p2=g(a+1),p3=g(a+2);
        P.push([i/M*s.w,L.y+.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f)])}
      /* sombra en la pared: luz de tarde desde arriba a la izquierda */
      x.lineCap='butt';x.lineJoin='round';for(const [w,a] of [[2.1,.05],[1.5,.07],[.95,.1]]){x.beginPath();P.forEach(([px,py],i)=>x[i?'lineTo':'moveTo'](px+L.rope*.5,py+L.rope*1.15));x.lineWidth=L.rope*w;x.strokeStyle=`rgba(58,36,14,${a})`;x.stroke()}
      if(!tile){x.beginPath();P.forEach(([px,py],i)=>x[i?'lineTo':'moveTo'](px,py));x.lineWidth=L.rope;x.strokeStyle='#a57c4b';x.stroke();return}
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
    function paint(all){
      const s=S[0];if(!s)return;
      if(all||s.dirty){draw(s);s.dirty=false}
      for(const c of cards){
        const pivot=(c.side||0)*L.card*.27;
        const y=c.fallen?line.offsetHeight-c.h-L.card*.08:yAt(c);
        const angle=c.fallen?-.08:c.side?c.side*.45:c.base+slope(c)*.55+c.th;
        c.li.style.transformOrigin=pivot+'px 0';
        c.li.style.transform='translate3d('+c.x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) rotate('+angle.toFixed(4)+'rad)';
      }
    }

    /* ───────── movimiento ───────── */
    function nudge(c,px){const s=S[c.span];if(!s||still.matches)return;const a=Math.round(c.k);for(let q=-3;q<=3;q++)if(a+q>0&&a+q<N-1)s.v[a+q]+=px*60*Math.exp(-q*q/4)*.16}
    function step(now){
      frame=0;if(!alive||!seen||still.matches)return;
      const dt=clamp((now-last)/1000,.001,1/30);last=now;
      const x=scroll.scrollLeft,v=(x-sx)/dt;sx=x;const acc=clamp((v-sv)/dt,-9000,9000);sv+=(v-sv)*.5;
      let energy=Math.abs(sv)*.01;
      for(const s of S){
        let e=0,off=0;const h=dt/4;
        for(let r=0;r<4;r++){for(let i=1;i<N-1;i++)s.v[i]+=(5200*(s.u[i-1]+s.u[i+1]-2*s.u[i])-60*s.u[i]-3.4*s.v[i])*h;for(let i=1;i<N-1;i++){s.u[i]=clamp(s.u[i]+s.v[i]*h,-L.card*.16,L.card*.16);e+=Math.abs(s.v[i])}}
        /* se redibuja solo si algún punto se ha movido lo bastante para verse */
        for(let i=1;i<N-1;i++)off=Math.max(off,Math.abs(s.u[i]-s.d[i]));if(off>.3)s.dirty=true;energy+=e*.02;
      }
      for(const c of cards){
        if(c.x<x-L.card*2||c.x>x+L.W+L.card*2){c.th=c.v=0;continue}
        /* péndulo: gravedad, aire, el tirón al desplazar y una brisa mínima */
        const air=Math.sin(now*.00063+c.phase)*.05+Math.sin(now*.00141+c.phase*2.3)*.03;
        c.v+=(-26/c.m*Math.sin(c.th)-1.7*c.v+acc*.0011/c.m+air)*dt;c.th=clamp(c.th+c.v*dt,-.42,.42);energy+=Math.abs(c.v);
        if(Math.abs(acc)>500)nudge(c,clamp(Math.abs(acc)*.00004,0,.12));
      }
      calm=energy<.02?calm+1:0;paint(false);wake();
    }
    function wake(){if(!frame&&alive&&seen&&!still.matches&&!doc.hidden){if(!last||performance.now()-last>120){last=performance.now();sx=scroll.scrollLeft;sv=0}frame=root.requestAnimationFrame(step)}}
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
    let hold=null;const down=e=>{if(e.pointerType!=='mouse'||e.button||e.target.closest(".lc-release"))return;hold={card:cards.find(c=>c.b.contains(e.target)),x:e.clientX,s:scroll.scrollLeft};drag.moved=false},move=e=>{if(!hold)return;const d=e.clientX-hold.x;if(!drag.moved&&Math.abs(d)<6)return;if(hold.card&&!still.matches)hold.card.th=clamp(-d/L.card,-.36,.36);drag.moved=true;node.classList.add('is-drag');scroll.scrollLeft=hold.s-d},up=()=>{if(!hold)return;hold=null;node.classList.remove('is-drag');root.setTimeout(()=>{drag.moved=false},0)};
    scroll.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
    const io=new root.IntersectionObserver(es=>{const on=es[es.length-1].isIntersecting;if(on&&!seen){seen=true;if(!node.dataset.lcSeen){node.dataset.lcSeen='1';/* al llegar, la cuerda acaba de recibir las fotos */if(!still.matches)cards.forEach(c=>{c.v+=(seed(c.i+5)-.5)*1.5;if(S.length)nudge(c,1.1)})}wake()}else if(!on){seen=false;if(frame){root.cancelAnimationFrame(frame);frame=0}}},{threshold:.08});
    io.observe(node);
    const ro=new root.ResizeObserver(()=>{if(Math.abs(node.clientWidth-L.W)>1)measure()});ro.observe(node);
    const syncVideos=()=>node.querySelectorAll('video').forEach(v=>{v.pause();videos.unobserve(v);videos.observe(v)});const vis=()=>{syncVideos();if(!doc.hidden)wake()},motion=()=>{syncVideos();for(const c of cards)c.th=c.v=0;for(const s of S){s.u.fill(0);s.v.fill(0)}paint(true);wake()};doc.addEventListener('visibilitychange',vis);still.addEventListener?.('change',motion);
    const t=new Image();t.onload=()=>{if(!alive)return;texture=t;retile();if(S.length)paint(true)};t.src=A+'cuerda.webp';
    doc.fonts?.ready?.then(()=>measure());measure();
    return {node,destroy(){alive=false;root.cancelAnimationFrame(frame);root.cancelAnimationFrame(measuring);node.querySelectorAll("video").forEach(v=>v.pause());videos.disconnect();io.disconnect();ro.disconnect();root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',up);doc.removeEventListener('visibilitychange',vis);still.removeEventListener?.('change',motion);for(const s of S)s.c.width=s.c.height=0;node.remove()},
      state:()=>({count:cards.length,spans:S.map(s=>s.cards.length),running:!!frame,drawn:S.reduce((a,s)=>a+s.drawn,0),seen,textured:!!tile,angles:cards.map(c=>+c.th.toFixed(4)),sag:S.map(s=>Math.max(...s.rest)),width:line.offsetWidth})};
  }
  root.RestaurantCuerda={render,rest,spans};
})(window);
