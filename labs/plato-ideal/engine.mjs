// El orden de la casa desempata. Sabor pesa más que los dos criterios restantes.
const pairs=[['sweet','salty'],['hot','cold'],['light','rich']];
export function rank(menu,answers){
 return menu.filter(d=>d.available!==false).map(dish=>{
   const tags=Array.isArray(dish.tags)?dish.tags:[];
   const flags=answers.map((answer,i)=>answer==='any'?'any':tags.includes(answer)?'yes':
     pairs[i].some(tag=>tags.includes(tag))?'no':'unknown');
   const score=flags.reduce((s,f)=>s*3+({yes:2,any:2,no:1,unknown:0})[f],0);
   return {dish,flags,score,known:tags.some(tag=>pairs.flat().includes(tag))};
 }).sort((a,b)=>Number(b.known)-Number(a.known)||b.score-a.score).slice(0,3);
}
