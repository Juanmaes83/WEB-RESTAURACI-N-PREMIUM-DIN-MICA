/* F23 · Mesa al llegar: qué mesa está libre y cuál conviene (1/1/2027). Puro: lo usan el servidor y el Studio.
   Quien manda es la base (floor_seat). Ver docs/MESA-AL-LLEGAR.md */
export const MINUTOS=90;   /* lo que se ocupa una mesa: el mismo dato que el libro de reservas */
export const TOPE_GENTE=40;
/* «Mesa 4», «mesa 4» y «4» son la misma (igual que table_key en la base) */
export const clave=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ').replace(/^mesa /,'');
const mins=(day,time)=>{const [h,m]=time.split(':').map(Number);return Date.parse(day+'T00:00:00Z')/6e4+h*60+m};
/* minutos que faltan para una reserva, en la hora del local. Negativo: ya debería haber llegado */
export const faltan=(r,aqui)=>mins(r.day,r.time)-mins(aqui.day,aqui.time);
/* cómo está cada mesa. quien = {kind,id,party}: la persona a la que se le busca sitio (sus propias mesas no le estorban) */
export function estados(D,quien=null){
  const m=new Map(),yo=(k,x)=>quien?.kind===k&&quien.id===x.id;
  for(const t of D.tables){
    const k=clave(t.name),s=D.sentados.find(x=>clave(x.table)===k),e=D.espera.find(x=>x.table&&clave(x.table)===k&&!yo('espera',x)),p=D.llegan.filter(x=>clave(x.table)===k&&!yo('reserva',x)).map(x=>({...x,en:faltan(x,D.aqui)})).filter(x=>Math.abs(x.en)<MINUTOS).sort((a,b)=>a.en-b.en)[0];
    const cabe=!quien||!t.max||quien.party<=t.max;
    m.set(t.id,{que:s?'ocupada':e?'apartada':p?'pronto':'libre',de:s||e||p||null,cabe,avisa:D.avisos.find(a=>clave(a.table)===k)?.kind||''});
  }
  return m;
}
/* la mesa que conviene: la que ya tenía puesta; si no, la libre más justa. null = ninguna libre donde quepa */
export function sugiere(D,quien){
  if(!quien)return null;const E=estados(D,quien),puesta=quien.table&&D.tables.find(t=>clave(t.name)===clave(quien.table));
  if(puesta&&quien.kind!=='mover'&&['libre','pronto'].includes(E.get(puesta.id).que)&&E.get(puesta.id).cabe)return puesta.id;
  const l=D.tables.filter(t=>E.get(t.id).que==='libre'&&E.get(t.id).cabe),pega=t=>t.max?(t.max-quien.party)+(quien.party<t.min?10:0):99;
  return l.sort((a,b)=>pega(a)-pega(b))[0]?.id||null;
}
export const KINDS=['reserva','espera','nuevo','mover'];
/* lo que llega del navegador, limpio; null si no vale */
export function pedido(b){
  const id=String(b?.id??''),party=Number(b?.party),table=String(b?.table??'').trim();
  if(!KINDS.includes(b?.kind)||!table||table.length>60)return null;
  if(b.kind!=='nuevo'&&!/^\d{1,18}$/.test(id))return null;
  if(b.kind==='nuevo'&&!(Number.isInteger(party)&&party>=1&&party<=TOPE_GENTE))return null;
  return {kind:b.kind,id:b.kind==='nuevo'?null:id,table,party:b.kind==='nuevo'?party:null,guest:String(b.guest??'').replace(/\s+/g,' ').trim().slice(0,60),force:b.force===true};
}
