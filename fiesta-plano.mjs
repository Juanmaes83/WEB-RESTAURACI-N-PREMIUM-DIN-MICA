/* D2 · el plano visto desde arriba: suelo, mesas, sillas y servicios de verdad (fotos cenitales de la biblioteca).
   create(caja,{base}) → {ready,set({people,style,look}),state,destroy}. Quieto no dibuja. Con «reducir movimiento», todo en su sitio desde el principio */
import {tablePlan,VENUES,MAX_PEOPLE} from './commerce/fiesta.mjs';
const img=src=>new Promise(r=>{const i=new Image();i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
export function create(host,{base='./'}={}){
  const c=document.createElement('canvas'),x=c.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)'),G=base+'assets/biblioteca/momentos-horas-grupos/';c.setAttribute('aria-hidden','true');host.append(c);
  let W=0,H=0,dpr=1,raf=0,last=0,slow=0,dead=false,S={people:0,style:'round',look:'comedor'},P=tablePlan(0),cam=null,seats=[],tabs=[],spr={},floors={},from=null,to=null,fade=1;
  const seatAt=i=>seats[i]??={p:0,v:0,x:0,y:0,a:0,ox:0,oy:0};
  /* imagen con su sombra ya dentro, y versiones más pequeñas para que no hierva al alejar */
  function sprite(im,shadow,soft){if(!im)return null;const m=340,s=m/Math.max(im.width,im.height),w=im.width*s,h=im.height*s,pad=36,k=cv(w+pad*2,h+pad*2),y=k.getContext('2d');y.shadowColor=`rgba(8,4,0,${soft})`;y.shadowBlur=shadow*m*2;y.shadowOffsetX=shadow*m;y.shadowOffsetY=shadow*m*1.4;y.imageSmoothingQuality='high';y.drawImage(im,pad,pad,w,h);const l=[k];while(l.at(-1).width>40){const p=l.at(-1),q=cv(p.width/2,p.height/2),z=q.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(p,0,0,q.width,q.height);l.push(q)}return {l,k:k.width/Math.max(w,h),r:k.height/k.width}}
  const stamp=(s,X,Y,size,a,al=1)=>{if(!s||al<.01)return;const w=size*s.k;let q=s.l[0];for(const o of s.l)if(o.width>=w*dpr*.9)q=o;x.globalAlpha=al;x.save();x.translate(X,Y);if(a)x.rotate(a);x.drawImage(q,-w/2,-w*s.r/2,w,w*s.r);x.restore();x.globalAlpha=1};
  function place(){
    P=tablePlan(S.people,S.style,W&&H?W/H:1.4);
    P.seats.forEach((q,i)=>{const s=seatAt(i),fresh=s.p<.02;s.gx=q.x;s.gy=q.y;s.ga=q.a;s.on=1;if(fresh){s.x=q.x;s.y=q.y;s.a=q.a}});for(let i=P.seats.length;i<seats.length;i++)seats[i].on=0;
    P.tables.forEach((q,i)=>{const s=tabs[i]??={p:0,x:q.x,y:q.y,w:q.w||q.r*2,h:q.h||q.r*2,round:q.r?1:0};Object.assign(s,{gx:q.x,gy:q.y,gw:q.w||q.r*2,gh:q.h||q.r*2,ground:q.r?1:0,on:1,n:q.n})});for(let i=P.tables.length;i<tabs.length;i++)tabs[i].on=0;
  }
  const goal=()=>{const b=P.box,w=b[2]-b[0],h=b[3]-b[1];return {s:Math.min(W/w,H/h,Math.min(W,H)/3.4),x:(b[0]+b[2])/2,y:(b[1]+b[3])/2}};
  function settle(){cam=goal();for(const s of seats)Object.assign(s,{p:s.on?1:0,v:0,x:s.gx??s.x,y:s.gy??s.y,a:s.ga??s.a});for(const s of tabs)Object.assign(s,{p:s.on?1:0,x:s.gx,y:s.gy,w:s.gw,h:s.gh,round:s.ground});from=null;fade=1}
  function size(){const r=host.getBoundingClientRect();if(!r.width||!r.height)return false;const d=Math.min(1.75,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h||W!==r.width){c.width=w;c.height=h;W=r.width;H=r.height;dpr=d;place();if(!cam||calm.matches)settle()}return true}
  function ground(look,al){
    const f=floors[look];if(!f||al<=0)return;const w=VENUES[look].meters*cam.s,h=w*f[0].height/f[0].width,ox=W/2-cam.x*cam.s,oy=H/2-cam.y*cam.s;let q=f[0];for(const l of f)if(l.width>=w*dpr)q=l;x.globalAlpha=al;
    for(let j=Math.floor(-oy/h);oy+j*h<H;j++)for(let i=Math.floor(-ox/w);ox+i*w<W;i++){const fx=i&1?-1:1,fy=j&1?-1:1;x.save();x.translate(ox+i*w+(fx<0?w:0),oy+j*h+(fy<0?h:0));x.scale(fx,fy);x.drawImage(q,-.5,-.5,w+1,h+1);x.restore()}x.globalAlpha=1;
  }
  function draw(t){
    x.setTransform(dpr,0,0,dpr,0,0);x.imageSmoothingQuality='high';x.fillStyle='#1a120b';x.fillRect(0,0,W,H);if(from&&fade<1)ground(from,1);ground(to,from?fade:1);
    const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.hypot(W,H)*.6);g.addColorStop(0,'rgba(20,10,2,.10)');g.addColorStop(.6,'rgba(14,7,2,.34)');g.addColorStop(1,'rgba(8,4,1,.72)');x.fillStyle=g;x.fillRect(0,0,W,H);
    const s=cam.s,X=v=>W/2+(v-cam.x)*s,Y=v=>H/2+(v-cam.y)*s;
    for(const q of seats)if(q.p>.02){const d=.34+(1-Math.min(1,q.p))*.55;stamp(spr.chair,X(q.x+Math.sin(-q.a)*d),Y(q.y+Math.cos(-q.a)*d),.5*s,q.a,Math.min(1,q.p*1.5))}
    for(const q of tabs)if(q.p>.02){const w=q.w*s*(.86+.14*q.p),h=q.h*s*(.86+.14*q.p),r=q.round*Math.min(w,h)/2+(1-q.round)*.05*s;x.save();x.globalAlpha=Math.min(1,q.p*1.3);x.translate(X(q.x),Y(q.y));x.shadowColor='rgba(6,3,0,.6)';x.shadowBlur=.2*s*dpr;x.shadowOffsetX=.07*s*dpr;x.shadowOffsetY=.11*s*dpr;x.fillStyle='#efe9dc';x.beginPath();x.roundRect(-w/2,-h/2,w,h,r);x.fill();x.shadowColor='transparent';x.clip();
      if(q.round>.5&&spr.cloth){const k=1.1*s;x.globalAlpha*=.5;for(let i=-w/2;i<w/2;i+=k)for(let j=-h/2;j<h/2;j+=k)x.drawImage(spr.cloth,i,j,k,k);x.globalAlpha=Math.min(1,q.p*1.3);const l=x.createRadialGradient(-w*.18,-h*.22,0,0,0,w*.62);l.addColorStop(0,'rgba(255,250,238,.55)');l.addColorStop(.75,'rgba(226,214,192,.12)');l.addColorStop(1,'rgba(92,66,34,.4)');x.fillStyle=l;x.fillRect(-w/2,-h/2,w,h)}
      else if(spr.wood){const iw=2.1*s,ih=iw*spr.wood.height/spr.wood.width;for(let i=0;i*iw<w;i++){x.save();x.translate(-w/2+i*iw+(i&1?iw:0),-ih/2);x.scale(i&1?-1:1,1);x.drawImage(spr.wood,0,0,iw+.6,ih);x.restore()}}
      x.restore()}
    for(const q of seats)if(q.p>.25){const p=Math.min(1,(q.p-.25)/.75),k=-.27,sx=Math.sin(-q.a),cx=Math.cos(-q.a);stamp(spr.set,X(q.x+sx*k),Y(q.y+cx*k),.46*s*(.75+.25*p),q.a,p);stamp(spr.wine,X(q.x+sx*(k-.2)+cx*.13),Y(q.y+cx*(k-.2)-sx*.13),.085*s,0,p)}
    for(const q of tabs)if(q.p>.05){if(q.round>.5)stamp(spr.candle,X(q.x),Y(q.y),.34*s,0,q.p);else{const m=Math.max(1,Math.round((q.w-.4)/1.3));for(let i=0;i<m;i++)stamp(spr.centre,X(q.x+(i-(m-1)/2)*q.w/m),Y(q.y),.42*s,0,q.p)}}
    x.globalCompositeOperation='lighter';for(const q of tabs)if(q.p>.05){const r=1.35*s,f=calm.matches?1:.95+.05*Math.sin(t*2.3+q.x);x.globalAlpha=.24*q.p*f;x.drawImage(spr.glow,X(q.x)-r,Y(q.y)-r,2*r,2*r)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
  }
  function frame(now){
    raf=0;if(dead||!spr.glow||!size())return;const gap=(now-(last||now-16))/1000;let left=Math.min(.6,gap),busy=false;last=now;slow=gap>.2?slow+1:0;
    /* a tiempo real aunque el equipo dibuje pocas veces por segundo: el hueco se recorre en pasos cortos (28/12, visto en GitHub) */
    /* si el equipo no puede seguir la animación (tres dibujos seguidos de más de 0,2 s), todo se coloca de golpe y se deja de dibujar */
    if(calm.matches||slow>2)settle();else for(let dt;left>0;left-=dt){dt=Math.min(.03,left);busy=false;
      const g=goal(),near=(a,b,k,e)=>{const d=b-a;if(Math.abs(d)<e)return b;busy=true;return a+d*(1-Math.exp(-dt*k))};cam.s=near(cam.s,g.s,4.5,.05);cam.x=near(cam.x,g.x,4.5,.001);cam.y=near(cam.y,g.y,4.5,.001);
      seats.forEach((s,i)=>{const on=s.on?1:0;if(on||s.p>0){const hold=on&&s.p<.02&&seats[i-3]?.on&&seats[i-3].p<.12;if(hold){busy=true;return}s.v+=((on-s.p)*210-s.v*21)*dt;s.p+=s.v*dt;if(Math.abs(on-s.p)<.004&&Math.abs(s.v)<.03){s.p=on;s.v=0}else busy=true}if(s.on){s.x=near(s.x,s.gx,9,.002);s.y=near(s.y,s.gy,9,.002);let d=((s.ga-s.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;s.a=near(s.a,s.a+d,9,.004)}});
      for(const s of tabs){s.p=near(s.p,s.on?1:0,8,.004);s.x=near(s.x,s.gx,9,.002);s.y=near(s.y,s.gy,9,.002);s.w=near(s.w,s.gw,9,.003);s.h=near(s.h,s.gh,9,.003);s.round=near(s.round,s.ground,9,.01)}
      if(from){fade=Math.min(1,fade+dt*1.8);if(fade<1)busy=true;else from=null}
    }
    draw(now/1000);host.dataset.quieto=busy?'0':'1';if(busy&&!document.hidden)wake();else last=slow=0;
  }
  const wake=()=>{if(!raf&&!dead){host.dataset.quieto='0';raf=requestAnimationFrame(frame)}};
  const ro=new ResizeObserver(()=>wake());ro.observe(host);const vis=()=>{if(!document.hidden)wake()};document.addEventListener('visibilitychange',vis);
  const floor=async look=>{if(floors[look])return;const f=await img(base+VENUES[look].floor);if(!f)return;const l=[f];for(let i=0;i<3;i++){const p=l[i],q=cv(p.width/2,p.height/2),z=q.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(p,0,0,q.width,q.height);l.push(q)}floors[look]=l;wake()};
  const ready=Promise.all(['cenital-silla.webp','cenital-servicio.webp','cenital-centro.webp','cenital-vela-encendida.webp'].map(f=>img(G+f)).concat(img(base+'assets/momentos/cenital-vino.webp'),img(base+'assets/momentos/mesa.webp'),img(base+'assets/biblioteca/celebraciones/tela.webp'))).then(([ch,se,ce,ve,wi,wo,te])=>{
    if(dead)return;Object.assign(spr,{chair:sprite(ch,.05,.5),set:sprite(se,.02,.5),centre:sprite(ce,.03,.55),candle:sprite(ve,.03,.55),wine:sprite(wi,.05,.4),wood:wo});
    if(te){/* mantel: la misma tela del libro, aclarada */const k=cv(320,320),y=k.getContext('2d');y.drawImage(te,0,0,te.width/2,te.height/2,0,0,320,320);y.globalCompositeOperation='screen';y.fillStyle='#8d877a';y.fillRect(0,0,320,320);spr.cloth=k}
    const k=cv(128,128),y=k.getContext('2d'),r=y.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,184,96,.7)');r.addColorStop(.4,'rgba(255,146,58,.2)');r.addColorStop(1,'rgba(255,120,30,0)');y.fillStyle=r;y.fillRect(0,0,128,128);spr.glow=k;wake();
  });
  return {ready,set(o){const was=S.look;S={...S,...o,people:Math.min(MAX_PEOPLE,o.people??S.people)};if(S.look!==was||!to){from=to&&!calm.matches?to:null;to=S.look;fade=from?0:1}floor(S.look);place();wake()},
    state:()=>({seats:seats.filter(s=>s.p>.9).length,tables:tabs.filter(s=>s.p>.9).length,still:host.dataset.quieto==='1',scale:cam?.s||0}),
    destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',vis);c.width=0;c.remove()}};
}
