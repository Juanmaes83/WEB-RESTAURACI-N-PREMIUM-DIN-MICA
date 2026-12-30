// AR11 · Jurado y criterios de un concurso. Notas enteras de 0 a 10 y pesos que suman 10.
const persona=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export const NOTA=10,PESOS=10;
export const limites={criterios:5,miembros:9,motivo:500};

export function validarJurado(jurado,activar){
  if(jurado==null)return activar?null:{criterios:[],miembros:[]};
  if(typeof jurado!=='object'||!Array.isArray(jurado.criterios)||!Array.isArray(jurado.miembros))return null;
  const criterios=[];
  for(const c of jurado.criterios){
    const nombre=typeof c?.nombre==='string'?c.nombre.trim():'';
    if(!nombre||nombre.length>60||nombre.includes('@')||!Number.isInteger(c.peso)||c.peso<1||c.peso>PESOS)return null;
    criterios.push({nombre,peso:c.peso});
  }
  const miembros=[...new Set(jurado.miembros)].sort();
  if(criterios.length>limites.criterios||miembros.length>limites.miembros||miembros.some(m=>typeof m!=='string'||!persona.test(m)))return null;
  if(new Set(criterios.map(c=>c.nombre.toLowerCase())).size!==criterios.length)return null;
  if(activar&&(!miembros.length||criterios.reduce((n,c)=>n+c.peso,0)!==PESOS))return null;
  return {criterios,miembros};
}
export function validarVoto({entrada,notas,motivo}={}){
  const texto=typeof motivo==='string'?motivo.trim():'';
  if(typeof entrada!=='string'||!persona.test(entrada)||!Array.isArray(notas)||!notas.length||notas.length>limites.criterios||
    notas.some(n=>!Number.isInteger(n)||n<0||n>NOTA)||!texto||texto.length>limites.motivo||texto.includes('\0'))return null;
  return {entrada,notas,motivo:texto};
}
// El fallo compara `puntos`, siempre entero. Esta media solo se enseña.
export const media=(puntos,jurados)=>puntos/(PESOS*jurados);
