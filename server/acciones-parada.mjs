// AR20 · Apagar por orden. La parada cierra altas y trabajos nuevos y deja terminar lo que ya se debe.
// Lo que no está en esta lista queda bloqueado, también lo que se añada en el futuro.
const SIGUE=['listar','ver','obligaciones','informe','entradas','moderar','cerrar','resolver','candidaturas','evaluar','fallar','obras','obra','emitir','sustituir','avisarPremio','entregar','atencion','atender','cancelar','archivar'];
const ATIENDE=['responder','repetir','asignar','soltar','resolver','reabrir','vincular','baja'];
export function bloqueaParada(op,datos,estado){
  if(op==='atender')return !ATIENDE.includes(datos?.paso);
  // Con el plazo ya cumplido se puede terminar la lista de quienes participaron. Antes, no se recoge a nadie más.
  if(['leer','importar','fuentes'].includes(op))return estado!=null&&estado!=='cerrada';
  return !SIGUE.includes(op);
}
export const obligaciones=({rpc,who,sites})=>rpc('acciones_obligaciones',{...who,p_sites:sites});
