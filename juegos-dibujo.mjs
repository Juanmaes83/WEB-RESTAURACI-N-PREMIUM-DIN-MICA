/* C6 · Los dibujos de los juegos (29/12/2026): ruleta de nogal y latón, rasca de cartulina con su plata, carta de lámina dorada (la idea de EX06) y papeleta de sorteo. Todo dibujado aquí, sin fotos.
   Solo enseñan un resultado que ya está decidido y escrito en la base. En la ruleta, lo que ocupa cada premio es su probabilidad. */
import {canvas,rnd,paper,fit,press,inkOf,letters,SERIF} from './sellos-tarjeta.mjs';
/* por defecto, el dibujo se está quieto si la persona ha pedido menos movimiento */
const quiet=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
export {letters};
const TAU=Math.PI*2,mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),css=(c,a=1)=>`rgba(${c.join(',')},${a})`;

/* ---------- ruleta ---------- */
export const RS=1040;
/* las porciones: cada premio se parte en trozos pequeños y se reparte entre los huecos sin premio. La suma de sus trozos es su probabilidad */
export function wedges(prizes){
  const live=prizes.filter(p=>p.left!==0),bits=live.map((p,i)=>({id:p.id,n:prizes.indexOf(p)+1,k:Math.max(1,Math.round(p.chance/9)),chance:p.chance,i})),out=[];
  for(const b of bits)for(let j=0;j<b.k;j++)out.push({id:b.id,n:b.n,part:b.chance/b.k,at:(j+.5)/b.k+b.i*.013});
  out.sort((a,b)=>a.at-b.at);const none=100-live.reduce((s,p)=>s+p.chance,0),res=[],gaps=Math.max(1,out.length);
  if(none<=0)return spread(out);if(!out.length)return spread(Array.from({length:12},()=>({id:null,n:0,part:100/12})));
  for(const w of out)res.push(w,{id:null,n:0,part:none/gaps});return spread(res);
}
function spread(list){let a=0;return list.map(w=>{const from=a;a+=w.part/100*TAU;return {id:w.id,n:w.n,from,to:a}})}
/* seis esmaltes que se distinguen también por su número; el primero es el color del local */
const palette=accent=>[inkOf(accent),[196,150,62],[38,78,74],[142,60,36],[58,66,104],[112,92,44]];
export const colours=accent=>palette(accent).map(c=>css(c));

function wood(size,seed){
  const [c,x]=canvas(size,size),R=rnd(seed),id=x.createImageData(size,size),d=id.data,wob=Float32Array.from({length:64},()=>R()-.5);
  for(let y=0,k=0;y<size;y++)for(let i=0;i<size;i++,k+=4){
    const u=y/size*64,j=u|0,f=u-j,w=wob[j]*(1-f)+wob[(j+1)%64]*f,v=y+w*22+Math.sin(i/170+w*2)*16,g=Math.sin(v/5.2)*.5+Math.sin(v/13+1)*.8+Math.sin(v/41)*1.2,n=(R()-.5)*9;
    d[k]=78+g*13+n;d[k+1]=45+g*8.5+n*.8;d[k+2]=26+g*5+n*.6;d[k+3]=255}
  x.putImageData(id,0,0);x.globalAlpha=.16;x.strokeStyle='#120803';for(let i=0;i<900;i++){const a=R()*size,b=R()*size;x.lineWidth=.6+R();x.beginPath();x.moveTo(a,b);x.lineTo(a+10+R()*46,b+(R()-.5)*2);x.stroke()}
  return c;
}
/* latón: varios brillos alrededor, como en una pieza torneada */
function brass(x,X,Y){const g=x.createConicGradient(-.9,X,Y),s=['#7a5a22','#f7e3a4','#a37c34','#6d4f1c','#d9b768','#fff2c4','#8d6a2a','#5e4417','#cfa958','#7a5a22'];s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g}
function ring(x,r,w,fill){x.beginPath();x.arc(RS/2,RS/2,r,0,TAU);x.lineWidth=w;x.strokeStyle=fill;x.stroke()}

function wheelBase(){
  const [c,x]=canvas(RS,RS),m=RS/2;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=34;x.shadowOffsetX=10;x.shadowOffsetY=20;x.beginPath();x.arc(m,m-4,470,0,TAU);x.fillStyle='#2a170b';x.fill();x.restore();
  x.save();x.beginPath();x.arc(m,m-4+4,470,0,TAU);x.clip();x.drawImage(wood(RS,31),0,0);
  const g=x.createRadialGradient(m,m,396,m,m,470);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(.22,'rgba(0,0,0,.05)');g.addColorStop(.5,'rgba(255,214,160,.16)');g.addColorStop(.85,'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,RS,RS);
  const l=x.createLinearGradient(140,80,860,940);l.addColorStop(0,'rgba(255,236,204,.30)');l.addColorStop(.45,'rgba(255,236,204,0)');l.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=l;x.fillRect(0,0,RS,RS);x.restore();
  ring(x,467,5,brass(x,m,m));ring(x,404,11,'rgba(0,0,0,.55)');ring(x,402,8,brass(x,m,m));return c;
}
function wheelDisc(list,accent){
  const [c,x]=canvas(RS,RS),m=RS/2,r=396,P=palette(accent),R=rnd(5);x.translate(m,m);
  for(const w of list){
    const col=w.id?P[w.n-1]:[232,220,196];x.beginPath();x.moveTo(0,0);x.arc(0,0,r,w.from-Math.PI/2,w.to-Math.PI/2);x.closePath();
    const g=x.createRadialGradient(0,0,60,0,0,r);g.addColorStop(0,css(mix(col,[0,0,0],.28)));g.addColorStop(.62,css(col));g.addColorStop(1,css(mix(col,[255,255,255],w.id?.14:.3)));x.fillStyle=g;x.fill();
  }
  /* filete de latón entre porciones, número y clavija en el borde */
  for(const w of list){const a=w.from-Math.PI/2;x.save();x.rotate(a);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(84,.8,r-84,3.4);const g=x.createLinearGradient(84,0,r,0);g.addColorStop(0,'#8d6a2a');g.addColorStop(.5,'#f3dc9a');g.addColorStop(1,'#a37c34');x.fillStyle=g;x.fillRect(84,-1.8,r-84,3.6);x.restore()}
  x.textAlign='center';x.textBaseline='middle';
  for(const w of list){if(!w.id)continue;const a=(w.from+w.to)/2,wide=w.to-w.from,s=Math.min(74,wide*r*.8*.72);x.save();x.rotate(a);x.font=`600 ${Math.max(22,s)}px ${SERIF}`;x.fillStyle='rgba(0,0,0,.45)';x.fillText(w.n,0,-r*.79+3);x.fillStyle='#fff6df';x.fillText(w.n,0,-r*.79);x.restore()}
  /* polvo y micro arañazos del esmalte: el ojo nota cuando no hay */
  x.globalAlpha=.07;for(let i=0;i<520;i++){const a=R()*TAU,q=90+R()*300,l=(R()-.5)*.16;x.beginPath();x.arc(0,0,q,a,a+l,l<0);x.strokeStyle=R()<.6?'#fff':'#000';x.lineWidth=.6+R();x.stroke()}x.globalAlpha=1;
  for(const w of list){const a=w.from-Math.PI/2,X=Math.cos(a)*(r-15),Y=Math.sin(a)*(r-15);x.beginPath();x.arc(X+2,Y+4,8.5,0,TAU);x.fillStyle='rgba(0,0,0,.45)';x.fill();const g=x.createRadialGradient(X-3,Y-3,1,X,Y,9);g.addColorStop(0,'#fffbe6');g.addColorStop(.4,'#e2c173');g.addColorStop(1,'#6d4f1c');x.fillStyle=g;x.beginPath();x.arc(X,Y,8,0,TAU);x.fill()}
  return c;
}
/* la luz no gira con la rueda: por eso va aparte */
function wheelLight(){
  const [c,x]=canvas(RS,RS),m=RS/2;x.save();x.beginPath();x.arc(m,m,396,0,TAU);x.clip();
  let g=x.createLinearGradient(230,150,760,900);g.addColorStop(0,'rgba(255,248,232,.34)');g.addColorStop(.34,'rgba(255,248,232,.05)');g.addColorStop(.6,'rgba(0,0,0,.02)');g.addColorStop(1,'rgba(0,0,0,.38)');x.fillStyle=g;x.fillRect(0,0,RS,RS);
  g=x.createRadialGradient(m,m,330,m,m,398);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.46)');x.fillStyle=g;x.fillRect(0,0,RS,RS);
  g=x.createRadialGradient(370,300,10,370,300,250);g.addColorStop(0,'rgba(255,255,255,.24)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,RS,RS);x.restore();
  /* buje torneado */
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=22;x.shadowOffsetX=7;x.shadowOffsetY=13;x.beginPath();x.arc(m,m,92,0,TAU);x.fillStyle='#8d6a2a';x.fill();x.restore();
  for(const [r,k] of [[92,0],[80,.5],[60,0],[38,.6]]){x.beginPath();x.arc(m,m,r,0,TAU);x.fillStyle=brass(x,m,m);x.fill();if(k){x.fillStyle=`rgba(40,22,6,${k*.6})`;x.fill()}x.lineWidth=1.5;x.strokeStyle='rgba(60,36,8,.7)';x.stroke()}
  const h=x.createRadialGradient(m-13,m-15,2,m,m,38);h.addColorStop(0,'#fffdf0');h.addColorStop(.35,'#e9cb80');h.addColorStop(1,'#6d4f1c');x.beginPath();x.arc(m,m,30,0,TAU);x.fillStyle=h;x.fill();return c;
}
function pointer(x,bend){
  const m=RS/2;x.save();x.translate(m,62);x.rotate(bend);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=12;x.shadowOffsetX=6;x.shadowOffsetY=11;
  x.beginPath();x.moveTo(-31,-34);x.quadraticCurveTo(0,-54,31,-34);x.lineTo(7,88);x.quadraticCurveTo(0,99,-7,88);x.closePath();const g=x.createLinearGradient(-31,0,31,0);g.addColorStop(0,'#6d4f1c');g.addColorStop(.3,'#fff0bd');g.addColorStop(.52,'#c79f4d');g.addColorStop(1,'#573d12');x.fillStyle=g;x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(60,36,8,.8)';x.lineWidth=1.5;x.stroke();
  const s=x.createRadialGradient(-4,-19,1,0,-15,12);s.addColorStop(0,'#fff');s.addColorStop(.5,'#b9b6ae');s.addColorStop(1,'#4c4a45');x.beginPath();x.arc(0,-15,11,0,TAU);x.fillStyle=s;x.fill();x.strokeStyle='#33312d';x.lineWidth=2.4;x.beginPath();x.moveTo(-7,-12);x.lineTo(7,-18);x.stroke();x.restore();
}
/* dónde parar: dentro de una porción del resultado, sin apurar los bordes para no fingir un «casi» */
export function stopAt(list,id,pick){const mine=list.filter(w=>w.id===id),pool=mine.length?mine:list.filter(w=>!w.id),all=pool.length?pool:list,w=all[Math.floor(pick*all.length)%all.length];return -(w.from+w.to)/2}

function wheel(host,{accent,prizes,random}){
  const [c,x]=canvas(RS,RS);host.replaceChildren(c);const base=wheelBase(),light=wheelLight();let list=wedges(prizes()),disc=wheelDisc(list,accent),ang=.12,raf=0,busy=false,key=JSON.stringify(list),done=null;
  const paint=(bend=0)=>{x.clearRect(0,0,RS,RS);x.drawImage(base,0,0);x.save();x.translate(RS/2,RS/2);x.rotate(ang);x.drawImage(disc,-RS/2,-RS/2);x.restore();x.drawImage(light,0,0);pointer(x,bend)};
  /* tras girar se queda como estaba: si el premio era el último, la aguja sigue señalándolo hasta la próxima vuelta */
  let kept=false;const again=()=>{if(busy)return;if(kept)return paint();const l=wedges(prizes()),k=JSON.stringify(l);if(k!==key){list=l;key=k;disc=wheelDisc(list,accent)}paint()};again();
  return {c,again,busy:()=>busy,at:()=>{const a=((-ang)%TAU+TAU)%TAU;return list.find(w=>a>=w.from&&a<w.to)?.id??null},
    show(id,{calm=quiet()}={}){
      kept=false;again();kept=true;const end=stopAt(list,id,random());if(calm){ang=end;paint();return Promise.resolve()}
      busy=true;const from=ang,turn=((end-from)%TAU+TAU)%TAU+TAU*5,T=5600;let t0=0,last=0;
      return new Promise(ok=>{done=()=>{done=null;cancelAnimationFrame(raf);ang=end;busy=false;paint();ok()};
        const step=t=>{t0||=t;const k=Math.min(1,(t-t0)/T),e=1-(1-k)**3.4;ang=from+turn*e;const v=Math.min(1,(ang-last)*14);last=ang;
          /* la lengüeta tropieza con cada clavija */
          const a=((-ang)%TAU+TAU)%TAU,near=Math.min(...list.map(w=>{const d=Math.abs(w.from-a);return Math.min(d,TAU-d)}));paint(k<1?-.17*v*Math.max(0,1-near/.09)-.03*v:0);
          k<1?raf=requestAnimationFrame(step):done()};raf=requestAnimationFrame(step)});
    },finish(){done?.()},destroy(){done?.();cancelAnimationFrame(raf);c.remove()}};
}

/* ---------- rasca ---------- */
export const CW=1200,CH=760,PLATA={x:130,y:266,w:940,h:352,r:26};
const box=(x,p,o=0)=>{x.beginPath();x.roundRect(p.x-o,p.y-o,p.w+2*o,p.h+2*o,p.r+o)};
function foil(word){
  const [c,x]=canvas(CW,CH),R=rnd(77),p=PLATA;x.save();box(x,p);x.clip();const g=x.createLinearGradient(p.x,p.y,p.x+p.w,p.y+p.h);
  [[0,'#8f9092'],[.16,'#d9dadb'],[.3,'#a7a8aa'],[.46,'#ececec'],[.6,'#a2a3a5'],[.8,'#cfd0d1'],[1,'#7f8082']].forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(p.x,p.y,p.w,p.h);
  const id=x.getImageData(p.x,p.y,p.w,p.h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*30+(R()<.012?46:0);d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(id,p.x,p.y);
  x.globalAlpha=.2;x.strokeStyle='#5c5d60';x.lineWidth=1.3;for(let k=0;k<9;k++){x.beginPath();for(let i=0;i<=p.w;i+=6)x.lineTo(p.x+i,p.y+p.h*(k+.5)/9+Math.sin(i/34+k*1.1)*15);x.stroke()}
  x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';const s=fit(x,word,p.w-160,74,30);x.fillStyle='rgba(255,255,255,.7)';x.fillText(s,p.x+p.w/2,p.y+p.h/2+2.5);x.fillStyle='rgba(52,53,56,.86)';x.fillText(s,p.x+p.w/2,p.y+p.h/2);
  x.restore();x.save();box(x,p,-2);x.lineWidth=4;const e=x.createLinearGradient(0,p.y,0,p.y+p.h);e.addColorStop(0,'rgba(255,255,255,.85)');e.addColorStop(1,'rgba(50,50,54,.6)');x.strokeStyle=e;x.stroke();x.restore();return c;
}
function scratch(host,{accent,brand,words}){
  const [c,x]=canvas(CW,CH),[dust,dx]=canvas(CW,CH);host.replaceChildren(c);c.style.touchAction='pan-y';const ink=css(inkOf(accent)),R=Math.random;let result,cover=null,cx=null,base=null,raf=0,busy=false,open=false,ok=null,last=null,cells=new Set(),key='';
  const cols=40,rows=15;
  function under(){
    const w=words(result),k=JSON.stringify([w,open]);if(base&&k===key)return base;key=k;const [b,y]=canvas(CW,CH);y.drawImage(paper(),0,0);y.textAlign='center';y.textBaseline='middle';
    y.strokeStyle=ink;y.lineWidth=3;y.strokeRect(34,34,CW-68,CH-68);y.lineWidth=1.2;y.strokeRect(44,44,CW-88,CH-88);press(y,fit(y,brand||'',CW-240,46,24),CW/2,108,ink);press(y,fit(y,w.title,CW-240,82,36),CW/2,190,ink);
    y.save();box(y,PLATA);y.clip();y.fillStyle=css(mix(inkOf(accent),[255,252,240],.9));y.fillRect(0,0,CW,CH);y.globalAlpha=.1;y.fillStyle=ink;for(let i=0;i<14;i++)for(let j=0;j<6;j++){y.beginPath();y.arc(PLATA.x+30+i*68+(j%2)*34,PLATA.y+24+j*62,5,0,TAU);y.fill()}y.restore();
    y.save();y.shadowColor='rgba(70,45,18,.5)';y.shadowBlur=9;y.shadowOffsetX=3;y.shadowOffsetY=4;box(y,PLATA,1);y.lineWidth=3;y.strokeStyle='rgba(120,90,52,.55)';y.stroke();y.restore();
    if(result!==undefined){press(y,fit(y,w.top,PLATA.w-80,40,24),CW/2,PLATA.y+110,ink);press(y,fit(y,w.main,PLATA.w-80,86,34),CW/2,PLATA.y+214,ink)}
    press(y,fit(y,w.foot,CW-160,34,22),CW/2,676,'#4a3f30');return base=b;
  }
  const paint=()=>{x.clearRect(0,0,CW,CH);x.drawImage(under(),0,0);if(cover&&!open){x.save();x.shadowColor='rgba(50,34,14,.5)';x.shadowBlur=5;x.shadowOffsetY=3;x.drawImage(cover,0,0);x.restore()}x.drawImage(dust,0,0)};
  const fresh=()=>{const [f,fx]=canvas(CW,CH);fx.drawImage(foil(words(result).cover),0,0);cover=f;cx=fx;cells=new Set();open=false;dx.clearRect(0,0,CW,CH)};fresh();paint();
  /* una moneda no borra limpio: quita a trozos, deja motas y amontona virutas en los bordes */
  function rub(a,b){
    const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(L/9)),an=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;cx.globalCompositeOperation='destination-out';
    for(let i=0;i<=n;i++){const X=a.x+(b.x-a.x)*i/n,Y=a.y+(b.y-a.y)*i/n;cx.beginPath();for(let k=0;k<14;k++){const t=k/14*TAU,q=36+R()*13;cx.lineTo(X+Math.cos(t)*q,Y+Math.sin(t)*q)}cx.closePath();cx.globalAlpha=.86;cx.fill();
      for(let k=-1;k<=1;k++){const u=X+k*24,v=Y+Math.abs(k)*2;for(const s of [-20,8,26]){const i=Math.floor((u-PLATA.x)/PLATA.w*cols),j=Math.floor((v+s-PLATA.y)/PLATA.h*rows);if(i>=0&&j>=0&&i<cols&&j<rows)cells.add(j*cols+i)}}
      if(R()<.5&&X>PLATA.x&&X<PLATA.x+PLATA.w&&Y>PLATA.y&&Y<PLATA.y+PLATA.h){const s=R()<.5?1:-1,q=40+R()*16,px=X+Math.cos(an)*q*s,py=Y+Math.sin(an)*q*s;dx.save();dx.translate(px,py);dx.rotate(R()*3);dx.shadowColor='rgba(40,26,10,.6)';dx.shadowBlur=3;dx.shadowOffsetY=2;dx.fillStyle=['#8c8d90','#b9babc','#6d6e71'][R()*3|0];dx.beginPath();dx.ellipse(0,0,2+R()*6,1+R()*2.4,0,0,TAU);dx.fill();dx.restore()}}
    cx.globalAlpha=1;cx.globalCompositeOperation='source-over';paint();
  }
  const pos=e=>{const b=c.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width*CW,y:(e.clientY-b.top)/b.height*CH}};
  const finish=()=>{if(!ok)return;const f=ok;ok=null;cancelAnimationFrame(raf);open=true;busy=false;last=null;c.style.cursor='';paint();f()};
  c.onpointerdown=e=>{if(!ok||busy)return;last=pos(e);c.setPointerCapture?.(e.pointerId);rub(last,last)};
  c.onpointermove=e=>{if(!ok||busy||!last)return;const p=pos(e);rub(last,p);last=p;if(cells.size>cols*rows*.42)melt()};
  c.onpointerup=c.onpointercancel=()=>{last=null};
  function melt(){busy=true;let k=0;const step=()=>{k+=.07;cx.save();cx.globalCompositeOperation='destination-out';cx.globalAlpha=.16;cx.fillRect(0,0,CW,CH);cx.restore();paint();k<1?raf=requestAnimationFrame(step):finish()};raf=requestAnimationFrame(step)}
  return {c,again(){if(busy)return;key='';if(!cells.size&&!open)fresh();paint()},busy:()=>busy,
    /* deja la tarjeta lista para rascar; se cumple al terminar. calm: enseña el resultado sin rascar */
    show(r,{calm=quiet()}={}){result=r;key='';fresh();if(calm){open=true;paint();return Promise.resolve()}paint();c.style.cursor='grab';return new Promise(f=>{ok=f})},
    finish,destroy(){ok=null;cancelAnimationFrame(raf);c.remove()}};
}

/* ---------- carta del premio: se toca y se da la vuelta ---------- */
export const NW=760,NH=1060;
const naipe=x=>{x.beginPath();x.roundRect(8,8,NW-16,NH-16,44)},oro=(x,a=0,b=0,c=NW,d=NH)=>{const g=x.createLinearGradient(a,b,c,d);[[0,'#8d6a2a'],[.2,'#f7e3a4'],[.38,'#b98f3f'],[.55,'#fff2c4'],[.74,'#a37c34'],[1,'#e8cd86']].forEach(s=>g.addColorStop(...s));return g};
const estrella=(x,X,Y,r,n=8,k=.4)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath()};
/* parte un texto en las líneas que hagan falta; si aun así no cabe, encoge la letra */
function lineas(x,s,max,size,min,most){for(;;size-=4){x.font=`600 ${size}px ${SERIF}`;const out=[];for(const w of String(s).split(' ')){const l=out.length?out.at(-1)+' '+w:w;if(out.length&&x.measureText(l).width<=max)out[out.length-1]=l;else out.push(w)}if(size<=min||out.length<=most&&out.every(l=>x.measureText(l).width<=max))return {out:out.slice(0,most).map(l=>fit(x,l,max,size,18)),size}}}
function reverso(accent,brand,cover){
  const [c,x]=canvas(NW,NH),m=NW/2,M=NH/2-46,ink=inkOf(accent),R=rnd(41);x.save();naipe(x);x.clip();
  const g=x.createRadialGradient(m,M,40,m,M,760);g.addColorStop(0,css(mix(ink,[255,255,255],.2)));g.addColorStop(.5,css(ink));g.addColorStop(1,css(mix(ink,[0,0,0],.55)));x.fillStyle=g;x.fillRect(0,0,NW,NH);
  /* guilloché de rayos y aros, en oro */
  x.strokeStyle=oro(x);x.globalAlpha=.42;x.lineWidth=1.6;for(let i=0;i<72;i++){const a=i/72*TAU;x.beginPath();x.moveTo(m+Math.cos(a)*176,M+Math.sin(a)*176);x.lineTo(m+Math.cos(a)*900,M+Math.sin(a)*900);x.stroke()}
  x.globalAlpha=.3;for(let q=214;q<760;q+=34){x.beginPath();for(let i=0;i<=180;i++){const a=i/180*TAU,s=q+Math.sin(a*18)*9;x.lineTo(m+Math.cos(a)*s,M+Math.sin(a)*s)}x.stroke()}x.globalAlpha=1;
  x.fillStyle=css(mix(ink,[0,0,0],.35));x.beginPath();x.arc(m,M,172,0,TAU);x.fill();x.strokeStyle=oro(x,m-170,M-170,m+170,M+170);x.lineWidth=9;x.stroke();x.lineWidth=2.5;x.beginPath();x.arc(m,M,152,0,TAU);x.stroke();
  x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=14;x.shadowOffsetY=7;estrella(x,m,M,132);x.fillStyle=oro(x,m-120,M-120,m+120,M+120);x.fill();x.restore();estrella(x,m,M,66,8,.55);x.fillStyle=css(mix(ink,[0,0,0],.3));x.fill();
  /* cartela con el nombre del local */
  x.fillStyle=css(mix(ink,[0,0,0],.5));x.beginPath();x.roundRect(86,NH-270,NW-172,154,18);x.fill();x.strokeStyle=oro(x,86,0,NW-86,0);x.lineWidth=4;x.stroke();x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fbe9b8';const l=lineas(x,brand||'',NW-220,54,34,1).size>40?lineas(x,brand||'',NW-220,54,34,1):lineas(x,brand||'',NW-240,40,30,2);l.out.forEach((s,i)=>x.fillText(s,m,NH-(l.out.length>1?238:218)+i*l.size*1.05));x.fillStyle='#fff6df';x.fillText(fit(x,cover,NW-230,l.out.length>1?30:38,24),m,NH-(l.out.length>1?143:155));
  x.globalAlpha=.06;for(let i=0;i<1500;i++){x.fillStyle=R()<.5?'#fff':'#000';x.fillRect(R()*NW,R()*NH,1.6,1.6)}x.globalAlpha=1;x.restore();
  x.strokeStyle=oro(x);x.lineWidth=12;naipe(x);x.stroke();x.lineWidth=3;x.beginPath();x.roundRect(36,36,NW-72,NH-72,26);x.stroke();return c;
}
function anverso(accent,brand,w){
  const [c,x]=canvas(NW,NH),m=NW/2,ink=css(inkOf(accent));x.save();naipe(x);x.clip();x.translate(NW,0);x.rotate(Math.PI/2);x.drawImage(paper(),0,0,NH,NW);x.restore();
  x.strokeStyle=oro(x);x.lineWidth=12;naipe(x);x.stroke();x.strokeStyle=ink;x.lineWidth=3;x.beginPath();x.roundRect(38,38,NW-76,NH-76,24);x.stroke();x.lineWidth=1.2;x.beginPath();x.roundRect(50,50,NW-100,NH-100,18);x.stroke();
  x.textAlign='center';x.textBaseline='middle';press(x,fit(x,brand||'',NW-190,46,24),m,122,ink);for(const [X,Y] of [[92,92],[NW-92,92],[92,NH-92],[NW-92,NH-92]]){estrella(x,X,Y,20);x.fillStyle=ink;x.fill()}
  x.save();x.shadowColor='rgba(70,45,18,.45)';x.shadowBlur=10;x.shadowOffsetY=5;estrella(x,m,296,w.won?92:58);x.fillStyle=w.won?oro(x,m-90,210,m+90,390):css(inkOf(accent),.35);x.fill();x.restore();
  press(x,fit(x,w.top,NW-190,50,28),m,458,ink);const {out,size}=lineas(x,w.main,NW-170,92,44,4),alto=size*1.12;out.forEach((l,i)=>press(x,l,m,672+(i-(out.length-1)/2)*alto,ink));
  const f=lineas(x,w.foot,NW-230,32,26,2);f.out.forEach((l,i)=>press(x,l,m,NH-150+(i-(f.out.length-1)/2)*40,'#4a3f30'));return c;
}
function card(host,{accent,brand,words}){
  const [c,x]=canvas(NW,NH);host.replaceChildren(c);let result,back=null,front=null,key='',raf=0,busy=false,open=false,ok=null,k=0,luz=.32;
  const faces=()=>{const w={...words(result),won:!!result},n=JSON.stringify(w);if(back&&n===key)return;key=n;back=reverso(accent,brand,w.cover);front=anverso(accent,brand,w)};
  /* k va de 0 (boca abajo) a 1 (boca arriba): se estrecha, se levanta un poco y el brillo la cruza */
  function paint(){faces();const s=Math.abs(Math.cos(k*Math.PI)),up=Math.sin(k*Math.PI),face=k>=.5?front:back;x.clearRect(0,0,NW,NH);x.save();x.translate(NW/2,NH/2);x.scale(Math.max(.012,s)*(1-up*.04),1-up*.04);x.translate(-NW/2,-NH/2);x.drawImage(face,0,0);
    naipe(x);x.clip();const b=(k<.5?luz:luz*.0+.2)+up*.7,g=x.createLinearGradient(NW*(b-.35),0,NW*(b+.35),NH*.5);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${k<.5?.3:.1+up*.4})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,NW,NH);x.restore()}
  const end=()=>{cancelAnimationFrame(raf);k=1;busy=false;open=true;c.style.cursor='';paint();const f=ok;ok=null;f?.()};
  function finish(){if(!ok||busy)return;if(quiet())return end();busy=true;let t0=0;const step=t=>{t0||=t;const p=Math.min(1,(t-t0)/900);k=p<.5?4*p**3:1-(-2*p+2)**3/2;paint();p<1?raf=requestAnimationFrame(step):end()};raf=requestAnimationFrame(step)}
  c.onclick=finish;c.onpointermove=e=>{if(busy||open||quiet())return;const b=c.getBoundingClientRect();luz=(e.clientX-b.left)/b.width;paint()};
  paint();return {c,again(){if(!busy)paint()},busy:()=>busy,
    /* la deja boca abajo, lista para tocarla; se cumple al terminar de girar. calm: la enseña ya vuelta */
    show(r,{calm=quiet()}={}){result=r;open=false;k=0;if(calm){k=1;open=true;paint();return Promise.resolve()}paint();c.style.cursor='pointer';return new Promise(f=>{ok=f})},
    finish,destroy(){ok=null;cancelAnimationFrame(raf);c.remove()}};
}

/* ---------- papeleta ---------- */
export const PH=560;
function slip(host,{accent,brand,words}){
  const [c,x]=canvas(CW,PH);host.replaceChildren(c);const ink=css(inkOf(accent));
  function paint(ticket){
    const w=words(ticket);x.clearRect(0,0,CW,PH);x.globalCompositeOperation='source-over';x.drawImage(paper(),0,0);
    x.fillStyle=css(inkOf(accent),.08);x.fillRect(0,0,252,PH);x.strokeStyle=ink;x.lineWidth=3;x.strokeRect(286,34,CW-320,PH-68);x.lineWidth=1.2;x.strokeRect(296,44,CW-340,PH-88);
    x.textAlign='center';x.textBaseline='middle';const m=(286+CW-34)/2;press(x,fit(x,brand||'',800,44,24),m,104,ink);press(x,fit(x,w.title,800,64,32),m,182,ink);
    x.font='600 118px ui-monospace,Menlo,Consolas,monospace';const s=ticket?ticket.slice(0,4)+' '+ticket.slice(4):'···· ····';while(x.measureText(s).width>820)x.font=x.font.replace(/(\d+)px/,(_,n)=>(n-4)+'px');press(x,s,m,316,'#1f1a14');press(x,fit(x,w.foot,800,34,22),m,446,'#4a3f30');
    x.save();x.translate(126,PH/2);x.rotate(-Math.PI/2);x.font='600 54px ui-monospace,Menlo,Consolas,monospace';while(x.measureText(s).width>PH-90)x.font=x.font.replace(/(\d+)px/,(_,n)=>(n-3)+'px');press(x,s,0,0,'#1f1a14');x.restore();
    /* línea de corte y dientes del borde */
    x.fillStyle='rgba(90,64,30,.55)';for(let y=12;y<PH;y+=22){x.beginPath();x.arc(252,y,4.2,0,TAU);x.fill()}
    x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(let y=14;y<PH+14;y+=28)for(const X of [0,CW]){x.beginPath();x.arc(X,y,9,0,TAU);x.fill()}x.globalCompositeOperation='source-over';
  }
  let now=null;paint(null);return {c,again:()=>paint(now),busy:()=>false,show(t){now=t;paint(t);return Promise.resolve()},finish(){},destroy(){c.remove()}};
}
export function create(host,kind,o){const a={ruleta:wheel,rasca:scratch,carta:card,sorteo:slip}[kind](host,{random:Math.random,...o});a.c.setAttribute('aria-hidden','true');return a}
