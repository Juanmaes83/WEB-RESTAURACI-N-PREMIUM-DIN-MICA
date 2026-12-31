/* B55 · Los mensajes de voz en el tocadiscos de la casa. Las piezas, las medidas y el rótulo en curva son los de tocadiscos.js; el sonido lo lleva la página */
const carga=()=>new Promise((ok,no)=>{if(window.RestaurantTocadiscos)return ok();const l=document.createElement('link');l.rel='stylesheet';l.href='./tocadiscos.css';const s=document.createElement('script');s.src='./tocadiscos.js';l.onload=()=>document.head.append(s);s.onload=ok;l.onerror=s.onerror=no;document.head.append(l)});
export async function disco(){
  const calma=matchMedia('(prefers-reduced-motion: reduce)').matches;
  await carga();const {G:{plato:P,brazo:Z},D,ring}=window.RestaurantTocadiscos.piezas,h=(t,c,...k)=>{const n=document.createElement(t);n.className=c;n.append(...k);return n},img=(c,f)=>Object.assign(h('img',c),{alt:'',src:D+f});
  const letra=h('b',''),arco=ring(),galleta=h('div','td-galleta',letra,arco),brazo=h('div','td-brazo'),plato=h('div','td-plato',img('td-base','base.webp'),h('div','td-disco',galleta,h('div','td-luz'),img('td-vinilo','vinilo.webp')),brazo),node=h('div','td vz-plato',plato);node.setAttribute('aria-hidden','true');
  for(const [k,v] of Object.entries({px:P.x,py:P.y,pv:P.vinilo,pg:P.galleta,bx:Z.x,by:Z.y,bw:Z.w,bh:Z.h,ex:Z.ejex,ey:Z.ejey}))plato.style.setProperty('--'+k,v+'%');plato.style.setProperty('--bn',Z.n);
  const giro=calma?null:galleta.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:1800,iterations:Infinity});giro?.pause();
  let ang=0,meta=0,raf=0,ahora=null;
  const pinta=()=>{const k=Math.min(Z.n-1,Math.max(0,Math.round(ang/Z.paso)));brazo.style.backgroundPosition=`${k/(Z.n-1)*100}% 0`;brazo.style.transform=`rotate(${(ang-k*Z.paso).toFixed(3)}deg)`};
  const paso=()=>{raf=0;const d=meta-ang;ang=calma||Math.abs(d)<.05?meta:ang+d*.12;pinta();if(ang!==meta)raf=requestAnimationFrame(paso)},a=x=>{meta=x;raf||=requestAnimationFrame(paso)};
  pinta();
  return {node,pon(q,donde,frase){letra.textContent=[...q][0].toUpperCase();arco.write(q);ahora=donde;if(ahora)ahora.textContent=frase;giro?.play();a(Z.inicio);node.dataset.suena=q},va(p){a(Z.inicio+(Z.fin-Z.inicio)*Math.min(1,p))},para(){giro?.pause();a(0);if(ahora)ahora.textContent='';delete node.dataset.suena}};
}
