// AR15 · Tres modos separados de sorteo. Las respuestas correctas y las existencias no salen a la página pública.
export const instantaneos=['ruleta','rasca'];
export const esInstantaneo=a=>instantaneos.includes(a?.juego?.modo);
const LIMITE={preguntas:5,opciones:4,premios:6,jugadas:10000};
const texto=(x,n)=>typeof x==='string'&&x.trim()&&x.trim().length<=n?x.trim():null;
const entero=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;

export function validarJuego(j){
  if(j==null)return {};
  if(typeof j!=='object'||Array.isArray(j))return null;
  const {modo}=j;
  if(modo==='ponderado')return {juego:{modo}};
  if(modo==='cuestionario'){
    if(!Array.isArray(j.preguntas)||!entero(j.preguntas.length,1,LIMITE.preguntas)||!entero(j.minimo,1,j.preguntas.length))return null;
    const preguntas=j.preguntas.map(p=>({texto:texto(p?.texto,200),opciones:Array.isArray(p?.opciones)?p.opciones.map(o=>texto(o,120)):[],correcta:p?.correcta}));
    if(preguntas.some(p=>!p.texto||!entero(p.opciones.length,2,LIMITE.opciones)||p.opciones.includes(null)||
      new Set(p.opciones).size!==p.opciones.length||!entero(p.correcta,0,p.opciones.length-1)))return null;
    return {juego:{modo,preguntas,minimo:j.minimo}};
  }
  if(!instantaneos.includes(modo)||!entero(j.jugadas,1,LIMITE.jugadas)||!Array.isArray(j.premios)||!entero(j.premios.length,1,LIMITE.premios))return null;
  const premios=j.premios.map(p=>({nombre:texto(p?.nombre,80),unidades:p?.unidades})),unidades=premios.reduce((n,p)=>n+p.unidades,0);
  if(premios.some(p=>!p.nombre||!entero(p.unidades,1,1000))||new Set(premios.map(p=>p.nombre)).size!==premios.length||unidades>Math.min(1000,j.jugadas))return null;
  // Las bases muestran el conjunto. Cada premio conserva su propio nombre al entregarse.
  return {juego:{modo,jugadas:j.jugadas,premios},unidades,suplentes:0,premio:premios.map(p=>p.unidades+' × '+p.nombre).join(' · ').slice(0,240)};
}
export function juegoPublico(j){
  if(j.modo==='cuestionario')return {modo:j.modo,minimo:j.minimo,preguntas:j.preguntas.map(({texto,opciones})=>({texto,opciones}))};
  return j.modo==='ponderado'?{modo:j.modo}:{modo:j.modo,jugadas:j.jugadas,premios:j.premios};
}
export const respuestasValidas=(j,r)=>Array.isArray(r)&&r.length===j.preguntas.length&&r.every((x,i)=>entero(x,0,j.preguntas[i].opciones.length-1));
