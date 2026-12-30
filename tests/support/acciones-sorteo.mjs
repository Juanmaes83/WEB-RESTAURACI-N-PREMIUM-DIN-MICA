// Acciones activas con participantes ficticios y el plazo ya vencido. Solo para la base efímera de las pruebas.
import {randomUUID} from 'node:crypto';
export const datosSorteo={tipo:'sorteo',titulo:'Cena para dos',bases:'Una por persona',reglas:'Escribe Cena',premio:'Cena',
  unidades:1,suplentes:2,plazoHoras:48,inicio:'2025-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a'};
export function prepararSorteo({post,sql,R1,owner}){
  const filas=(nombres,extra={})=>nombres.map((alias,i)=>({source:'instagram',postId:'p',commentId:alias+i,authorId:alias,
    occurredAt:'2025-02-01T00:0'+i%10+':00Z',text:'Cena',alias,reply:'false',...extra}));
  const vencer=async id=>{
    const fin='2025-03-01T10:00+01:00';
    await sql(`update public.acciones set fin=$2::timestamptz,datos=datos||jsonb_build_object('fin',$3::text) where id=$1`,[id,fin,fin]);
    await sql('update public.accion_versiones v set datos=a.datos from public.acciones a where a.id=v.accion_id and a.id=$1',[id]);
  };
  const importar=(ref,rows,extra={},user=owner)=>post('importar',{...ref,datos:{lote:randomUUID(),total:rows.length,filas:rows,
    reglas:{palabra:'cena'},...extra}},user);
  const crear=async(nombres=[],cambios={},vencida=true)=>{
    const {accionId}=await post('crear',{datos:{...datosSorteo,...cambios}});
    const r=await post('activar',{accionId,revision:1});
    if(r.status!==200)throw Error('activar '+r.reason);
    const ref={accionId,revision:2};
    if(nombres.length){
      const i=await importar(ref,filas(nombres));
      if(i.status!==200)throw Error('importar '+i.reason);
    }
    if(vencida)await vencer(accionId);
    return ref;
  };
  return {crear,importar,filas,vencer,
    contar:async t=>(await sql(`select count(*)::int n from public.${t} where restaurant_id=$1`,[R1]))[0].n};
}
