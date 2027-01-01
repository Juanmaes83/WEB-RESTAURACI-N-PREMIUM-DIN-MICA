/* F24 · Cerrar el turno: qué se puede decidir de cada cosa (1/1/2027). Puro: lo usan el servidor y el Studio.
   Las mismas reglas están en la base (shift_close), que es quien manda. Ver docs/CERRAR-EL-TURNO.md */
export const GRUPOS=['pedido','reserva','aviso','espera','tarea'];
export const TOPE_NOTA=120;
/* lo que se puede elegir para una cosa, en orden. «luego» = dejarlo para mañana, y pide decir qué hay que hacer */
export function opciones(kind,x={}){
  if(kind==='pedido'||kind==='aviso'||kind==='tarea')return ['hecho','luego'];
  if(kind==='reserva')return x.status==='seated'?['vino','luego']:['vino','no','luego'];
  if(kind==='espera')return x.status==='waiting'?['no','luego']:['vino','no','luego'];
  return [];
}
const nota=s=>String(s??'').replace(/\s+/g,' ').trim();
/* qué le falta a una decisión: '' si vale, 'decidir' si no hay o no toca, 'nota' si falta escribir */
export function falta(kind,x,d){
  if(!d||!opciones(kind,x).includes(d.to))return 'decidir';
  const pide=d.to==='luego'||(kind==='tarea'&&x.evidence===true),n=nota(d.why);
  return pide&&(!n||n.length>TOPE_NOTA)?'nota':'';
}
export const clave=(kind,id)=>kind+':'+id;
/* lo que llega del navegador: se copia lo que vale y nada más */
export function decisiones(lista){
  const m=new Map();if(!Array.isArray(lista)||lista.length>1000)return null;
  for(const d of lista){if(!GRUPOS.includes(d?.kind)||typeof d.id!=='string'||!d.id||d.id.length>60||!['hecho','vino','no','luego'].includes(d.to))return null;m.set(clave(d.kind,d.id),{kind:d.kind,id:d.id,to:d.to,why:nota(d.why).slice(0,TOPE_NOTA)})}
  return m;
}
/* un pedido dicho en corto: «2 × Paella · 1 × Agua y 3 más» se compone en la pantalla; aquí, los tres primeros y cuántos quedan */
export const resumen=lines=>{const l=(Array.isArray(lines)?lines:[]).map(x=>({n:Number(x?.qty)||1,name:String(x?.name||'').slice(0,80)})).filter(x=>x.name);return {lines:l.slice(0,3),mas:Math.max(0,l.length-3)}};
