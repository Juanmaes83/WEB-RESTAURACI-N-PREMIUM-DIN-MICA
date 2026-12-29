// AR08 · La identidad externa siempre pertenece a una fuente. No se usa IP.
const id=/^[\w.:-]{1,100}$/;
const clean=s=>s.normalize('NFC').toLowerCase();
// Palabras completas: «Escenario» no contiene «cena».
export const palabrasDe=t=>typeof t==='string'?clean(t).match(/[\p{L}\p{M}\p{N}_]+/gu)||[]:[];
const check=b=>{if(!b)throw Error('datos')};
const fields=['source','postId','commentId','authorId','occurredAt','text'];
export function leerCSV(csv){
  const rows=[];
  let row=[],value='',quoted=false,closed=false;
  csv=csv.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for(let i=0;i<=csv.length;i++){
    const c=csv[i]??'\n';
    if(quoted){
      if(c!=='"')value+=c;
      else if(csv[i+1]==='"'){value+='"';i++}
      else{quoted=false;closed=true}
    }else if(c===','||c==='\n'){
      row.push(value);value='';closed=false;
      if(c==='\n'){
        if(row.length>1||row[0])rows.push(row);
        row=[];
      }
    }else if(c==='"'&&!closed&&!value)quoted=true;
    else{check(!closed&&c!=='"');value+=c}
  }
  check(!quoted&&rows.length>1&&rows.length<=5001);
  const names=rows.shift();
  check(new Set(names).size===names.length&&fields.every(k=>names.includes(k))&&
    names.every(k=>[...fields,'alias','reply'].includes(k)));
  return rows.map(r=>{
    check(r.length===names.length);
    return Object.fromEntries(names.map((k,i)=>[k,r[i]]));
  });
}
export function condiciones({palabra='',menciones=0,respuestas=false,excluir=[]}={}){
  check(typeof palabra==='string'&&/^[\p{L}\p{N}_]{0,60}$/u.test(palabra));
  check(Number.isInteger(menciones)&&menciones>=0&&menciones<=10&&typeof respuestas==='boolean');
  check(Array.isArray(excluir)&&excluir.length<=100&&excluir.every(k=>typeof k==='string'&&id.test(k)));
  return {palabra:clean(palabra),menciones,respuestas,excluir:[...new Set(excluir)].sort()};
}
// Clasificar cada observación antes de aplicar la unicidad global en SQL.
export function evaluarEntradas(filas,accion,reglas,ahora=Date.now()){
  const {palabra,menciones,respuestas,excluir}=condiciones(reglas);
  check(Array.isArray(filas)&&filas.length>0&&filas.length<=100);
  return filas.map(r=>{
    check(r&&fields.every(k=>typeof r[k]==='string')&&Object.keys(r).every(k=>[...fields,'alias','reply'].includes(k)));
    const {source,postId,commentId,authorId,occurredAt,text,alias='',reply=''}=r;
    check(/^[a-z][a-z0-9_-]{0,29}$/.test(source)&&id.test(postId)&&id.test(commentId));
    check((!authorId||id.test(authorId))&&typeof alias==='string'&&(!alias||/^@?[\w.]{1,80}$/.test(alias)));
    check(text.trim()&&text.length<=1000&&!text.includes('\0')&&['','0','1','true','false'].includes(reply));
    const time=Date.parse(occurredAt);
    check(/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d{1,3})?)?(Z|[+-]\d\d:\d\d)$/.test(occurredAt)&&
      Number.isFinite(time)&&time<=ahora&&new Date(occurredAt.slice(0,10)).toISOString().startsWith(occurredAt.slice(0,10)));
    const words=palabrasDe(text);
    const tags=new Set([...clean(text).matchAll(/(?:^|[^\p{L}\p{N}_.@])@([\w.]+)/gu)].map(m=>m[1].replace(/\.+$/,'' )).filter(Boolean));
    tags.delete(clean(alias.replace(/^@/,'')));tags.delete(clean(authorId));
    let estado='valida';
    if(time<Date.parse(accion.inicio)||time>=Date.parse(accion.fin))estado='fuera_plazo';
    else if((!respuestas&&['1','true'].includes(reply))||excluir.includes(authorId)||
      (palabra&&!words.includes(palabra))||tags.size<menciones)estado='requisito';
    else if(!authorId||(menciones&&!alias))estado='revision';
    return {original:r,estado};
  });
}
