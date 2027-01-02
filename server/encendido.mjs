/* Encendido por local (29/12/2026). Hasta hoy ningún módulo dormido podía encenderse en Producción. Ahora sí, uno a uno y local a local.
   · Producción: X_TEST no cuenta. Un módulo está encendido solo si MODULES_BY_RESTAURANT nombra ese local y ese módulo.
     Sin la variable, vacía o mal escrita: apagado para todos, igual que siempre. No hay comodín ni para locales ni para módulos.
   · Ensayo (Preview y pruebas): como siempre, X_TEST=1 lo enciende para todos; además la lista enciende a un local concreto,
     para ensayar aquí lo que luego hará Producción.
   Formato: «<id del local>:caja,bol;<id de otro local>:sala». El nombre del módulo es su interruptor sin _TEST, en minúsculas y con guiones.
   Esto solo abre la puerta: el módulo sigue necesitando sus tablas en esa base. Ver docs/ENCENDIDO-POR-LOCAL.md */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export const moduleName=flag=>flag.replace(/_TEST$/,'').toLowerCase().replaceAll('_','-');

/* los que se pueden entregar a un local */
export const FLAGS=Object.freeze(['ACCESOS_TEST','ACCIONES_ATENCION_TEST','ACCIONES_FICHA_TEST','ACCIONES_FOTOS_TEST','ACCIONES_FRENO_TEST','ACCIONES_FUENTES_TEST','ACCIONES_JUEGO_TEST','ACCIONES_LIMPIEZA_TEST','ACCIONES_MENSAJES_TEST','ACCIONES_PARADA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_PUBLICAR_TEST','ACCIONES_REFERIDOS_TEST','ACCIONES_TEST','ARCHIVO_ETIQUETAS_TEST','ATENCION_RESPUESTAS_TEST','BARRA_COCINA_TEST','BODEGA_MOVIL_TEST','BOL_TEST','CAJA_TEST','CAMARA_FIESTA_TEST','CARNE_TEST','CARTA_PANTALLA_TEST','CARTA_POP_TEST',
  'CARTA_REACCIONA_TEST','CASA_ABIERTA_TEST','CELEBRACIONES_TEST','CIERRE_TURNO_TEST','CLUB_ALTA_QR_TEST','CLUB_REPEAT_TEST','COMPARTIR_PLATO_TEST','COMPRAS_TEST','CONFIGURADOR_TEST','COSTES_TEST','CUENTA_CLARA_TEST','CUPONES_TEST','ENTRADA_CUERDA_TEST','ENTREGA_TEST','EQUIPO_STUDIO_TEST','EQUIPO_TEST','EXPERIENCIAS_TEST','EXTRAS_RESERVA_TEST','FOTOS_NUBE_TEST','GUIA_SERVICIO_TEST','HAMBURGUESA_TEST','HEROES_WOW_TEST','HIGIENE_TEST','LOCALES_TEST','HOJA_LOCAL_TEST','AGOTADO_YA_TEST','INSIGHTS_TEST','JUEGOS_TEST','KATANA_TEST','M04_TEST','M07_TEST','M09_TEST','MARCA_TEST','MESA_AL_LLEGAR_TEST','NOCHES_TEST',
  'PAGO_COMPLETO_TEST','PASILLO_TEST','PEDIR_MESA_TEST','PREVISION_TEST','PUBLICAR_REDES_TEST','REACTIVATION_TEST','RECORDATORIO_TEST','RECUERDO_TEST','TERRAZA_TEST','RESERVAS_PUBLICAS_TEST','RESERVATIONS_BOOK_TEST','RESTAURANT_KITCHEN_REVIEW_TEST','RESTAURANT_QR_TEST','RITMO_COCINA_TEST','RONDAS_MESA_TEST','RUEDA_TEST','SALA_TEST','SELLOS_TEST','STUDIO_LEGIBLE_TEST','STUDIO_MOVIL_TEST','STUDIO_ORDEN_TEST','STUDIO_PALABRAS_TEST','SUMILLER_TEST','TIENDA_TEST','TOCADISCOS_TEST','TPV_ENVIO_TEST','TPV_PAREJAS_TEST',
  'TRADUCCIONES_TEST','QR_PLATO_TEST','VIDEO_PLATOS_TEST','VISTA_MESA_TEST','VOZ_FIESTA_TEST','VUELTA_ATRAS_TEST','WAITLIST_TEST','WEB_EVENTO_TEST','WEEK_SUMMARY_TEST']);
/* los que no: no pasan por moduleOn y conservan su «nunca en Producción» */
export const CLOSED=Object.freeze({
  ATTENTION_SYNC_TEST:'une la base con un solo local de prueba de Atención 24/7; no distingue locales',
  HOME_COMERCIAL_TEST:'es la portada comercial de Food Studio, no un módulo de un restaurante',
  INFORME_LOCAL_TEST:'informe comercial de Food Studio para una visita, no un módulo de un restaurante',
  LEGAL_TEST:'textos legales de Food Studio en borrador; se publican con los nueve datos y el visto bueno de un abogado',
  RESERVAS_ENSAYO_TEST:'páginas de ensayo con datos inventados',
  SERVICIOS_TEST:'fichas «En desarrollo» de la plataforma; falta su texto de privacidad',
  TALLER_TEST:'solo Preview, decidido así en docs/TALLER-DE-ANIMACIONES.md',
  VISITA_TEST:'hoja comercial con precios provisionales'
});
const NAMES=new Set(FLAGS.map(moduleName));

/* {on: Map(local → Set(módulos)), problems: [qué se ha ignorado]}. Lo que no se entiende se ignora: nunca enciende de más */
export function readModules(text){
  const on=new Map(),problems=[];
  for(const part of String(text??'').split(';').map(s=>s.trim().toLowerCase()).filter(Boolean)){
    const cut=part.indexOf(':'),id=(cut<0?part:part.slice(0,cut)).trim();
    if(cut<0||!UUID.test(id)){problems.push(`local no válido: «${id}»`);continue}
    const set=on.get(id)||new Set();
    for(const name of part.slice(cut+1).split(',').map(s=>s.trim()).filter(Boolean))NAMES.has(name)?set.add(name):problems.push(`módulo desconocido o cerrado: «${name}»`);
    if(set.size)on.set(id,set);else problems.push(`local sin módulos: «${id}»`);
  }
  return {on,problems};
}

export function moduleOn(flag,restaurantId,e=process.env){
  if(!FLAGS.includes(flag))throw new Error('encendido: '+flag);
  if(e.VERCEL_ENV!=='production'&&e[flag]==='1')return true;
  if(!e.MODULES_BY_RESTAURANT||!restaurantId)return false;
  return readModules(e.MODULES_BY_RESTAURANT).on.get(String(restaurantId).toLowerCase())?.has(moduleName(flag))===true;
}
