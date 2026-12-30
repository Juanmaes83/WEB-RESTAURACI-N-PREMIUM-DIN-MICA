// AR16 · Comentarios inventados para el ensayo. No se conecta a ninguna red y su nombre nunca coincide con el de una real.
const TEXTOS=['Cena','cena con @ensayo.bea','CENA','Escenario','Me apunto a la cena','Cena @ensayo.bea @ensayo.carla'],POR_PAGINA=10,TOTAL=24;
export const ficticia={
  nombre:'Comentarios de ensayo',acredita:['menciones','respuestas'],
  // Solo cuentas de este local. Una conexión real leerá aquí la autorización guardada en el servidor.
  async cuentas({restaurantId,locationId}){return [{id:`ensayo-${restaurantId.slice(0,8)}-${locationId}`.slice(0,100),nombre:'Cuenta de ensayo',permisos:['comentarios','mensajes']}]},
  async publicaciones({desde}){return [{id:'ensayo-'+Date.parse(desde)/1000,nombre:'Publicación de ensayo'}]},
  async leerPagina({publicacion,cursor,corte}){
    const inicio=Number(publicacion.split('-').at(-1))*1000,pagina=cursor===null?0:Number(cursor.slice(1));
    const todas=Array.from({length:TOTAL},(_,i)=>({commentId:'c'+(i+1),authorId:i===8?'':'autor-'+(i%20+1),alias:'ensayo.'+(i%20+1),
      text:TEXTOS[i%TEXTOS.length],occurredAt:new Date(inicio+(i+1)*1000).toISOString(),reply:i===12})).filter(x=>Date.parse(x.occurredAt)<=Date.parse(corte));
    // La segunda página repite el último comentario de la primera, como ocurre cuando entran comentarios durante la lectura.
    const desde=pagina*POR_PAGINA,fin=desde+POR_PAGINA,siguiente=todas.length>fin?'p'+(pagina+1):null;
    return {filas:todas.slice(Math.max(0,desde-1),fin),siguiente,completa:siguiente===null,errores:[]};
  },
  // Nadie recibe este mensaje. El identificador empieza por «ensayo» para que no parezca real.
  ventanaHoras:168,
  async responder({clave}){return {externo:'ensayo-'+clave}},
  async consultar(){return {estado:'desconocido'}},
  // Dos destinos. El segundo solo deja subir borradores, como una cuenta con el permiso mínimo.
  async destinos({restaurantId,locationId}){
    const base=`ensayo-${restaurantId.slice(0,8)}-${locationId}`.slice(0,96);
    return [{cuenta:base+'-ig',red:'instagram',nombre:'Instagram de ensayo',permisos:['publicar','borrador']},
      {cuenta:base+'-tt',red:'tiktok',nombre:'TikTok de ensayo',permisos:['borrador']}];
  },
  async publicar({modo,clave}){return {estado:modo==='publicar'?'publicada':'borrador',externo:'ensayo-'+clave}},
  async estadoPublicacion(){return {estado:'desconocido'}},
  ventanaMensaje:24,plantillas:['premio','comercial'],
  async enviarMensaje({clave}){return {externo:'ensayo-'+clave}},
  async estadoMensaje(){return {estado:'desconocido'}}
};
