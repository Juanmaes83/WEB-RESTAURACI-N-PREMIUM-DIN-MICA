/* Momentos · lote 1 (27/12/2026), segunda mitad: Pizarra Viva y La Cuenta al Revés. Necesita momentos-datos.js y
   momentos.js. Se apuntan a window.Momentos.pizarra y window.Momentos.cuenta. DORMIDO: ver docs/MOMENTOS.md. */
(function(root){
  'use strict';
  const doc=root.document,M=root.Momentos,{clamp,mix,smooth,rand,hash,el,img,cv,calm,face,cover,fit,button,ctas,clock,D}=M._kit;

  /* ══════════════════════════ 3 · PIZARRA VIVA ══════════════════════════
     El menú del día a tiza. Cada renglón es un dibujo que se descubre detrás de la tiza, con su mano.
     Si el dueño cambia algo, solo se borra y se reescribe ese renglón. El menú está siempre en HTML para
     lectores de pantalla; tocar la pizarra mientras se escribe la completa al momento. */
  const CHALK={title:'#f6e6a8',head:'#a9cfe6',dish:'#f3f0e8',price:'#ffd873',note:'#d9d5cb'},SIZE={title:1.75,head:1.02,dish:1.12,price:2.3,note:.86};
  function pizarra(section,o={}){
    const ac=new AbortController(),still=calm();
    const stage=el('div','mo-stage'),c=el('canvas'),ctx=c.getContext('2d'),sr=el('div','mo-sr'),bar=el('div','mo-copy mo-copy-board');c.setAttribute('aria-hidden','true');sr.setAttribute('aria-live','polite');
    const stamp=el('p','mo-src mo-stamp',o.stamp||'');stamp.hidden=!o.stamp;
    bar.append(ctas(o.cta,o.action),stamp);stage.append(c,sr,bar);section.classList.add('mo-pizarra');section.replaceChildren(stage);
    let menu=D.normMenu(o.menu),im={},W=0,H=0,R=1,rows=new Map(),queue=[],op=null,pen=null,dust=[],ghosts=[],board=null,grain=null,speed=1,on=false,started=false,seen=false,stat={written:0,erased:0,struck:0};
    const font=(k,px)=>`400 ${px}px "Caveat Brush","Segoe Print",cursive`;
    /* o.words traduce lo que no escribe el dueño y o.full ocupa todo el ancho (la pantalla del local, 28/12); sin ellas, como siempre */
    const w=o.words||(x=>x),lines=()=>D.menuLines(menu).map(l=>l.kind==='head'?{...l,text:w(l.text)}:l);
    function html(){
      sr.replaceChildren();const ls=lines();let ul=null;
      for(const l of ls){if(l.kind==='title'){sr.append(el('h2','',l.text));ul=null}else if(l.kind==='head'){sr.append(el('h3','',l.text));ul=el('ul');sr.append(ul)}
        else if(l.kind==='dish'){const li=el('li','',l.text+(l.off?` (${w('agotado')})`:''));ul?.append(li)}else sr.append(el('p','',l.kind==='price'?`${w('Precio del menú')}: ${l.text}`:l.text))}
    }
    /* lo que tapan la barra de la web y los botones: ahí no se escribe */
    let inset=[0,0];
    const free=()=>{const s=stage.getBoundingClientRect(),b=bar.getBoundingClientRect(),t=parseFloat(root.getComputedStyle(section).getPropertyValue('--mo-top'))||0;return [t?t+14:0,b.height?Math.round(s.bottom-b.top+8):0]};
    /* sitio de cada renglón: la unidad sale del alto libre y, si un nombre es largo, solo encoge ese */
    function arrange(){
      const ls=lines(),wide=W>860,x0=wide?Math.max(56,W*.1):26,maxW=o.full?W-x0*2:wide?Math.min(W*.52,720):W-52,top=o.full?H*.055:Math.max(wide?H*.1:Math.max(64,H*.09),inset[0]),bot=(o.full?H*.06:Math.max(wide?H*.1:Math.max(92,H*.13),inset[1]))+(ls[ls.length-1]?.kind==='price'?H*.03:0);   /* el óvalo del precio baja más que su letra */
      const gap={title:0,head:.42,dish:0,price:.42,note:.42},units=ls.reduce((s,l)=>s+SIZE[l.kind]*1.06+gap[l.kind],0),u=Math.min((H-top-bot)/units,o.full?H/14:wide?50:38);
      const m=cv(4,4).getContext('2d');let y=top;const out=[];
      for(const l of ls){let px=u*SIZE[l.kind];y+=gap[l.kind]*u;const step=px*1.06;m.font=font(l.kind,px);const w=m.measureText(l.text).width;if(w>maxW*.96)px*=maxW*.96/w;
        const ind=l.kind==='dish'?u*.55:l.kind==='price'?u*.5:0;out.push({...l,px,x:x0+ind+(l.kind==='title'?0:(hash(l.key)%7-3)*.8),y:y+step/2,tilt:((hash(l.key)>>>4)%9-4)*.0016,step});y+=step}
      return out;
    }
    /* renglón horneado: letra, trazo doble, grano de la pizarra y los huecos que deja la tiza */
    function bake(l){
      const p=l.px*.5,m=cv(4,4).getContext('2d');m.font=font(l.kind,l.px);const tw=m.measureText(l.text).width,w=tw+p*2,h=l.px*1.7,k=cv(w*R,h*R),x=k.getContext('2d');x.scale(R,R);
      x.font=font(l.kind,l.px);x.textBaseline='middle';x.fillStyle=x.strokeStyle=CHALK[l.kind];x.lineCap='round';
      x.globalAlpha=.95;x.fillText(l.text,p,h*.5);x.globalAlpha=.3;x.fillText(l.text,p+.9,h*.5+.7);
      const q=rand(hash(l.key+l.text)),wob=(x0,y0,x1,lw)=>{x.lineWidth=lw;x.beginPath();x.moveTo(x0,y0);for(let i=1;i<=9;i++)x.lineTo(mix(x0,x1,i/9),y0+(q()-.5)*lw*1.1+Math.sin(i*.8)*lw*.5);x.stroke()};
      if(l.kind==='title'){x.globalAlpha=.8;wob(p,h*.89,p+tw,l.px*.055);x.globalAlpha=.45;wob(p+tw*.12,h*.95,p+tw*.8,l.px*.04)}
      if(l.kind==='price'){x.globalAlpha=.85;x.lineWidth=l.px*.05;x.beginPath();for(let i=0;i<=44;i++){const a=-2.4+i/44*6.9,rx=tw/2+p*(.72+i*.004),ry=h*(.4+i*.0011);const X=p+tw/2+Math.cos(a)*rx,Y=h*.5+Math.sin(a)*ry;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}
      x.globalAlpha=1;x.globalCompositeOperation='destination-out';x.setTransform(1,0,0,1,0,0);const ox=Math.floor(q()*200),oy=Math.floor(q()*200);x.translate(-ox,-oy);x.fillStyle=x.createPattern(grain,'repeat');x.fillRect(ox,oy,k.width,k.height);
      /* por dónde pasa la tinta en cada columna: ahí va la punta de la tiza */
      const d=k.getContext('2d').getImageData(0,0,k.width,k.height).data,cols=[],st=Math.max(2,Math.round(3*R));
      for(let i=0;i<k.width;i+=st){let a=-1,b=-1;for(let j=0;j<k.height;j+=2)if(d[(j*k.width+i)*4+3]>90){if(a<0)a=j;b=j}cols.push(a<0?null:[a/R,b/R])}
      return {...l,k,w,h,p,tw,cols,st:st/R,show:0,strike:l.off?1:0};
    }
    function setup(){
      board=cv(W*R,H*R);const x=board.getContext('2d');x.scale(R,R);x.fillStyle='#24262a';x.fillRect(0,0,W,H);cover(x,im.slate,W,H);
      const g=x.createRadialGradient(W*.42,H*.4,0,W*.42,H*.4,Math.max(W,H)*.8);g.addColorStop(0,'rgba(255,240,214,.10)');g.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=g;x.fillRect(0,0,W,H);
      /* restos de tiza de otros días */
      const q=rand(12);for(let i=0;i<7;i++){const y=H*(.12+q()*.76),a=x.createLinearGradient(0,y-40,0,y+40);a.addColorStop(0,'rgba(255,255,255,0)');a.addColorStop(.5,`rgba(255,255,255,${.006+q()*.012})`);a.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=a;x.save();x.translate(W*q()*.5,0);x.rotate((q()-.5)*.03);x.fillRect(0,y-40,W*(.3+q()*.5),80);x.restore()}
      const s=256;grain=cv(s,s);const y=grain.getContext('2d'),d=y.createImageData(s,s),z=rand(3);
      for(let j=0;j<s;j++)for(let i=0;i<s;i++){const v=z(),streak=.5+.5*Math.sin((i*.9+j*2.1)*.21+z()*1.4);d.data[(j*s+i)*4+3]=v<.16?200:v<.42?70*streak+30:v>.96?235:0}y.putImageData(d,0,0);
    }
    function size(){
      const f=fit(c,ctx,1.75);if(!f.w||!f.h)return false;const ins=free();if(f.w===W&&f.h===H&&f.r===R&&board&&String(ins)===String(inset))return true;W=f.w;H=f.h;R=f.r;inset=ins;setup();
      /* al cambiar de tamaño se rehace todo; lo ya escrito sigue escrito */
      const done=started&&!queue.length&&!op,old=rows;rows=new Map();ghosts=[];for(const l of arrange()){const b=bake(l);b.show=still||done||old.get(l.key)?.show===1?1:0;rows.set(l.key,b)}
      if(started&&!done&&!still){queue=[];op=null;for(const b of rows.values())if(!b.show)queue.push({op:'write',key:b.key})}
      return true;
    }
    const len=b=>clamp(b.tw/720,.26,.95);
    function next(){
      const q=queue.shift();if(!q){op=null;return}
      const b=rows.get(q.key);
      if(q.op==='erase'||q.op==='rewrite'){const old=q.row;op={type:'erase',row:old,dur:clamp(old.tw/760,.42,.9),t:0,then:q.op==='rewrite'?q.key:null}}
      else if(q.op==='strike')op={type:'strike',row:b,dur:.42,t:0};
      else op={type:'write',row:b,dur:len(b),t:0};
      op.move=.13;
    }
    function smudge(b){ /* el trapo no lo quita todo */
      const g=cv(b.w*R,b.h*R),x=g.getContext('2d');for(let i=-6;i<=6;i++){x.globalAlpha=.035;x.drawImage(b.k,i*5*R,Math.abs(i)*.4*R)}
      x.globalAlpha=1;const l=x.createLinearGradient(0,0,0,g.height);l.addColorStop(0,'rgba(236,234,226,0)');l.addColorStop(.5,'rgba(236,234,226,.055)');l.addColorStop(1,'rgba(236,234,226,0)');x.fillStyle=l;x.fillRect(0,0,g.width,g.height);
      ghosts.push({k:g,x:b.x-b.p,y:b.y-b.h/2,w:b.w,h:b.h,a:1});if(ghosts.length>10)ghosts.shift();
    }
    const glide=(x,y,k)=>{if(!pen)pen={x:W*1.05,y:H*1.05,kind:'tiza'};pen.x=mix(pen.x,x,k);pen.y=mix(pen.y,y,k)};
    function act(dt){
      if(!op){if(queue.length)next();else if(pen){glide(W*1.25,H*1.3,1-Math.exp(-dt*5));if(pen.x>W*1.12||pen.y>H*1.18)pen=null}return}
      const b=op.row,x0=b.x-b.p;let d=dt*speed;
      if(op.move>0){op.move-=d;const y=op.type==='strike'?b.y:b.y;if(pen)pen.kind=op.type==='erase'?'trapo':'tiza';glide(b.x,y,1-Math.exp(-d*26));if(pen)pen.kind=op.type==='erase'?'trapo':'tiza';return}
      op.t=Math.min(1,op.t+d/op.dur);const k=op.t;
      if(op.type==='write'){
        const px=k*b.w,cl=b.cols[Math.min(b.cols.length-1,Math.floor(px/b.st))],my=cl?mix(cl[0],cl[1],.5+.5*Math.sin(px*.34)):b.h*.55;b.show=k;
        pen={x:x0+px,y:b.y-b.h/2+my,kind:'tiza'};if(cl&&Math.random()<.7)dust.push({x:pen.x,y:pen.y,vx:(Math.random()-.5)*16,vy:6+Math.random()*20,l:1,r:.4+Math.random()*.9});
      }else if(op.type==='strike'){b.strike=k;pen={x:x0+b.p*.6+k*(b.tw+b.p*.8),y:b.y+Math.sin(k*9)*1.6,kind:'tiza'}}
      else{b.wipe=k;pen={x:x0+k*b.w,y:b.y+Math.sin(k*15)*b.h*.2,kind:'trapo'};if(Math.random()<.5)dust.push({x:pen.x-10,y:b.y+(Math.random()-.5)*b.h*.6,vx:-8,vy:14+Math.random()*26,l:1,r:.4+Math.random()*.8})}
      if(k>=1){const o2=op;op=null;if(o2.type==='write')stat.written++;if(o2.type==='strike')stat.struck++;
        if(o2.type==='erase'){stat.erased++;smudge(b);b.gone=true;if(o2.then)queue.unshift({op:'write',key:o2.then})}next()}
    }
    let leaving=[];
    function drawRow(b){
      if(b.gone)return;const x=b.x-b.p,y=-b.h/2;ctx.save();ctx.translate(x,b.y);ctx.rotate(b.tilt);
      if(b.wipe>0){const s=b.wipe*b.w;if(s<b.w)ctx.drawImage(b.k,s*R,0,b.k.width-s*R,b.k.height,s,y,b.w-s,b.h)}
      else if(b.show>=1)ctx.drawImage(b.k,0,y,b.w,b.h);
      else if(b.show>0){const s=b.show*b.w;ctx.drawImage(b.k,0,0,Math.max(1,s*R),b.k.height,0,y,s,b.h)}
      if(b.strike>0&&b.show>=1){ctx.strokeStyle='#f3f0e8';ctx.globalAlpha=.86;ctx.lineWidth=b.px*.09;ctx.lineCap='round';ctx.beginPath();const e=b.strike*(b.tw+b.p*.8);for(let i=0;i<=24;i++){const X=b.p*.6+e*i/24,Y=Math.sin(i*.55+b.px)*b.px*.045;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke()}
      ctx.restore();
    }
    function paint(dt){
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(board,0,0);ctx.setTransform(R,0,0,R,0,0);
      ghosts=ghosts.filter(g=>g.a>.02);for(const g of ghosts){g.a-=dt*.03;ctx.globalAlpha=clamp(g.a);ctx.drawImage(g.k,g.x,g.y,g.w,g.h)}ctx.globalAlpha=1;
      leaving=leaving.filter(b=>!b.gone);leaving.forEach(drawRow);for(const b of rows.values())drawRow(b);
      dust=dust.filter(d=>(d.l-=dt*1.5)>0);for(const d of dust){d.x+=d.vx*dt;d.vy+=60*dt;d.y+=d.vy*dt;ctx.globalAlpha=d.l*.6;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,7);ctx.fill()}ctx.globalAlpha=1;
      if(pen){const i=pen.kind==='trapo'?im.cloth:im.hand;if(i){const s=Math.min(H*.86,W>860?760:500)/i.height,ax=pen.kind==='trapo'?.3:.012,ay=pen.kind==='trapo'?.25:.008;ctx.save();ctx.translate(pen.x-i.width*s*ax,pen.y-i.height*s*ay);
        ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=26*R;ctx.shadowOffsetX=16*R;ctx.shadowOffsetY=20*R;ctx.drawImage(i,0,0,i.width*s,i.height*s);ctx.restore()}}
    }
    function finish(){ /* todo escrito ya: lo pide quien toca la pizarra */
      if(op){if(op.type==='erase'){op.row.gone=true}else if(op.type==='strike')op.row.strike=1}op=null;leaving.forEach(b=>{b.gone=true});queue=[];for(const b of rows.values()){b.show=1;b.wipe=0;if(b.off)b.strike=1}pen=null;
    }
    function frame(t,dt){
      if(!on)return false;if(!size())return;if(!started&&clk.visible()&&seen){started=true;if(!still){speed=1.75;queue=[...rows.keys()].map(key=>({op:'write',key}))}}
      if(!still)act(dt);paint(dt);
      const idle=!op&&!queue.length&&!pen&&!dust.length;section.dataset.busy=op||queue.length?'1':'0';section.dataset.written=String([...rows.values()].filter(b=>b.show>=1).length);
      if(still||(idle&&started&&!ghosts.some(g=>g.a>.75)))return false;
    }
    const clk=clock(section,frame);
    const eye=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){seen=true;clk.kick()}},{threshold:.35});eye.observe(section);
    c.addEventListener('click',()=>{if(op||queue.length){finish();clk.kick()}},{signal:ac.signal});
    root.addEventListener('resize',()=>clk.kick(),{signal:ac.signal});
    /* menú nuevo: solo se tocan los renglones que cambian; los demás se recolocan si hace falta */
    function set(nextMenu){
      const to=D.normMenu(nextMenu),diff=D.diffMenu(menu,to);if(!diff.length)return diff;
      if(op||queue.length)finish();const old=rows;menu=to;html();
      if(!on||!size()||!started){W=0;clk.kick();return diff}
      rows=new Map();const by=new Map(diff.map(d=>[d.key,d]));speed=1;
      for(const l of arrange()){const prev=old.get(l.key),d=by.get(l.key),b=bake(l);
        if(!d||d.op==='strike'){b.show=1;b.strike=d?0:l.off?1:0}else{b.show=0;b.strike=0}rows.set(l.key,b);
        if(d?.op==='rewrite'&&prev)leaving.push(prev)}
      for(const d of diff){if(d.op==='erase'&&old.get(d.key))leaving.push(old.get(d.key));if(!still)queue.push({op:d.op,key:d.key,row:old.get(d.key)});if(d.op!=='erase'&&d.op!=='strike'&&d.off&&!still)queue.push({op:'strike',key:d.key})}
      if(still)finish();clk.kick();if(still)frame(0,0);return diff;
    }
    html();
    const ready=Promise.all([img(o.media.slate),img(o.media.hand),img(o.media.cloth),face('400 40px "Caveat Brush"','Menú del día ñáéíóú €',()=>{W=0;clk.kick();if(still)frame(0,0)})]).then(([slate,hand,cloth])=>{im={slate,hand,cloth};on=true;size();section.dataset.ready='1';clk.kick();if(still)frame(0,0)});
    return {ready,set,stamp(t){stamp.textContent=t||'';stamp.hidden=!t},menu:()=>menu,finish(){if(!on||!size())return;started=true;finish();paint(0);section.dataset.busy='0';section.dataset.written=String(rows.size);clk.kick()},state:()=>({...stat,busy:!!op||!!queue.length,rows:[...rows.values()].map(b=>({key:b.key,text:b.text,show:b.show,strike:b.strike,x:b.x,y:b.y,w:b.w,h:b.h})),W,H}),
      destroy(){ac.abort();eye.disconnect();clk.stop();section.replaceChildren()}};
  }

  /* ══════════════════════════ 4 · LA CUENTA AL REVÉS ══════════════════════════
     Cuántos sois y cuánto queréis gastar. La mesa, vista desde arriba, se llena hasta cuadrar con los precios de
     la carta. Se puede quitar un plato o dejarlo fijo y el resto se recoloca. */
  const SIZEOF={principal:1,compartir:.86,postre:.68,bebida:.4};
  /* ¿la foto es un recorte (esquinas transparentes)? Entonces se posa entera en el plato, sin cortarla en redondo */
  const probe=cv(8,8).getContext('2d',{willReadFrequently:true});
  function cutout(i){try{probe.clearRect(0,0,8,8);probe.drawImage(i,0,0,8,8);const a=probe.getImageData(0,0,8,8).data;return [3,31,227,255].filter(k=>a[k]<40).length>=3}catch{return false}}
  function cuenta(section,o={}){
    const ac=new AbortController(),still=calm(),P=o.party||{},B=o.perHead||{};
    let n=P.start||2,ph=B.start||35,drinks=true,banned=new Set(),pinned=new Set(),res=null,live=new Map(),shown=0,raf=0,timer=0;
    const byId=new Map((o.dishes||[]).map(d=>[d.id,d])),min=B.min||10,max=B.max||90;
    const root_=el('div','mo-cuenta-in'),table=el('div','mo-table'),plates=el('div','mo-plates'),panel=el('div','mo-panel'),ticket=el('div','mo-ticket');
    table.setAttribute('aria-hidden','true');if(o.media?.table)table.style.backgroundImage=`url("${o.media.table}")`;table.append(plates);
    const say=el('p','mo-say'),total=el('p','mo-total'),sum=el('output','mo-sum'),pn=el('output','mo-n',String(n)),range=el('input','mo-range'),mny=el('output','mo-money'),each=el('span','mo-each');
    say.setAttribute('role','status');
    Object.assign(range,{type:'range',min:String(min),max:String(max),step:'1',value:String(ph)});range.setAttribute('aria-label','Presupuesto por persona, en euros');
    const less=button('−','mo-step',()=>people(n-1)),more=button('+','mo-step',()=>people(n+1));less.setAttribute('aria-label','Uno menos');more.setAttribute('aria-label','Uno más');
    const who=el('div','mo-row');who.append(el('span','mo-lab','Somos'),less,pn,more);
    const what=el('div','mo-gasto');const wl=el('div','mo-row');wl.append(el('span','mo-lab','Queremos gastar'),mny);what.append(wl,range,each);
    const dr=el('label','mo-check'),dc=el('input');dc.type='checkbox';dc.checked=true;dr.append(dc,doc.createTextNode('Con bebida'));dc.addEventListener('change',()=>{drinks=dc.checked;update()});
    range.addEventListener('input',()=>{ph=+range.value;update()});
    panel.append(el('h2','mo-h mo-h-s',o.title||'La cuenta, al revés'),who,what,dr,say);
    const list=el('ul','mo-list'),back=el('div','mo-back'),note=el('p','mo-note'),al=el('details','mo-al');
    total.append(el('span','','Total'),sum);ticket.append(el('h3','mo-tk',o.brand||'Vuestra mesa'),list,total,back,ctas(o.cta?.map(([l,k])=>[l,k]),k=>o.action?.(k,api.state())),note,al);
    root_.append(table,panel,ticket);section.classList.add('mo-cuenta');section.replaceChildren(root_);
    function people(v){n=clamp(Math.round(v),P.min||1,P.max||12);update()}
    const bg=c=>{const f=(ph-min)/(max-min)*100;c.style.setProperty('--f',f+'%')};
    /* círculos que se empujan hasta que caben; los que ya estaban salen de su sitio, así la mesa no baila */
    function place(keys){
      const w=plates.clientWidth,h=plates.clientHeight;if(!w||!h)return new Map();
      const it=keys.map(k=>({k,q:SIZEOF[k.role]*(k.d.scale||1)})),area=it.reduce((s,i)=>s+i.q*i.q*Math.PI,0)||1,u=Math.min(Math.sqrt(w*h*.6/area),Math.min(w,h)*.27);
      const q=[...it].sort((a,b)=>b.q-a.q);q.forEach((i,j)=>{i.r=i.q*u;const old=live.get(i.k.key),r=rand(hash(i.k.key));if(old&&old.x!=null){i.x=old.x*w;i.y=old.y*h}else{const a=j*2.39996+r()*.6,z=Math.sqrt((j+.5)/q.length)*.44;i.x=w*(.5+Math.cos(a)*z);i.y=h*(.5+Math.sin(a)*z)}});
      for(let s=0;s<240;s++){const c=s/240;
        for(let a=0;a<q.length;a++){const A=q[a];A.x+=(w/2-A.x)*.004*(1-c);A.y+=(h/2-A.y)*.004*(1-c);
          for(let b=a+1;b<q.length;b++){const Z=q[b],dx=Z.x-A.x||.01,dy=Z.y-A.y||.01,d=Math.hypot(dx,dy),need=(A.r+Z.r)*1.035;if(d<need){const f=(need-d)/d*.5,t=A.r/(A.r+Z.r);A.x-=dx*f*2*(1-t);A.y-=dy*f*2*(1-t);Z.x+=dx*f*2*t;Z.y+=dy*f*2*t}}
          A.x=clamp(A.x,A.r*.94,w-A.r*.94);A.y=clamp(A.y,A.r*.94,h-A.r*.94)}}
      return new Map(q.map(i=>[i.k.key,{x:i.x/w,y:i.y/h,r:i.r}]));
    }
    function plate(d,role){
      const b=el('div','mo-plate');b.dataset.role=role;b.dataset.dish=d.id;const s=el('span','mo-sh'),f=el('div','mo-face');
      if(d.top){const i=el('img');i.src=d.top;i.alt='';i.decoding='async';i.draggable=false;f.append(i)}
      /* un plato con foto normal va redondo sobre un plato blanco; sin foto, su nombre */
      else if(d.image){f.classList.add('mo-face-ph');const i=el('img');i.addEventListener('load',()=>{if(cutout(i))f.classList.add('mo-face-cut')},{once:true});if(/^https?:/.test(d.image)&&new URL(d.image).origin!==root.location.origin)i.crossOrigin='anonymous';i.onerror=()=>{if(i.crossOrigin){i.removeAttribute('crossorigin');i.src=d.image}else{f.className='mo-face mo-face-tx';f.replaceChildren(el('span','',d.name))}};i.src=d.image;i.alt='';i.draggable=false;f.append(i)}
      else{f.classList.add('mo-face-tx');f.append(el('span','',d.name))}
      b.append(s,f);return b;
    }
    function lay(){
      const keys=[];for(const it of res.items)for(let i=0;i<it.qty;i++)keys.push({key:`${it.id}#${i}`,role:it.role,d:byId.get(it.id)});
      const want=new Set(keys.map(k=>k.key)),pos=place(keys);let late=0;
      for(const [key,p] of live){if(want.has(key)||p.out)continue;p.out=true;live.delete(key);
        if(still)p.n.remove();else{const a=p.n.lastChild.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.5) translateY(-30%)',opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'});p.n.firstChild.style.opacity='0';a.onfinish=()=>p.n.remove();setTimeout(()=>p.n.remove(),400)}}
      for(const k of keys){const q=pos.get(k.key);if(!q)continue;let p=live.get(k.key);const fresh=!p;
        if(fresh){p={n:plate(k.d,k.role)};plates.append(p.n);live.set(k.key,p)}
        p.x=q.x;p.y=q.y;p.n.style.width=p.n.style.height=(q.r*2).toFixed(1)+'px';p.n.style.setProperty('--turn',k.role==='compartir'||k.role==='principal'?((hash(k.key)%50)-25)+'deg':'0deg');
        p.n.style.transform=`translate(-50%,-50%) translate(${(q.x*plates.clientWidth).toFixed(1)}px,${(q.y*plates.clientHeight).toFixed(1)}px)`;p.n.dataset.pinned=pinned.has(k.d.id)?'1':'0';
        if(fresh&&!still){const dl=Math.min(late++*55,900),e={delay:dl,duration:520,fill:'backwards'};
          p.n.lastChild.animate([{transform:'scale(2.5)',opacity:0,easing:'cubic-bezier(.5,0,.9,.5)'},{transform:'scale(.965)',opacity:1,offset:.62,easing:'ease-out'},{transform:'scale(1.018)',offset:.8},{transform:'scale(1)',opacity:1}],e);
          p.n.firstChild.animate([{transform:'translate(34%,46%) scale(1.5)',opacity:0},{transform:'translate(4%,6%) scale(1)',opacity:1,offset:.62},{transform:'translate(4%,6%) scale(1)',opacity:1}],e)}
      }
      section.dataset.plates=String(keys.length);
    }
    function count(to){
      root.cancelAnimationFrame(raf);if(still||doc.hidden){shown=to;sum.textContent=D.money(to);return}
      const from=shown,t0=performance.now();const f=now=>{const k=clamp((now-t0)/520),e=1-Math.pow(1-k,3);shown=Math.round(mix(from,to,e));sum.textContent=D.money(k<1?Math.round(shown/10)*10:to);if(k<1)raf=root.requestAnimationFrame(f)};raf=root.requestAnimationFrame(f);
    }
    function bill(){
      const act=doc.activeElement,keep=list.contains(act)?act.dataset.k:'';
      list.replaceChildren(...res.items.map(it=>{const li=el('li'),a=el('span','mo-q',`${it.qty} ×`),b=el('span','mo-nm',it.name),c=el('span','mo-pr',D.money(it.unit*it.qty)),on=pinned.has(it.id);
        const f=button(on?'Fijo':'Fijar','mo-mini',()=>{on?pinned.delete(it.id):pinned.add(it.id);update()});f.setAttribute('aria-pressed',String(on));f.setAttribute('aria-label',`Fijar ${it.name}`);f.dataset.k='f'+it.id;
        const x=button('Quitar','mo-mini',()=>{banned.add(it.id);pinned.delete(it.id);update()});x.setAttribute('aria-label',`Quitar ${it.name}`);x.dataset.k='x'+it.id;li.append(a,b,c,f,x);return li}));
      if(keep)[...list.querySelectorAll('button')].find(b=>b.dataset.k===keep)?.focus();
      back.replaceChildren(...[...banned].map(id=>button(`Volver a poner ${byId.get(id)?.name||''}`,'mo-mini',()=>{banned.delete(id);update()})));
      note.textContent='Suma de los precios de la carta. '+(res.excluded.length?`Fuera del cálculo, porque no tienen un precio cerrado: ${res.excluded.map(e=>`${e.name} (${e.price})`).join(', ')}.`:'');
      const open=al.open;al.replaceChildren(el('summary','','Alérgenos de esta mesa'),...res.items.map(it=>el('p','',`${it.name}: ${byId.get(it.id)?.allergens||'pregunta en sala antes de pedir'}`)),el('p','mo-strong','Esta mesa no tiene en cuenta alergias. Avisad en sala antes de pedir.'));al.open=open;
    }
    function message(){
      if(res.empty)return 'La carta no tiene platos con precio cerrado.';
      if(res.short)return res.budget<res.minimum?`Con ${D.money(res.budget)} no llega para un plato por persona. Hace falta desde ${D.money(res.minimum)}.`:'Con este presupuesto no hay un principal para cada uno.';
      if(res.left===0)return `Cuadra al céntimo: ${D.money(res.perHead)} por persona.`;
      return res.left>res.budget*.12?`Mesa completa. Aún os quedan ${D.money(res.left)}.`:`Os sobran ${D.money(res.left)}. Sale a ${D.money(res.perHead)} por persona.`;
    }
    function update(){
      res=D.solve({dishes:o.dishes,people:n,budget:ph*n*100,drinks,banned:[...banned],pinned:[...pinned]});
      pn.textContent=String(n);less.disabled=n<=(P.min||1);more.disabled=n>=(P.max||12);mny.textContent=D.money(res.budget);each.textContent=`${ph} € por persona`;range.setAttribute('aria-valuetext',`${ph} euros por persona, ${D.money(res.budget)} en total`);bg(range);
      bill();count(res.total);section.dataset.total=String(res.total);section.dataset.short=res.short?'1':'0';
      /* el aviso para lectores de pantalla espera a que se suelte el mando */
      clearTimeout(timer);const t=message();if(still)say.textContent=t;else timer=setTimeout(()=>{say.textContent=t},140);
      if(seen)lay();
    }
    let seen=false;const eye=new IntersectionObserver(es=>{if(!seen&&es.some(e=>e.isIntersecting)){seen=true;lay()}},{threshold:.25});eye.observe(table);
    let W=0,Hh=0;const ro=new ResizeObserver(()=>{const w=plates.clientWidth,h=plates.clientHeight;if(w===W&&h===Hh)return;W=w;Hh=h;if(seen)lay()});ro.observe(plates);
    const api={state:()=>({...res,people:n,perHead:ph,each:res.perHead,drinks,banned:[...banned],pinned:[...pinned]}),set(v){if(v.people!=null)n=v.people;if(v.perHead!=null){ph=clamp(v.perHead,min,max);range.value=String(ph)}if(v.drinks!=null)dc.checked=drinks=v.drinks;update()},
      destroy(){ac.abort();eye.disconnect();ro.disconnect();clearTimeout(timer);root.cancelAnimationFrame(raf);section.replaceChildren()}};
    update();section.dataset.ready='1';api.ready=Promise.resolve();return api;
  }
  M.pizarra=pizarra;M.cuenta=cuenta;
})(window);
