// Fuente guionizada por la prueba. Cada página es un dato, un fallo o una función. Nunca hay red.
import {fuentes} from '../../server/acciones-fuentes.mjs';
import {ficticia} from '../../server/acciones-fuente-ficticia.mjs';
globalThis.fetch=()=>{throw Error('La prueba no puede usar la red')};
export function guion(paginas,cambios={}){
  const llamadas=[];
  fuentes.ficticia={...ficticia,...cambios,async leerPagina(x){
    llamadas.push(x);
    const p=paginas[x.cursor??''];
    return typeof p==='function'?p(x):p;
  }};
  return llamadas;
}
export const restaurar=()=>{fuentes.ficticia=ficticia};
export const comentario=(n,extra={})=>({commentId:'k'+n,authorId:'persona-'+n,alias:'alias.'+n,text:'Cena',occurredAt:`2025-02-01T00:${String(n%60).padStart(2,'0')}:00Z`,reply:false,...extra});
export const pagina=(ns,siguiente=null,extra={})=>({filas:ns.map(n=>typeof n==='object'?n:comentario(n)),siguiente,completa:siguiente===null,errores:[],...extra});
export const reglas={palabra:'cena',menciones:0,respuestas:false,excluir:[]};
