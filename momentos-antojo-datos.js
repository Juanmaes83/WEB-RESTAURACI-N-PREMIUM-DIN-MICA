/* Momentos · lote 3 «Antojo» (27/12/2026): cálculos puros, sin pantalla. Se prueban en Node (tests/momentos-antojo-e2e.mjs datos).
   DORMIDO: ver docs/MOMENTOS-LOTE-3.md */
(function(root,make){const api=make();if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosAntojoDatos=api})(typeof self!=='undefined'?self:this,()=>{
  'use strict';
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
  /* precios escritos como en la carta: «9,50 €», «€19», «14». Si no se entiende, no se inventa un total */
  function price(text,n=1){
    const m=String(text??'').trim().match(/^(€\s*)?(\d{1,4})(?:[.,](\d{1,2}))?(\s*€)?$/);if(!m||!Number.isInteger(n)||n<1)return '';
    const cents=(+m[2]*100+ +((m[3]||'').padEnd(2,'0')||0))*n;return `${Math.floor(cents/100)}${cents%100||m[3]?`,${String(cents%100).padStart(2,'0')}`:''} €`;
  }
  /* la croqueta huye del dedo: al otro lado del plato, siempre dentro y nunca a menos de «lejos» de donde se ha tocado.
     Plato: centro 0,0 y radio 1 */
  function dodge(at,finger,turn=0,room=.56,far=.62){
    let a=Math.atan2(at.y-finger.y,at.x-finger.x);if(Math.hypot(at.x-finger.x,at.y-finger.y)<1e-3)a=turn*2.4;
    let best=null;for(let i=0;i<24;i++){const b=a+(i%2?1:-1)*Math.ceil(i/2)*TAU/24+(turn%2?.35:-.35),p={x:Math.cos(b)*room,y:Math.sin(b)*room},d=Math.hypot(p.x-finger.x,p.y-finger.y);if(d>=far)return p;if(!best||d>best.d)best={...p,d}}
    return {x:best.x,y:best.y};
  }
  /* dónde cae cada croqueta de las dos raciones: corona de ocho y cuatro en el centro */
  function pile(n=12,seed=7){
    const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},out=[];
    for(let i=0;i<n;i++){const ring=i<8,k=ring?i/Math.min(8,n):(i-8)/Math.max(1,n-8),a=k*TAU+(ring?0:.5),d=ring?.61:.24;out.push({x:Math.cos(a)*d+(r()-.5)*.05,y:Math.sin(a)*d+(r()-.5)*.05,a:((a*180/Math.PI+90)%180)-90+(r()-.5)*22,k:Math.floor(r()*3)})}
    return out;
  }
  /* solo se enseñan antojos que están en la carta de hoy y no están agotados */
  const onMenu=(items,menu)=>(items||[]).map(i=>{const d=(menu||[]).find(d=>d.id===i.dish);return d&&d.available!==false&&d.name?{...i,...{name:d.name,price:d.price||'',allergens:d.allergens||''}}:null}).filter(Boolean);
  /* contorno del plato: radios repartidos por igual en la vuelta. at(θ) interpola */
  const outline=radii=>t=>{const n=radii.length,x=(((t/TAU)%1)+1)%1*n,i=Math.floor(x)%n,k=x-Math.floor(x);return radii[i]*(1-k)+radii[(i+1)%n]*k};
  /* cuánto se ha «dibujado»: solo avanza mientras se oye; al soltar se queda donde iba */
  const heard=(p,dt,on,secs=3.4)=>on?clamp(p+dt/secs):p;
  /* zoom que se siente constante: el tamaño crece en proporción, no a trozos */
  const zoom=(from,to,k)=>from*Math.pow(to/from,clamp(k));
  return {price,dodge,pile,onMenu,outline,heard,zoom};
});
