/* E5 · Las fotos que esperan cobertura, guardadas en este móvil. Si el navegador no deja guardar, esperan en memoria mientras la página siga abierta */
const T='fotos';let base,mem=new Map();
const abre=()=>base??=new Promise((ok,no)=>{const r=indexedDB.open('fs-camara',1);r.onupgradeneeded=()=>r.result.createObjectStore(T,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const haz=async(modo,fn)=>{const d=await abre();return new Promise((ok,no)=>{const x=d.transaction(T,modo),r=fn(x.objectStore(T));x.oncomplete=()=>ok(r.result);x.onerror=x.onabort=()=>no(x.error)})};
export async function mete(x){try{await haz('readwrite',s=>s.put(x))}catch{mem.set(x.id,x)}}
export async function quita(id){mem.delete(id);try{await haz('readwrite',s=>s.delete(id))}catch{}}
/* lo de otras fiestas se borra a los siete días: ya no se puede mandar */
export async function todas(fiesta){let l=[];try{l=await haz('readonly',s=>s.getAll())}catch{}for(const x of l)if(Date.now()-x.at>7*864e5)quita(x.id);return [...l.filter(x=>Date.now()-x.at<=7*864e5),...mem.values()].filter(x=>x.fiesta===fiesta).sort((a,b)=>a.at-b.at)}
