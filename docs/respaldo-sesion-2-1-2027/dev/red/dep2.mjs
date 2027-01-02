import {abre,F,fin} from './base.mjs';
const p=await abre();await p.evaluate(()=>RestaurantStudioOrden.va('redes'));await p.waitForSelector('#studio .prs table');
console.log(await p.evaluate(async()=>{const R=PublicarRedes,b=await (await fetch('assets/biblioteca/postres/tarta-queso.webp')).blob(),out=[];
for(const [k,v] of [['file',new File([b],'a.webp',{type:b.type})],['blob',new Blob([b],{type:b.type})],['fetch',b],['bytes',new Blob([await b.arrayBuffer()],{type:b.type})]]){await R.guardaArchivo(k,v);const x=await R.archivo(k);let r;try{r=(await x.arrayBuffer()).byteLength}catch(e){r=e.name+' '+e.message}out.push([k,v.size,x.constructor.name,x.size,x.type,r])}return out}));await fin();
