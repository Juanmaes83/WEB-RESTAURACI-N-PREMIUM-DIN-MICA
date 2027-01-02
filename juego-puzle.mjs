/* Lote E · el puzle: una foto de la carta cortada en piezas con sus lengüetas. Se arrastra, se toca (pieza y hueco) o se juega con el teclado. */
import {h,photo,plate} from './sala-api.mjs';
const table='assets/biblioteca/momentos-volver/barra-pase.webp';
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* un lado de la pieza: recto en el borde, con cabeza redonda dentro */
function side(p,x0,y0,x1,y1,k){
  if(!k){p.lineTo(x1,y1);return}const dx=x1-x0,dy=y1-y0,P=(a,b)=>[x0+dx*a-dy*b*k,y0+dy*a+dx*b*k],c=(a,b,d)=>p.bezierCurveTo(...P(...a),...P(...b),...P(...d));
  c([.18,.02],[.36,.06],[.38,.0]);c([.40,-.06],[.33,-.10],[.33,-.165]);c([.33,-.27],[.67,-.27],[.67,-.165]);c([.67,-.10],[.60,-.06],[.62,0]);c([.64,.06],[.82,.02],[1,0]);
}
export async function play(box,{dishes,t,nameOf,calm,say,closed}){
  let N=3,order=shuffle([...dishes]),turn=-1,dish=null,pieces=[],held=null,cur=[0,0],done=0,S=0,art=null,dead=false;
  const board=h('div',{class:'jp-marco'}),lay=h('div',{class:'jp-mesa'},board),again=h('button',{type:'button',class:'je-b je-lleno',onclick:()=>deal()}),big=h('button',{type:'button',class:'je-b',onclick:()=>{N=N===3?4:3;deal(true)}}),hint=h('p',{class:'je-nota'}),cap=h('p',{class:'jp-plato',hidden:true});box.classList.add('jp');box.append(lay,cap,h('div',{class:'je-fila'},again,big),hint);
  const words=()=>{again.textContent=t('Otro plato');big.textContent=t(N===3?'Con 16 piezas':'Con 9 piezas');hint.textContent=t('Arrastra cada pieza a su sitio. También puedes tocar una pieza y después su hueco, o usar Intro y las flechas.');pieces.forEach(p=>p.n.setAttribute('aria-label',t('Pieza {n}',{n:p.show})));if(dish){lay.setAttribute('aria-label',t('Puzle de {p}',{p:nameOf(dish)}));cap.replaceChildren(h('b',{},nameOf(dish)),' ',dish.price||'')}};
  async function picture(d){const c=document.createElement('canvas');c.width=c.height=960;const g=c.getContext('2d'),[p,b]=await Promise.all([photo(d.image),photo(table).catch(()=>null)]);if(b){const i=b.img;g.drawImage(i,0,0,i.naturalHeight,i.naturalHeight,0,0,960,960)}else{g.fillStyle='#24262a';g.fillRect(0,0,960,960)}
    if(p.cut)g.drawImage(plate(p,960),-40,-40,1040,1040);else{const i=p.img,k=960/Math.min(i.naturalWidth,i.naturalHeight);g.drawImage(i,(960-i.naturalWidth*k)/2,(960-i.naturalHeight*k)/2,i.naturalWidth*k,i.naturalHeight*k)}return c}
  function cut(r,c,E){
    const w=960/N,m=w*.3,k=document.createElement('canvas');k.width=k.height=Math.ceil(w+m*2);const g=k.getContext('2d'),p=new Path2D(),a=m,b=m+w;p.moveTo(a,a);side(p,a,a,b,a,E.h[r][c]);side(p,b,a,b,b,-E.v[r][c+1]);side(p,b,b,a,b,-E.h[r+1][c]);side(p,a,b,a,a,E.v[r][c]);p.closePath();
    g.save();g.clip(p);g.drawImage(art,m-c*w,m-r*w);
    /* canto del cartón: luz arriba a la izquierda, sombra abajo a la derecha */
    g.lineJoin='round';for(const [dx,dy,col,l] of [[1.6,1.6,'rgba(255,255,255,.5)',3.4],[-1.8,-1.8,'rgba(0,0,0,.55)',4]]){g.save();g.translate(dx,dy);g.strokeStyle=col;g.lineWidth=l;g.stroke(p);g.restore()}g.restore();g.strokeStyle='rgba(20,14,8,.55)';g.lineWidth=1.2;g.stroke(p);return k;
  }
  /* encima de las demás, sin moverla de sitio en la página: si se mueve, el navegador suelta el dedo y el foco */
  let top=1;const up1=p=>{p.n.style.zIndex=++top};
  const cell=()=>S/N,put=p=>{const w=cell(),m=w*.3,s=w+m*2;p.n.style.width=p.n.style.height=s+'px';p.n.style.transform=`translate(${p.x-m}px,${p.y-m}px) rotate(${p.a}deg)`};
  function place(){ /* tamaño del marco y reparto de las piezas sueltas */
    const W=lay.clientWidth,wide=W>640,H=wide?Math.min(560,Math.max(320,innerHeight-300)):0;S=wide?Math.min(H,W*.56):Math.min(W-16,Math.max(220,innerHeight*.37));board.style.width=board.style.height=S+'px';lay.style.height=(wide||done===N*N?S+16:S+16+S/N*(N>3?3.1:2.55))+'px';board.style.left=(wide?8:(W-S)/2)+'px';board.style.setProperty('--n',N);
    const w=cell(),bx=wide?8:(W-S)/2,by=8,X0=wide?S+w*.45:w*.1,X1=W-w*1.2,Y0=wide?w*.28:S+w*.36,Y1=lay.clientHeight-w*1.32;
    pieces.forEach(p=>{p.hx=bx+p.c*w;p.hy=by+p.r*w;if(p.ok){p.x=p.hx;p.y=p.hy;p.a=0}else if(p!==held){/* la que se lleva en la mano se queda donde está */p.x=X0+(X1-X0)*p.u;p.y=Y0+Math.max(0,Y1-Y0)*p.v}put(p)});
  }
  const ghost=()=>{board.dataset.r=cur[0];board.dataset.c=cur[1];board.style.setProperty('--r',cur[0]);board.style.setProperty('--c',cur[1])};
  function take(p,key){if(held)held.n.dataset.en='0';held=p;if(p){p.n.dataset.en='1';p.a=0;put(p);up1(p);if(key){p.n.focus();cur=[0,0];ghost();say(t('Pieza {n} cogida. Muévela con las flechas y suéltala con Intro.',{n:p.show}))}}board.dataset.apunta=p&&key?'1':'0'}
  function fit(p){
    p.ok=true;p.x=p.hx;p.y=p.hy;p.a=0;p.n.dataset.ok='1';p.n.disabled=true;put(p);p.n.style.zIndex=1;done++;held=null;p.n.dataset.en='0';board.dataset.apunta='0';
    if(done<N*N){say(t('Encaja. Quedan {n}.',{n:N*N-done}));const q=pieces.find(x=>!x.ok);if(document.activeElement===document.body||document.activeElement===p.n)q?.n.focus({preventScroll:true})}
    else{lay.dataset.hecho='1';place();cap.hidden=false;say(t('¡Hecho! {p}. Está en la carta.',{p:nameOf(dish)}));again.focus({preventScroll:true})}
  }
  const miss=p=>{say(t('Ahí no encaja.'));if(!calm)p.n.animate([{translate:'0'},{translate:'-7px'},{translate:'6px'},{translate:'0'}],240)};
  function wire(p){
    let d=null;p.n.addEventListener('pointerdown',e=>{if(p.ok)return;e.preventDefault();p.n.setPointerCapture(e.pointerId);d={x:e.clientX-p.x,y:e.clientY-p.y,sx:e.clientX,sy:e.clientY,moved:false};p.n.focus({preventScroll:true});up1(p)});
    p.n.addEventListener('pointermove',e=>{if(!d)return;if(!d.moved&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<6)return;if(!d.moved){d.moved=true;take(p)}const w=cell();p.x=Math.max(-w*.2,Math.min(lay.clientWidth-w*.8,e.clientX-d.x));p.y=Math.max(-w*.2,Math.min(lay.clientHeight-w*.8,e.clientY-d.y));put(p)});
    const up=()=>{if(!d)return;const m=d.moved;d=null;if(!m){take(held===p?null:p);if(held)say(t('Pieza {n}. Toca su hueco en el marco.',{n:p.show}));return}take(null);const w=cell();if(Math.hypot(p.x-p.hx,p.y-p.hy)<w*.34)fit(p);else{p.u=Math.min(1,Math.max(0,p.u))}};p.n.addEventListener('pointerup',up);p.n.addEventListener('pointercancel',()=>{d=null;take(null)});
    p.n.addEventListener('keydown',e=>{
      if(p.ok)return;const k=e.key;if(k==='Enter'||k===' '){e.preventDefault();if(held!==p)return take(p,true);if(cur[0]===p.r&&cur[1]===p.c)return fit(p);miss(p);return}
      if(held===p&&k==='Escape'){e.preventDefault();e.stopPropagation();take(null);place();say(t('Pieza {n} devuelta.',{n:p.show}));return}
      const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];if(!m||held!==p)return;e.preventDefault();cur=[Math.min(N-1,Math.max(0,cur[0]+m[0])),Math.min(N-1,Math.max(0,cur[1]+m[1]))];ghost();const w=cell();p.x=p.hx+(cur[1]-p.c)*w+w*.06;p.y=p.hy+(cur[0]-p.r)*w-w*.08;put(p);say(t('Fila {f}, columna {c}',{f:cur[0]+1,c:cur[1]+1}));
    });
  }
  board.addEventListener('click',e=>{if(!held)return;const r=board.getBoundingClientRect(),w=cell(),c=Math.floor((e.clientX-r.left)/w),q=Math.floor((e.clientY-r.top)/w),p=held;if(p.r===q&&p.c===c)fit(p);else miss(p)});
  async function deal(same=false){
    if(!same||!dish){turn=(turn+1)%order.length;dish=order[turn]}pieces.forEach(p=>p.n.remove());pieces=[];held=null;done=0;lay.dataset.hecho='0';cap.hidden=true;say('');try{art=await picture(dish)}catch{if(order.length>1){order.splice(turn,1);turn--;return deal()}throw new Error('foto')}if(dead||closed())return;
    const R=()=>Math.random()<.5?1:-1,E={h:Array.from({length:N+1},(_,r)=>Array.from({length:N},()=>r===0||r===N?0:R())),v:Array.from({length:N},()=>Array.from({length:N+1},(_,c)=>c===0||c===N?0:R()))};
    const slots=shuffle(Array.from({length:N*N},(_,i)=>i)),cols=Math.ceil(Math.sqrt(N*N*(lay.clientWidth>640?.9:2.2))),rows=Math.ceil(N*N/cols);
    for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N,s=slots[i],n=h('button',{type:'button',class:'jp-pieza'},cut(r,c,E)),p={r,c,n,ok:false,show:s+1,u:Math.min(1,Math.max(0,(s%cols)/Math.max(1,cols-1)+(Math.random()-.5)*.08)),v:Math.min(1,Math.max(0,Math.floor(s/cols)/Math.max(1,rows-1)+(Math.random()-.5)*.1)),a:calm?0:(Math.random()-.5)*22,x:0,y:0};pieces.push(p);wire(p)}
    [...pieces].sort((a,b)=>a.show-b.show).forEach(p=>lay.append(p.n));words();place();
  }
  const ro=new ResizeObserver(()=>pieces.length&&place());await deal();ro.observe(lay);
  return {words,stop(){dead=true;ro.disconnect()},state:()=>({n:N,done,dish:dish?.id,pieces:pieces.map(p=>({r:p.r,c:p.c,ok:p.ok,x:p.x,y:p.y,hx:p.hx,hy:p.hy,show:p.show}))})};
}
