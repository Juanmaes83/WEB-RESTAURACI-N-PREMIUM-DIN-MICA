/* Carta Viva · pieles premium (26/12/2026): Editorial Gourmet y Cine Noir. Desde el 29/12, también Atelier.
   Mismo motor que la pop (carta-pop.js lleva la carta, el foco, los gestos y el tiempo `p`); aquí solo cambia CÓMO se revela el plato.

   · Editorial Gourmet: el nombre crece sobre la piedra, la luz lo recorre y dentro de sus letras aparece el plato; las letras se
     abren, la foto pasa de desenfoque a foco y el nombre baja a pie de foto. Siguiente plato: fundido cruzado.
   · Cine Noir: todo se apaga menos un foco; el nombre proyecta sus rayos, primero se ve el contorno del plato a contraluz y después
     la luz lo encuentra, con humo. Siguiente plato: fundido a negro breve.
   · Atelier: una galería en penumbra. El nombre cruza la pared en grande; se enciende la luz del cuadro, el plato aparece dentro de
     su marco y el nombre baja a su cartela. Siguiente plato: se apaga la luz, se camina a lo largo de la pared y se enciende otra.
   Nada rebota ni parpadea. Sin trama, estrellas, bocadillos ni onomatopeyas. El desenfoque son copias ya difuminadas que se
   funden entre sí (sin filtros por fotograma y sin ctx.filter, que Safari no tiene). No es vídeo. Ver docs/CARTA-POP-ART-VIVA.md */
(function(root){
  'use strict';
  if(root.CartaVivaPremium)return;
  const doc=root.document;
  const DUR={gourmet:{open:2100,close:950,swapOut:1,swapIn:1500},noir:{open:2500,close:1000,swapOut:420,swapIn:1700},atelier:{open:2300,close:1000,swapOut:1,swapIn:2000}};
  /* al pasar de plato la escena ya está puesta: se entra después del nombre en grande */
  const HOLD=.44;
  const mk=(w,h)=>{const c=doc.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  const cx=c=>{const x=c.getContext('2d');x.imageSmoothingQuality='high';return x};

  /* desenfoque: se reduce a mitades y se vuelve a ampliar a medias */
  function soften(src,f){
    let c=src;const tw=Math.max(3,src.width/f),th=Math.max(3,src.height/f);
    while(c.width/2>tw){const n=mk(c.width/2,c.height/2);cx(n).drawImage(c,0,0,n.width,n.height);c=n}
    const s=mk(tw,th),sx=cx(s);sx.drawImage(c,0,0,s.width,s.height);
    const up=mk(src.width/Math.max(1.5,f/4),src.height/Math.max(1.5,f/4)),x=cx(up),k=up.width/s.width*.5;
    /* cuatro pasadas corridas medio píxel: quita los rombos de la ampliación */
    [[-k,-k],[k,-k],[-k,k],[k,k]].forEach(([a,b],i)=>{x.globalAlpha=1/(i+1);x.drawImage(s,a,b,up.width,up.height)});
    return up;
  }

  /* Revelado del plato, UNA vez: foto, dos desenfoques, sombra, contorno a contraluz y brillos */
  function bake(img,skin,px,U){
    const noir=skin==='noir',t=U.trim(img);let {sx,sy,sw,sh}=t;const {iw,ih,opaque}=t;
    if(opaque){/* foto con fondo: copia impresa (gourmet) o fundida en el negro (noir), sin recorte inventado */
      const a=Math.min(1.25,Math.max(.8,iw/ih));sw=Math.min(iw,ih*a);sh=sw/a;sx=(iw-sw)/2;sy=(ih-sh)/2}
    const k=Math.min(px/Math.max(sw,sh),1.4),w=Math.round(sw*k),h=Math.round(sh*k),pad=Math.round(Math.max(w,h)*.09),W=w+pad*2,H=h+pad*2;
    const cut=mk(W,H),c=cx(cut);c.drawImage(img,sx,sy,sw,sh,pad,pad,w,h);
    if(opaque&&noir){c.globalCompositeOperation='destination-in';c.save();c.translate(W/2,H/2);c.scale(w/2,h/2);const g=c.createRadialGradient(0,0,.42,0,0,1);g.addColorStop(0,'#000');g.addColorStop(.55,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-2,-2,4,4);c.restore();c.globalCompositeOperation='source-over'}
    const tint=(color,src=cut)=>{const n=mk(W,H),x=cx(n);x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,W,H);return n};
    /* brillos: lo que en la foto ya brilla más que su alrededor (salsa, cristal, piel). No se añade luz donde no la hay. */
    let gloss=null;
    try{const gw=Math.round(W/2),gh=Math.round(H/2),a=mk(gw,gh),ax=a.getContext('2d',{willReadFrequently:true});ax.drawImage(cut,0,0,gw,gh);const A=ax.getImageData(0,0,gw,gh);
      const b=mk(gw,gh),bx=b.getContext('2d',{willReadFrequently:true});bx.imageSmoothingQuality='high';bx.drawImage(soften(cut,34),0,0,gw,gh);const B=bx.getImageData(0,0,gw,gh).data,d=A.data;
      for(let i=0;i<d.length;i+=4){const y=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,z=(B[i]*.3+B[i+1]*.59+B[i+2]*.11)/255;const v=Math.min(1,Math.max(0,(y-z-.07)/.26))*Math.min(1,Math.max(0,(y-.34)/.3));d[i]=255;d[i+1]=noir?232:250;d[i+2]=noir?190:240;d[i+3]=Math.round(255*v*(d[i+3]/255))}
      ax.putImageData(A,0,0);gloss=a}catch(e){}
    const photo=mk(W,H),x=cx(photo);x.drawImage(cut,0,0);
    if(noir){/* el foco viene de arriba: abajo y a los lados la foto cae en sombra */
      x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,pad,0,H-pad);g.addColorStop(0,'rgba(10,6,3,0)');g.addColorStop(.45,'rgba(10,6,3,.1)');g.addColorStop(1,'rgba(10,6,3,.66)');x.fillStyle=g;x.fillRect(0,0,W,H);
      x.save();x.translate(W/2,H*.42);x.scale(w/2,h/2);const r=x.createRadialGradient(0,0,.45,0,0,1.25);r.addColorStop(0,'rgba(10,6,3,0)');r.addColorStop(1,'rgba(10,6,3,.62)');x.fillStyle=r;x.fillRect(-3,-3,6,6);x.restore();
      x.globalCompositeOperation='source-over'}
    let rim=null;
    if(noir&&!opaque){const e=Math.max(3,px*.007),q=tint('#ffe2ad'),y=cx(q);y.globalCompositeOperation='destination-out';y.drawImage(cut,0,e);y.drawImage(cut,0,e*1.6);rim=soften(q,1.8)}
    /* plano delantero: la comida se mueve un poco más que su plato */
    const front=mk(W,H),f=cx(front);f.drawImage(photo,0,0);f.globalCompositeOperation='destination-in';f.translate(W/2,H*.5);f.scale(1,h/w);const gr=f.createRadialGradient(0,0,w*.1,0,0,w*.36);gr.addColorStop(0,'#000');gr.addColorStop(.55,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=gr;f.fillRect(-W,-W*2,W*2,W*4);
    return {photo,front,soft1:soften(photo,9),soft2:soften(photo,30),shade:soften(tint(noir?'#000':'#1b1e1c'),noir?22:18),dark:noir?tint('#070403'):null,rim,gloss,w:W,h:H,pad,opaque};
  }
  /* la pared: imágenes propias (tools/atelier.blender.py). `f` = lado del marco y `x`,`y` = su centro, en partes del ancho y del alto; `hueco` = fondo de lino en partes del marco */
  const PARED={dir:'assets/biblioteca/atelier/',hueco:.948,ancha:{w:3328,h:1792,f:1/5.2,x:.38,y:.5},alta:{w:1408,h:2560,f:1/2.2,x:.5,y:.25}};
  const lado=g=>innerHeight<=560&&innerWidth>innerHeight?Math.min(g.aw*.9,g.ah*.72):g.W>=900?Math.min(g.aw*.94,g.ah*.8):Math.min(g.aw*.96,g.ah*.86,g.W*.74);/* tumbado deja sitio a la lámpara; en vertical, a las flechas */
  const fit=(k,g,skin)=>{if(skin==='atelier'){const L=lado(g)*PARED.hueco*(k.opaque?.86:.8);return Math.min(L/(k.w-k.pad*2),L/(k.h-k.pad*2))}
    const wide=g.W>=900,cw=k.w-k.pad*2,ch=k.h-k.pad*2;return Math.min(g.aw*(wide?.94:1.08)/cw,g.ah*(wide?.86:.88)/ch)};

  /* capas de la escena; las de la pop se quedan sin usar y ocultas por la hoja de estilo */
  function scene(N){
    N.salas=[];for(let i=0;i<2;i++){const s=doc.createElement('div'),m=['penumbra','luz'].map(()=>{const im=new Image();im.alt='';im.decoding='async';s.append(im);return im});s.className='cv-sala';s.hidden=true;N.salas.push({n:s,m,k:''})}
    const el=(c,html,tag='div')=>{const n=doc.createElement(tag);n.className=c;if(html)n.innerHTML=html;return n};
    N.light=el('cv-light','<i></i><i></i><i></i><i></i>');N.beam=el('cv-beam','<i></i><i></i>');N.pool=el('cv-pool');N.ghost=el('cv-ghost','','canvas');N.smoke=el('cv-smoke','','canvas');
    N.bg.after(N.salas[0].n,N.salas[1].n,N.light,N.beam,N.pool);N.dish.before(N.ghost);N.dish.after(N.smoke);
    const cv=c=>el(c,'','canvas');N.refl=cv('cv-refl');N.soft2=cv('cv-soft');N.soft1=cv('cv-soft');N.dark=cv('cv-dark');N.rim=cv('cv-rim');N.band=el('cv-band');N.gloss=cv('cv-gloss');N.band.append(N.gloss);
    N.dish.replaceChildren(N.shade,N.refl,N.soft2,N.soft1,N.photo,N.front,N.dark,N.rim,N.band);
  }
  function fill(N,k,put){
    put(N.photo,k.photo);put(N.front,k.front);put(N.soft1,k.soft1);put(N.soft2,k.soft2);put(N.shade,k.shade);put(N.refl,k.soft1);
    for(const n of ['rim','gloss','dark']){N[n].hidden=!k[n];if(k[n])put(N[n],k[n])}
    N.dish.dataset.opaque=k.opaque?'1':'0';
  }
  /* fundido cruzado (solo gourmet): el plato que se va queda de fantasma mientras entra el siguiente */
  function ghost({Z,N,st}){
    if(st.skin!=='gourmet'&&st.skin!=='atelier')return false;
    if(st.skin==='atelier'){N.salas.reverse();Z.paseo=true}
    const g=Z.g;if(Z.sticker&&g?.dw){const c=N.ghost;c.width=N.photo.width;c.height=N.photo.height;const x=c.getContext('2d');x.globalAlpha=.3;x.drawImage(N.shade,g.dw*0,c.height*.05,c.width,c.height);x.globalAlpha=1;x.drawImage(N.photo,0,0);
      Object.assign(c.style,{width:g.dw+'px',height:g.dh+'px',left:g.cx-g.dw/2+'px',top:g.cy-g.dh/2+'px'});c.dataset.on='1'}
    return true;
  }

  /* el nombre como máscara: las mismas letras, en su sitio, a la escala del centro */
  function textMask(Z,N,ks,dpr){
    const g=Z.g,key=[Z.d.id,g.nw,g.nh,ks.toFixed(3),dpr,g.f].join();if(Z.maskKey===key)return Z.mask;
    const pad=g.f*.35,m=mk((g.nw+pad*2)*ks*dpr,(g.nh+pad*2)*ks*dpr),x=cx(m),cs=getComputedStyle(N.a);
    x.setTransform(ks*dpr,0,0,ks*dpr,pad*ks*dpr,pad*ks*dpr);x.font=`${cs.fontStyle} ${cs.fontWeight} ${g.f}px ${cs.fontFamily}`;x.textBaseline='alphabetic';x.fillStyle='#fff';
    for(const h of Z.chars){const q=x.measureText('x'),A=q.fontBoundingBoxAscent??g.f*.9,B=q.fontBoundingBoxDescent??g.f*.25;x.fillText(cs.textTransform==='uppercase'?h.textContent.toUpperCase():h.textContent,h.offsetLeft,h.offsetTop+(h.offsetHeight-(A+B))/2+A)}
    Z.maskKey=key;Z.mask={c:m,pad:pad*ks,w:m.width/dpr,h:m.height/dpr};return Z.mask;
  }

  /* bocanada de humo, dibujada una vez */
  const PUFF={};
  function puffs(U,tone){
    if(PUFF[tone])return PUFF[tone];const puff=PUFF[tone]=mk(180,180);const x=puff.getContext('2d');
    for(let i=0;i<38;i++){const a=U.rnd(i)*6.28,r=U.rnd(i+50)*56,R=9+U.rnd(i+90)*26,X=90+Math.cos(a)*r*1.1,Y=90+Math.sin(a)*r*.7,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(${tone},.09)`);g.addColorStop(1,`rgba(${tone},0)`);x.fillStyle=g;x.fillRect(0,0,180,180)}
    return puff;
  }
  function smoke(X,t,power){
    const {Z,N,d,st,U}=X,g=Z.g,noir=st.skin==='noir',c=N.smoke,k=.5,w=Math.round(g.W*k),h=Math.round(g.H*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);if(power<=.01)return;
    const hot=['brasa','vapor','horno'].includes(Z.d.tech),n=noir?(st.intensity?15:9):hot?(st.intensity?9:6):0,img=puffs(U,noir?'255,222,176':'255,255,255'),dw=g.dw||g.aw*.8;
    for(let i=0;i<n;i++){
      const amb=noir&&(!hot||i%3===0),life=((t/(amb?21:9+U.rnd(i)*4)+U.rnd(i+7))%1),f=Math.sin(life*Math.PI),
        x0=g.cx+(U.rnd(i+3)-.5)*dw*(amb?1.5:.5)+Math.sin(t*.22+i*1.7)*dw*.07+life*dw*.08*(i%2?1:-1),y0=amb?g.cy+g.ah*(.34-.75*life)+(U.rnd(i+5)-.5)*g.ah*.3:g.cy-(g.dh||g.ah*.6)*.06-life*g.ah*(.36+.2*U.rnd(i+2)),R=dw*(amb?.5+.35*life:.16+.4*life)*k;
      /* a contraluz: el humo solo se ve donde pasa el haz */
      const lit=noir?Math.exp(-Math.pow((x0-g.cx)/(dw*.42),2)):1;
      x.globalAlpha=f*power*lit*(noir?(amb?.2:.42):.6)*(Z.d.textOnly?.7:1);x.setTransform(Math.cos(i+t*.05),Math.sin(i+t*.05),-Math.sin(i+t*.05),Math.cos(i+t*.05),x0*k,y0*k);x.drawImage(img,-R,-R*.62,R*2,R*1.24);
    }
    x.globalAlpha=1;
  }

  function paint(now,X){
    const {Z,N,D,st,calm,U}=X,{clamp,mix,seg,io,out}=U,g=Z.g,d=Z.d;if(!g||!d)return;
    const p=Z.p,quiet=calm(),noir=st.skin==='noir',t=now/1000,amp=st.intensity?1:.5,only=d.textOnly,S=(n,k,v)=>{n.style[k]=v};
    if(Z.readyAt)Z.ready=clamp((now-Z.readyAt)/(quiet?200:800));
    if(st.skin==='atelier')return atelier(now,X);
    const lum=1-Z.out,settled=p>=1&&Z.out===0,mx=quiet?0:Z.mx*amp,my=quiet?0:Z.my*amp,cap=quiet?p:seg(p,only?.5:.7,only?.78:.92);
    /* fondo, luz y barra */
    S(N.bg,'opacity',quiet||Z.hold?quiet?p:1:io(seg(p,0,noir?.24:.2)));
    S(N.top,'opacity',quiet?p:Z.hold?1:seg(p,.24,.46));D.style.setProperty('--ar',quiet?p:seg(p,.8,1));
    const sheet=(quiet?p:out(seg(p,.76,1)))*lum;S(N.sheet,'opacity',sheet);S(N.sheet,'transform',quiet?'none':`translateY(${(1-sheet)*10}px)`);
    S(N.name,'opacity',settled?1:cap*lum);S(N.name,'transform',quiet||settled?'none':`translateY(${(1-out(cap))*-14}px)`);
    const on=quiet?p:Z.hold?1:io(seg(p,.04,.4));
    if(!noir){S(N.light,'opacity',on*.95);S(N.light,'transform',`translate3d(${quiet?0:(1-on)*-16+Math.sin(t*.09)*1.6+mx*.7}%,${quiet?0:my*.5}%,0)`)}
    else{
      /* el haz busca primero el nombre y luego se abre sobre el plato */
      const find=quiet||Z.hold?1:io(seg(p,.4,.8)),dim=quiet||Z.hold?1:1-.35*Math.sin(seg(p,.3,.62)*Math.PI);
      const sw=(quiet?0:(1-find)*-7+Math.sin(t*.13)*.7*amp)+mx*1.1;
      S(N.beam,'opacity',on*lum*mix(.7,1,find)*dim);S(N.beam,'transform',`translate3d(${g.cx}px,${-g.H*.04}px,0) rotate(${-sw}deg) scale(${g.aw*mix(.5,1,find)/400},${(g.cy+(g.dh||g.ah*.6)*.34+g.H*.04)/600})`);
      S(N.pool,'opacity',only?0:on*lum*find*.9);S(N.pool,'transform',`translate3d(${g.cx}px,${g.cy+(g.dh||g.ah*.6)*.3}px,0) scale(${(g.dw||g.aw*.8)/300})`);
    }
    /* el nombre: de su fila al centro; en los platos sin foto, de su fila a su sitio */
    const f=N.fx.getContext('2d'),dpr=Z.dpr||1;f.setTransform(dpr,0,0,dpr,0,0);f.clearRect(0,0,g.W,g.H);f.globalCompositeOperation='source-over';f.globalAlpha=1;
    const ks=Math.min(2.4,g.aw*.94/g.nw,g.ah*.66/g.nh),fly=!quiet&&!Z.hold&&p<(only?.5:.72);
    S(N.a,'opacity',fly&&(only||p<.3)?1:0);
    if(fly){
      const a=io(seg(p,0,only?.5:.3)),X1=only?g.nx:g.cx-g.nw*ks/2,Y1=only?g.ny:g.cy-g.nh*ks/2,s=mix(g.row.k,only?1:ks,a),x=mix(g.row.x,X1,a),y=mix(g.row.y,Y1,a);
      S(N.a,'transform',`translate(${x-g.nx}px,${y-g.ny}px) scale(${s})`);
      if(!only&&p>=.3){
        const m=textMask(Z,N,ks,dpr),bx=X1-m.pad,by=Y1-m.pad;
        if(noir){
          /* rayos: la luz pasa por las letras y cae hacia el plato */
          const b=seg(p,.3,.68),ray=Math.sin(b*Math.PI),ox=g.cx,oy=-g.H*.12;f.globalCompositeOperation='lighter';
          const R=Z.rays??=mk(1,1);if(R.width!==m.c.width||R.key!==Z.maskKey){R.width=m.c.width;R.height=m.c.height;R.key=Z.maskKey;const rx=R.getContext('2d');rx.drawImage(m.c,0,0);rx.globalCompositeOperation='source-in';rx.fillStyle='#e8b765';rx.fillRect(0,0,R.width,R.height)}
          /* seis pasadas que se doblan a sí mismas = 64 copias: el rayo sale continuo, sin escalones */
          const q=.5,W=Math.ceil(g.W*q),H=Math.ceil(g.H*q),pair=Z.zoom??=[mk(1,1),mk(1,1)];for(const n of pair)if(n.width!==W||n.height!==H){n.width=W;n.height=H}
          let [A,B]=pair;const ax=A.getContext('2d');ax.setTransform(1,0,0,1,0,0);ax.globalAlpha=1;ax.globalCompositeOperation='source-over';ax.clearRect(0,0,W,H);ax.drawImage(R,bx*q,by*q,m.w*q,m.h*q);
          for(let i=0,len=.95*(.3+b);i<6;i++,len/=2){const z=1+len/2,y=B.getContext('2d');y.globalCompositeOperation='source-over';y.clearRect(0,0,W,H);y.globalCompositeOperation='lighter';y.globalAlpha=.55;y.drawImage(A,0,0);y.globalAlpha=.53;y.drawImage(A,ox*q*(1-z),oy*q*(1-z),W*z,H*z);[A,B]=[B,A]}
          f.globalAlpha=Math.min(1,ray*1.1)*amp;f.drawImage(A,0,0,g.W,g.H);f.drawImage(A,0,0,g.W,g.H);
          f.globalCompositeOperation='source-over';f.globalAlpha=1-io(seg(p,.32,.56));
          const c=Z.ink??=mk(1,1);if(c.key!==Z.maskKey){c.width=m.c.width;c.height=m.c.height;c.key=Z.maskKey;const q=c.getContext('2d');q.drawImage(m.c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#e9dfcb';q.fillRect(0,0,c.width,c.height)}
          f.drawImage(c,bx,by,m.w,m.h);
        }else{
          /* la luz recorre el nombre y, por donde pasa, las letras son ventanas al plato */
          const w=m.c.width,h=m.c.height,c=Z.comp??=mk(1,1);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const q=c.getContext('2d');
          const sweep=mix(-.3,1.05,io(seg(p,.3,.54))),open=Z.sticker?Z.ready:0;q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,w,h);
          q.drawImage(m.c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#14171a';q.fillRect(0,0,w,h);
          if(open>0&&g.dw){const grow=mix(1.24,1.08,seg(p,.3,.7)),dw=g.dw*grow,dh=g.dh*grow;q.globalCompositeOperation='source-atop';
            const L=Z.pic??=mk(1,1);if(L.width!==w||L.height!==h){L.width=w;L.height=h}const l=L.getContext('2d');l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.globalAlpha=1;l.fillStyle='#3a3f3b';l.fillRect(0,0,w,h);l.drawImage(N.photo,(g.cx-dw/2-bx)*dpr,(g.cy-dh/2-by)*dpr,dw*dpr,dh*dpr);
            l.globalCompositeOperation='destination-in';const G=l.createLinearGradient(sweep*w,0,(sweep+.3)*w,0);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=G;l.fillRect(0,0,w,h);q.globalAlpha=open;q.drawImage(L,0,0)}
          const z=1+.09*io(seg(p,.5,.72));f.globalAlpha=1-io(seg(p,.54,.7));f.drawImage(c,g.cx+(bx-g.cx)*z,g.cy+(by-g.cy)*z,m.w*z,m.h*z);
        }
      }
    }
    /* el plato: de desenfoque a foco */
    if(Z.sticker&&g.dw){
      const r=quiet?p*Z.ready:Z.ready,b=quiet?1:seg(p,.46,.9),live=quiet?0:seg(p,.8,1),age=Math.max(0,(now-(Z.openAt||now))/1000),push=quiet?0:.035*(1-Math.exp(-age/10))*live*amp;
      const sc=quiet?1:mix(noir?1.1:1.07,1,out(b))+push;
      S(N.dish,'opacity',r*lum*(quiet?1:seg(p,.42,.52)));S(N.dish,'transform',`translate3d(${mx*7+Z.drag*.4}px,${my*6}px,0) scale(${sc})`);
      const foc=quiet?1:io(seg(b,.28,.86)),s1=quiet?0:seg(b,.12,.5);
      const vis=noir&&!quiet?io(seg(b,.3,.8)):1;S(N.soft2,'opacity',quiet?0:(1-seg(b,.55,.86))*seg(b,0,.16)*vis);S(N.soft1,'opacity',s1*(1-seg(b,.74,1))*vis);S(N.photo,'opacity',foc);S(N.front,'opacity',foc);
      S(N.front,'transform',`translate3d(${mx*4}px,${my*3}px,0)`);S(N.shade,'opacity',(noir?.9:.34)*seg(b,.2,.8));S(N.shade,'transform',`translate3d(${noir?0:g.dw*.02-mx*8}px,${g.dh*(noir?.05:.06)-my*5}px,0) scale(${noir?1.02:1.01})`);
      if(noir){const key=quiet?1:io(seg(b,.3,.95));S(N.dark,'opacity',1-key);S(N.rim,'opacity',(quiet?.3:mix(seg(b,0,.26),.3,key)));S(N.refl,'opacity',.2*key)}
      /* brillo que recorre lo que ya brilla */
      const go=live>0&&!quiet,T=noir?9:7,q=go?((t/T)%1)*2.1-.55:0;S(N.band,'opacity',go?live*(noir?.85:.75)*amp:0);
      if(go){const bw=g.dw*.42,px2=q*g.dw;S(N.band,'width',bw+'px');S(N.band,'transform',`translate3d(${px2}px,0,0)`);S(N.gloss,'width',g.dw+'px');S(N.gloss,'transform',`translate3d(${-px2}px,0,0)`)}
    }else S(N.dish,'opacity',0);
    if(N.ghost.dataset.on){const o=1-seg(p,HOLD,.7);S(N.ghost,'opacity',o);if(o<=0||!Z.hold&&p<1)delete N.ghost.dataset.on}
    /* una foto enmarcada es papel: no echa vapor */
    smoke(X,t,quiet||!noir&&(only||Z.sticker?.opaque)?0:(Z.hold?1:seg(p,noir?.1:.72,noir?.5:1))*(noir?mix(.55,1,1-Z.out):lum));
  }
  /* ── Atelier ── */
  function cuelga(s,g,only){
    const t=g.W>=900||g.W>g.H?'ancha':'alta',k=t+(only?'-lisa':'-marco'),I=PARED[t],e=lado(g)/(I.f*I.w);
    if(s.k!==k){s.k=k;['penumbra','luz'].forEach((l,i)=>{s.m[i].src=`${PARED.dir}pared-${t}-${only?'lisa':'marco'}-${l}.webp`})}
    /* si la pantalla es muy ancha o muy alta, la pared crece desde el marco hasta taparla */
    const cx=g.cx,cy=g.cy,z=only?Math.max(e,cx/(I.x*I.w),(g.W-cx)/((1-I.x)*I.w),cy/(I.y*I.h),(g.H-cy)/((1-I.y)*I.h)):e;
    s.n.dataset.corta=cy+(1-I.y)*I.h*z<g.H?'1':'';
    for(const m of s.m){m.style.width=I.w*z+'px';m.style.height=I.h*z+'px';m.style.left=cx-I.x*I.w*z+'px';m.style.top=cy-I.y*I.h*z+'px'}
  }
  function atelier(now,X){
    const {Z,N,D,st,calm,U}=X,{mix,seg,io,out}=U,g=Z.g,d=Z.d,p=Z.p,quiet=calm(),amp=st.intensity?1:.6,only=d.textOnly,S=(n,k,v)=>{n.style[k]=v},lum=1-Z.out,settled=p>=1&&Z.out===0;
    const [A,B]=N.salas,paseo=Z.hold&&Z.paseo&&!quiet,q=paseo?io(seg(p,HOLD+.05,.8)):1,dir=Z.dir||1,dx=paseo?dir*(1-q)*g.W:0,mx=quiet?0:Z.mx*amp,my=quiet?0:Z.my*amp;
    if(!Z.hold)Z.paseo=false;
    cuelga(A,g,only);A.n.hidden=false;B.n.hidden=!paseo||q>=1;
    S(N.bg,'opacity',quiet?p:Z.hold?1:seg(p,0,.4));S(A.n,'opacity',quiet?p:Z.hold?1:seg(p,0,.4));S(A.n,'transform',`translate3d(${dx+Z.drag*.4}px,0,0)`);
    const luz=quiet?1:Z.hold?paseo?io(seg(p,.74,.96)):1:io(seg(p,.44,.72));S(A.m[1],'opacity',luz);
    if(!B.n.hidden){S(B.n,'opacity',1);S(B.n,'transform',`translate3d(${dx-dir*g.W}px,0,0)`);S(B.m[1],'opacity',1-io(seg(p,HOLD,HOLD+.12)))}
    if(N.ghost.dataset.on){const s=paseo&&q<1;S(N.ghost,'opacity',s?1-.35*io(seg(p,HOLD,HOLD+.12)):0);S(N.ghost,'transform',`translate3d(${dx-dir*g.W}px,0,0)`);if(!s)delete N.ghost.dataset.on}
    const cap=quiet?p:Z.hold?io(seg(p,.8,.98)):0,carta=(quiet?p:out(seg(p,.8,1)))*lum;
    S(N.top,'opacity',quiet?p:Z.hold?1:seg(p,.24,.46));D.style.setProperty('--ar',quiet?p:seg(p,.8,1));S(N.sheet,'opacity',carta);S(N.sheet,'transform',quiet?'none':`translateY(${(1-carta)*8}px)`);
    /* el nombre: de su fila, en grande sobre la pared a oscuras, y de ahí a su cartela. Son siempre las mismas letras. */
    const fly=!quiet&&!Z.hold&&p<1,ks=Math.min(2.2,Math.min(g.aw,g.W*.9)*.94/g.nw,g.ah*.6/g.nh),a=io(seg(p,0,only?.5:.3)),b=only?1:io(seg(p,.46,.8)),X1=g.cx-g.nw*ks/2,Y1=g.cy-g.nh*ks/2;
    S(N.a,'opacity',fly?1:0);S(N.name,'opacity',settled?1:fly?0:cap*lum);S(N.name,'transform','none');
    if(fly){const s=only?mix(g.row.k,1,a):mix(mix(g.row.k,ks,a),1,b),x=only?mix(g.row.x,g.nx,a):mix(mix(g.row.x,X1,a),g.nx,b),y=only?mix(g.row.y,g.ny,a):mix(mix(g.row.y,Y1,a),g.ny,b);S(N.a,'transform',`translate(${x-g.nx}px,${y-g.ny}px) scale(${s})`)}
    /* el plato, dentro del marco: aparece con la luz y no se le cambia el color */
    if(Z.sticker&&g.dw){
      const r=quiet?p*Z.ready:Z.ready,v=quiet?1:Z.hold&&paseo?1:Z.hold?seg(p,HOLD,.8):io(seg(p,.5,.76)),foco=quiet||Z.hold?1:io(seg(p,.58,.82));
      S(N.dish,'opacity',r*lum*v*(paseo?mix(.65,1,luz):1));S(N.dish,'transform',`translate3d(${dx+mx*3+Z.drag*.4}px,${my*2.4}px,0) scale(${quiet?1:mix(1.03,1,foco)})`);
      S(N.soft1,'opacity',1-foco);S(N.photo,'opacity',foco);S(N.front,'opacity',0);S(N.shade,'opacity',.62);S(N.shade,'transform',`translate3d(${-g.dw*.012-mx*5}px,${g.dh*.05-my*3}px,0)`);
    }else S(N.dish,'opacity',0);
  }
  root.CartaVivaPremium=Object.freeze({DUR,HOLD,bake,fit,scene,fill,ghost,paint});
})(window);
