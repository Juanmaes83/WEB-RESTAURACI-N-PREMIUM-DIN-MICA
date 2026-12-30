/* C5 · El dibujo de la tarjeta de sellos (29/12/2026): cartulina, huecos hundidos y tinta de tampón, todo dibujado aquí, sin fotos.
   create(caja,{accent,brand}) → {draw(estado), stamp(estado), destroy(), busy()}. Es decorativo: los datos van escritos aparte. */
export const W=1200,H=760;
const canvas=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})]};
/* azar repetible: la misma tarjeta sale siempre igual */
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let font=null;
export const letters=()=>font??=new FontFace('Playfair Sellos','url('+new URL('./assets/fuentes/playfair-display-600.woff2',import.meta.url)+')',{weight:'600'}).load().then(f=>{document.fonts.add(f)},()=>{});
const SERIF='"Playfair Sellos","Playfair Display",Georgia,serif';

/* la tinta tiene que leerse sobre cartulina clara: un color pálido se oscurece hasta que contraste */
export function inkOf(hex){
  let c=/^#[0-9a-f]{6}$/i.test(hex||'')?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):[138,36,51];
  const lum=v=>{const [r,g,b]=v.map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
  for(let i=0;i<40&&lum(c)>.11;i++)c=c.map(x=>x*.93);return c.map(Math.round);
}
export const grid=goal=>{const cols=Math.ceil(goal/2);return Array.from({length:goal},(_,i)=>{const row=i<cols?0:1,inRow=row?goal-cols:cols,k=row?i-cols:i,step=Math.min(208,(W-150)/cols);return {x:W/2+(k-(inRow-1)/2)*step,y:row?592:398,r:Math.min(84,step*.43)}})};

let paperCache=null;
function paper(){
  if(paperCache)return paperCache;const [c,x]=canvas(),R=rnd(7),id=x.createImageData(W,H),d=id.data,big=Float32Array.from({length:61*39},()=>R()-.5);
  const soft=(px,py)=>{const u=px/20,v=py/20,i=u|0,j=v|0,a=u-i,b=v-j,g=(m,n)=>big[(n%39)*61+m%61];return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
  for(let y=0,k=0;y<H;y++)for(let i=0;i<W;i++,k+=4){const v=(R()-.5)*13+soft(i,y)*11-((i/W+y/H)*7);d[k]=240+v;d[k+1]=229+v;d[k+2]=207+v*1.1;d[k+3]=255}
  x.putImageData(id,0,0);
  /* fibras de la pasta de papel */
  for(let i=0;i<520;i++){const a=R()*6.283,l=8+R()*26,px=R()*W,py=R()*H;x.strokeStyle=R()<.5?`rgba(120,92,58,${.05+R()*.09})`:`rgba(255,252,240,${.1+R()*.16})`;x.lineWidth=.6+R()*.9;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*l*.5+R()*6,py+Math.sin(a)*l*.5+R()*6,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
  return paperCache=c;
}
function fit(x,s,max,size,min,weight=600){do{x.font=`${weight} ${size}px ${SERIF}`}while(x.measureText(s).width>max&&(size-=2)>min);while(s.length>1&&x.measureText(s).width>max)s=s.slice(0,-2).trim()+'…';return s}
/* imprenta: la letra hunde un poco la cartulina y deja un filo de luz debajo */
const press=(x,s,X,Y,ink)=>{x.fillStyle='rgba(255,253,244,.85)';x.fillText(s,X,Y+2.5);x.fillStyle=ink;x.fillText(s,X,Y)};
function hole(x,{x:X,y:Y,r},label,ink,last){
  x.save();x.beginPath();x.arc(X,Y,r,0,7);x.clip();
  const g=x.createLinearGradient(X-r,Y-r,X+r,Y+r);g.addColorStop(0,'rgba(96,68,34,.20)');g.addColorStop(.55,'rgba(150,118,74,.05)');g.addColorStop(1,'rgba(255,252,240,.30)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);
  x.shadowColor='rgba(70,45,18,.55)';x.shadowBlur=12;x.shadowOffsetX=5;x.shadowOffsetY=6;x.strokeStyle='rgba(120,90,52,.5)';x.lineWidth=7;x.beginPath();x.arc(X,Y,r+4,0,7);x.stroke();x.restore();
  x.lineWidth=2;x.strokeStyle='rgba(255,253,244,.9)';x.beginPath();x.arc(X+1.5,Y+2,r+1,.1,1.6);x.stroke();
  x.textAlign='center';x.textBaseline='middle';x.globalAlpha=last?.42:.34;
  if(last){star(x,X,Y-r*.02,r*.52,ink)}else{x.font=`600 ${r*.46}px ${SERIF}`;x.fillStyle=ink;x.fillText(label,X,Y+r*.03)}
  x.globalAlpha=1;x.textBaseline='alphabetic';
}
function star(x,X,Y,r,fill){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.44:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.fillStyle=fill;x.fill()}
/* la huella de un tampón de goma: aro doble, el nombre alrededor y la inicial; la tinta no llega igual a todas partes */
function mark(i,brand,rgb,r,last){
  const S=Math.ceil(r*2.7),[c,x]=canvas(S,S),m=S/2,R=rnd(101+i*17),ink=`rgb(${rgb})`,q=r*.97;
  x.translate(m,m);x.strokeStyle=x.fillStyle=ink;x.lineWidth=r*.075;x.beginPath();x.arc(0,0,q,0,7);x.stroke();x.lineWidth=r*.028;x.beginPath();x.arc(0,0,q*.87,0,7);x.stroke();x.beginPath();x.arc(0,0,q*.57,0,7);x.stroke();
  const word=(brand||'').toUpperCase().slice(0,22),ring=word?word+' · ':'· ';let s=ring;x.font=`600 ${r*.2}px ${SERIF}`;x.textAlign='center';x.textBaseline='middle';
  const need=2*Math.PI*q*.72;while(x.measureText(s+ring).width<need*.98&&s.length<120)s+=ring;const chars=[...s],full=chars.reduce((a,ch)=>a+x.measureText(ch).width,0),k=need/full;let a=-Math.PI/2;
  for(const ch of chars){const w=x.measureText(ch).width*k/(q*.72);a+=w/2;x.save();x.rotate(a+Math.PI/2);x.scale(Math.min(1,k),1);x.fillText(ch,0,-q*.72);x.restore();a+=w/2}
  if(last)star(x,0,0,q*.4,ink);else{x.font=`600 ${r*.72}px ${SERIF}`;x.fillText([...(brand||'★')][0].toUpperCase(),0,r*.03)}
  /* falta tinta en motas y por un lado, y se acumula en el borde */
  const id=x.getImageData(0,0,S,S),d=id.data,side=R()*6.283,N=Math.ceil(S/7)+2,blot=Float32Array.from({length:N*N},R);
  for(let y=0,p=3;y<S;y++)for(let z=0;z<S;z++,p+=4){if(!d[p])continue;const u=z/7,v=y/7,I=u|0,J=v|0,fa=u-I,fb=v-J,n=(blot[J*N+I]*(1-fa)+blot[J*N+I+1]*fa)*(1-fb)+(blot[(J+1)*N+I]*(1-fa)+blot[(J+1)*N+I+1]*fa)*fb;
    const away=(Math.cos(side)*(z-m)+Math.sin(side)*(y-m))/r;let t=.94-Math.max(0,away)*.26-Math.max(0,n-.6)*1.25-(R()<.07?.45:0)-R()*.1;d[p]*=Math.max(.05,Math.min(1,t))}
  x.setTransform(1,0,0,1,0,0);x.putImageData(id,0,0);return {c,turn:(R()-.5)*.5,dx:(R()-.5)*r*.13,dy:(R()-.5)*r*.13};
}
export function create(host,{accent,brand,prize=()=>''}){
  const [c,x]=canvas(),rgb=inkOf(accent),ink=`rgb(${rgb})`;c.setAttribute('aria-hidden','true');host.replaceChildren(c);let S=null,raf=0,dead=false,marks=new Map(),base=null,key='';
  const markOf=(i,r,last)=>{const k=i+':'+Math.round(r)+last;if(!marks.has(k))marks.set(k,mark(i,brand,rgb,r,last));return marks.get(k)};
  function blank(){
    const k=JSON.stringify([S.goal,prize()]);if(base&&key===k)return base;key=k;const [b,y]=canvas();y.drawImage(paper(),0,0);
    y.strokeStyle=ink;y.globalAlpha=.75;y.lineWidth=3;y.strokeRect(34,34,W-68,H-68);y.lineWidth=1.2;y.strokeRect(44,44,W-88,H-88);y.globalAlpha=1;
    y.textAlign='center';press(y,fit(y,brand||'',W-200,86,40),W/2,150,ink);press(y,fit(y,prize(),W-200,46,28),W/2,232,'rgb(74,56,38)');
    grid(S.goal).forEach((p,i)=>hole(y,p,String(i+1),ink,i===S.goal-1));return base=b;
  }
  function print(i,{scale=1,alpha=1}={}){const p=grid(S.goal)[i],m=markOf(i,p.r,i===S.goal-1);x.save();x.globalCompositeOperation='multiply';x.globalAlpha=alpha;x.translate(p.x+m.dx,p.y+m.dy);x.rotate(m.turn);x.scale(scale,scale);x.drawImage(m.c,-m.c.width/2,-m.c.height/2);x.restore();return p}
  function draw(state,upto=state.filled){S=state;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.drawImage(blank(),0,0);for(let i=0;i<upto;i++)print(i)}
  const stop=()=>{cancelAnimationFrame(raf);raf=0};
  return {
    draw(state){if(dead)return;stop();draw(state)},
    /* un sello que cae: baja la sombra del tampón, golpea y al levantarse queda la tinta */
    stamp(state){
      if(dead)return Promise.resolve();stop();S=state;const i=state.filled-1;if(i<0||matchMedia('(prefers-reduced-motion: reduce)').matches){draw(state);return Promise.resolve()}
      let t=0,last=0;return new Promise(done=>{const step=now=>{
        /* si la página se queda parada, la animación espera: nunca se la salta */
        t+=last?Math.min(40,now-last):0;last=now;draw(state,i);const p=grid(state.goal)[i],down=Math.min(1,t/260),hit=t>=260,up=Math.max(0,Math.min(1,(t-400)/320));
        if(hit){const k=up?1:1+.035*Math.sin((t-260)/140*Math.PI);print(i,{scale:k})}
        const h=hit?up:1-down*down;if(h<1||!hit){x.save();x.globalAlpha=.62*(1-h*.8)*(up?1-up:1);const sx=p.x+14+h*120,sy=p.y+18+h*96,far=p.r*(1.12+h*.75),g=x.createRadialGradient(sx,sy,p.r*(.86-h*.55),sx,sy,far);g.addColorStop(0,'#1b0f05');g.addColorStop(1,'rgba(27,15,5,0)');x.fillStyle=g;x.beginPath();x.arc(sx,sy,far,0,7);x.fill();x.restore()}
        host.style.transform=hit&&!up?`translateY(${2.5*Math.sin((t-260)/140*Math.PI)}px)`:'';
        if(t<720)raf=requestAnimationFrame(step);else{raf=0;host.style.transform='';draw(state);done()}};raf=requestAnimationFrame(step)});
    },
    busy:()=>raf!==0,destroy(){dead=true;stop();host.replaceChildren();marks.clear();base=null}
  };
}
/* la misma cartulina y la misma imprenta para los juegos del club (juegos-dibujo.mjs) */
export {canvas,rnd,paper,fit,press,SERIF};
