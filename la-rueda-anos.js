/* F5 · La rueda de los años: las cuentas (lote F, 28/12/2026). Puro, sin página.
   El año sale SOLO de lo que el local escribió en la fecha del recuerdo. Si ahí no hay un año claro, el recuerdo va a «Sin año», con su texto tal cual:
   «años 90», «década de 1990», «12/3/87» o una fecha vacía no se convierten en un año. */
(function(root){
  'use strict';
  const NOW=()=>new Date().getFullYear();
  function yearOf(date,now=NOW()){
    const s=String(date??'').normalize('NFC');if(/d[eé]cadas?|\ba[nñ]os\b|\bdecade|\bsiglo|\bcentury/i.test(s))return null;
    const y=[...s.matchAll(/(?<![\d.,])(1[89]\d\d|20\d\d)(?![\d]|[.,]\d|s\b|['’]s)/g)].map(m=>+m[1]).filter(v=>v<=now);
    return y.length?y[0]:null;
  }
  /* orden de la rueda: de más antiguo a más nuevo; dentro del año, como los ordenó el local; los que no tienen año, al final */
  function wheel(items,now){
    const list=(items||[]).map((item,i)=>({item,i,year:yearOf(item.date,now)}));
    const order=[...list].sort((a,b)=>(a.year??1e9)-(b.year??1e9)||a.i-b.i),years=[];
    order.forEach((e,at)=>{let g=years.at(-1);if(!g||g.year!==e.year){g={year:e.year,decade:e.year==null?null:Math.floor(e.year/10)*10,at,count:0};years.push(g)}g.count++;e.at=at;e.first=g.at===at});
    const decades=[];for(const g of years){let d=decades.at(-1);if(!d||d.decade!==g.decade){d={decade:g.decade,at:g.at,count:0};decades.push(d)}d.count+=g.count}
    return {order,years,decades};
  }
  /* saltos con el teclado: a la década de al lado; desde el centro de una, «anterior» vuelve primero a su principio */
  function jump(w,at,dir,by='decades'){
    const g=w[by];let k=0;for(let i=0;i<g.length;i++)if(g[i].at<=at)k=i;
    if(dir>0)return g[Math.min(g.length-1,k+1)].at===g[k].at?w.order.length-1:g[k+1].at;
    return at>g[k].at?g[k].at:g[Math.max(0,k-1)].at;
  }
  const api=Object.freeze({yearOf,wheel,jump});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RestaurantRuedaAnos=api;
})(typeof window!=='undefined'?window:globalThis);
