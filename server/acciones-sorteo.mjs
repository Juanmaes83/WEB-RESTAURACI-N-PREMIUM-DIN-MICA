// AR09 · El azar vive en el servidor: aquí y en acciones-juego. La base de datos fija la lista antes y el resultado después.
import {randomInt} from 'node:crypto';
import {elegirPonderado,PONDERADO} from './acciones-juego.mjs';

export const ALGORITMO='fisher-yates-parcial/randomInt/v1';

// Muestra ordenada y uniforme sin reemplazo. `azar` se sustituye únicamente en las pruebas.
export function elegir(ids,unidades,suplentes,azar=randomInt){
  const total=unidades+suplentes;
  if(!Array.isArray(ids)||!Number.isSafeInteger(unidades)||unidades<1||!Number.isSafeInteger(suplentes)||suplentes<0||
    ids.length<total||new Set(ids).size!==ids.length)throw new RangeError('sorteo');
  const bolsa=[...ids];
  for(let i=0;i<total;i++){
    const j=azar(i,bolsa.length);
    [bolsa[i],bolsa[j]]=[bolsa[j],bolsa[i]];
  }
  return {titulares:bolsa.slice(0,unidades),reservas:bolsa.slice(unidades,total)};
}

// Si otra solicitud llega antes, la segunda llamada devuelve su acta y esta selección se descarta.
export async function resolverSorteo(paso){
  const lista=await paso();
  if(!lista.candidatos)return lista;
  if(lista.pesos)return paso({algoritmo:PONDERADO,...elegirPonderado(lista.candidatos,lista.pesos,lista.unidades,lista.suplentes)});
  return paso({algoritmo:ALGORITMO,...elegir(lista.candidatos,lista.unidades,lista.suplentes)});
}
