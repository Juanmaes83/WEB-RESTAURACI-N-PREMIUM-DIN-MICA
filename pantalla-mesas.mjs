/* B53 · El plano de las mesas en la tele de la fiesta: cada mesa, vista desde arriba, con su nombre y sus sillas. Nunca quién se sienta.
   Va por grupos de ocho, para que se lea de lejos. No es la posición real en la sala: el plano del Studio no la guarda. Ver docs/SALA-Y-ESPERA.md */
import {h} from './sala-api.mjs';
import {VENUES} from './commerce/fiesta.mjs';
const I=window.RestaurantIdiomas,t=I.t,G='./assets/biblioteca/momentos-horas-grupos/';
export const GRUPO=8;
I.add({'Busca tu mesa':'Find your table','¿Cuál es la tuya? Míralo en el móvil':'Which one is yours? Look on your phone','El plano es orientativo.':'The plan is only a guide.','Mesas {a} a {b} de {n}':'Tables {a} to {b} of {n}','Mesa {b} de {n}':'Table {b} of {n}','{n} mesas':'{n} tables','1 mesa':'1 table','Parar':'Pause','Seguir':'Resume','Pasar':'Next','Mesas':'Tables'});
/* todo en centésimas del ancho de la mesa; las sillas, en círculo o a los dos lados largos */
function una(m){
  const larga=m.shape==='long',n=m.seats,l=[],por=Math.ceil(n/2),ancho=larga?Math.max(34,Math.min(78,por*9)):46,paso=ancho/por,t1=larga?Math.min(14,paso*1.05):Math.min(16,182/n),s1=larga?Math.min(9,paso*.86):Math.min(11,104/n);
  for(let i=0;i<n;i++){if(larga){const abajo=i%2,fila=abajo?Math.floor(n/2):por,x=50+(Math.floor(i/2)-(fila-1)/2)*(ancho/fila);l.push([x,abajo?52.5:19.5,x,abajo?43.5:28.5,abajo?0:180])}
    else{const a=2*Math.PI*i/n,s=Math.sin(a),c=-Math.cos(a);l.push([50+s*29,36+c*29,50+s*16.5,36+c*16.5,360*i/n+180])}}
  const pon=(src,x,y,w,a,k)=>h('img',{src:G+src,alt:'',class:k,style:`left:${x.toFixed(2)}%;top:${(y/.72).toFixed(2)}%;width:${w.toFixed(2)}%;--g:${a.toFixed(1)}deg`});
  return h('li',{class:'pm-mesa'+(larga?' larga':'')},h('div',{class:'pm-plano','aria-hidden':'true'},l.map(([x,y,,,a])=>pon('cenital-silla.webp',x,y,t1,a,'pm-silla')),h('span',{class:'pm-tela'+(larga?' larga':''),style:`width:${ancho+(larga?6:0)}%`}),l.map(([,,x,y,a])=>pon('cenital-servicio.webp',x,y,s1,a,'')),pon('cenital-vela-encendida.webp',50,36,larga?8:12,0,'pm-vela')),h('b',{class:m.name.length>22?'muy':m.name.length>12?'largo':null},m.name));
}
export const grupos=l=>Math.ceil(l.length/GRUPO);
export function mapa(d,pie){
  const lista=h('ul',{class:'pm-lista'}),cual=h('p',{class:'pm-cual'}),suelo=(VENUES[d.look]||VENUES.comedor).floor;let va=-1;
  const nodo=h('section',{class:'pm',style:`--suelo:url("./${suelo}")`},lista,h('div',{class:'pl-lado'},h('p',{class:'pl-casa'},d.house),h('div',{class:'pm-dice'},h('h2',{},t('Busca tu mesa')),cual,h('p',{class:'pm-nota'},t('El plano es orientativo.'))),pie));
  /* la mayor mesa que cabe: se prueban todas las columnas */
  const mide=()=>{const n=lista.children.length,e=getComputedStyle(lista),w=lista.clientWidth-parseFloat(e.paddingLeft)*2,a=lista.clientHeight-parseFloat(e.paddingTop)*2;if(!n||w<=0)return;let mejor=[0,1];for(let c=1;c<=n;c++){const f=Math.ceil(n/c),k=Math.min(w/c/104,a/f/106);if(k>mejor[0])mejor=[k,c]}lista.style.setProperty('--cols',mejor[1]);lista.style.setProperty('--c',Math.min(mejor[0],6.4).toFixed(3)+'px')};
  const ro=new ResizeObserver(mide);ro.observe(lista);
  return {nodo,mide,quita:()=>ro.disconnect(),pon(i){const l=d.mesas,a=i*GRUPO,g=l.slice(a,a+GRUPO);if(i!==va){va=i;lista.replaceChildren(...g.map(una));lista.dataset.n=g.length}
    cual.textContent=l.length<=GRUPO?t(l.length===1?'1 mesa':'{n} mesas',{n:l.length}):t(g.length===1?'Mesa {b} de {n}':'Mesas {a} a {b} de {n}',{a:a+1,b:a+g.length,n:l.length});mide()}};
}
