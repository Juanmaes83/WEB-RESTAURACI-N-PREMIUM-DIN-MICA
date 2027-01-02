/* Rutas públicas de compra (ficha 05): POST /api/quotes y POST /api/orders.
   Apagadas por defecto: sin COMMERCE_ENABLED=1 o sin Supabase del servidor responden 503 y no tocan nada.
   En Production exigen además COMMERCE_ALLOW_PRODUCTION=1 (no se activa desde aquí).
   El cliente es un visitante sin cuenta: el restaurante va en el cuerpo y solo se vende su versión PUBLICADA.
   Los importes nunca se leen del cuerpo. El cobro es con Connect: el pedido se paga en la cuenta de Stripe
   del restaurante y los avisos llegan por POST /api/payments/events (server/connect.mjs). */
import {PRICES as OFFER_PRICES} from '../private/offer-prices.mjs';
import {factsService} from './facts.mjs';
import {waitlistService,waitlistEnabled} from './waitlist.mjs';
import {reservasPublicasService,reservasPublicasEnabled} from './reservas-publicas.mjs';
import {siteService,storageSigner} from './site.mjs';
import {qrService,qrEnabled} from './qr.mjs';
import {tableService} from './table-calls.mjs';
import {ronda} from './ronda.mjs';
import {pedirMesaEnabled,pedirMesaStatus,mesaCarta,mesaDe} from './pedir-mesa.mjs';
import {cuentaClaraEnabled,cuentaMesa} from './cuenta-mesa.mjs';
import {pagoCompletoOn,pagoOpciones,clubDe,caducaEn} from './pago-completo.mjs';
import {plato,qrPlatoEnabled} from './plato.mjs';
import {restaurantAllowed} from './commerce-rollout.mjs';
import {moduleOn} from './encendido.mjs';   /* donde más abajo dice «nunca en Producción»: desde el 29/12, salvo en el local que nombre MODULES_BY_RESTAURANT */
import {quotesService} from './quotes.mjs';
import {conAgotados,agotadoService,agotadoEnabled} from './agotado.mjs';
import {conFrenos,ritmoService,ritmoEnabled} from './ritmo.mjs';
import {ordersService,rpcSupabase} from './orders.mjs';
import {stripeConnect,connectService} from './connect.mjs';
import {logFailure} from './stripe-errors.mjs';
import {supabaseUser,supabaseBillingStore} from './billing-store-supabase.mjs';
import {serverSupabaseUrl,serverPublishableKey} from './supabase-env.mjs';
import {serviceDemand,serviciosEnabled} from './service-demand.mjs';
import {cajaStatus} from './caja.mjs';
import {sumiller,sumillerEnabled} from './sumiller.mjs';
import {experiencias,experienciasEnabled} from './experiencias.mjs';
import {noches,nochesEnabled} from './noches.mjs';
import {carneStatus} from './carne.mjs';
import {sellosService,sellosStatus,sociosForget} from './sellos.mjs';
import {juegosService,juegosStatus} from './juegos.mjs';
import {recordatorioService,recordatorioEnabled} from './recordatorio.mjs';
import {accesos} from './accesos.mjs';
import {marcaStatus} from './marca.mjs';
import {insightsService,insightsEnabled} from './insights.mjs';
import {costesService,costesEnabled} from './costes.mjs';
import {cierreService,cierreEnabled} from './cierre.mjs';
import {llegadaService,llegadaEnabled} from './llegada.mjs';
import {extrasService,extrasEnabled} from './extras.mjs';
import {guiaService,guiaEnabled} from './guia.mjs';
import {comprasService,comprasEnabled} from './compras.mjs';
import {previsionService,previsionEnabled} from './prevision.mjs';
import {localesService,localesEnabled} from './locales.mjs';
import {higieneService,higieneEnabled} from './higiene.mjs';
import {recuerdo,recuerdoEnabled} from './recuerdo.mjs';
import {terrazaService,terrazaEnabled} from './terraza.mjs';
import {movilService,movilEnabled,bodegaMovilEnabled,uploadSigner,publisher,savedLookup} from './movil.mjs';
import {celebraciones,celebracionesEnabled,ACTIONS as CELEBRACIONES} from './celebraciones.mjs';

const env=k=>process.env[k];
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function gate(){
  if(env('COMMERCE_ENABLED')!=='1')return 'compra desactivada';
  if(env('VERCEL_ENV')==='production'&&env('COMMERCE_ALLOW_PRODUCTION')!=='1')return 'compra no autorizada en producción';
  return null;
}
export let rpcFactory=()=>{const url=serverSupabaseUrl();const key=env('SUPABASE_SECRET_KEY');
  try{return url&&key?rpcSupabase({url,secretKey:key}):null}catch{return null}};
export const setRpcFactory=f=>{rpcFactory=f};
const base=()=>{const r=rpcFactory();return r?conFrenos(conAgotados(r)):null};   /* C46: a la carta publicada se le suma lo que se acaba de agotar */
export let signerFactory=()=>{const url=serverSupabaseUrl();const key=env('SUPABASE_SECRET_KEY');
  return url&&key?storageSigner({url,secretKey:key}):async()=>({})};
export const setSignerFactory=f=>{signerFactory=f};
/* AR12 · fotos de concursos en su propio cubo privado */
export let almacenFactory=async(cubo,mas)=>{const url=serverSupabaseUrl();const key=env('SUPABASE_SECRET_KEY');
  return url&&key?(await import('./acciones-medios.mjs')).almacenSupabase({url,secretKey:key,...(cubo?{cubo}:{}),...mas}):null};
export const setAlmacenFactory=f=>{almacenFactory=f};

const send=(res,r)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');res.statusCode=r?.status||500;res.end(JSON.stringify(r))};
const MAX_LIBRO=256*1024;   /* el libro de recetas de un local entero (F58), solo en /api/pos */
const MAX=32*1024;   /* un presupuesto no necesita más */
const readJson=(req,max=MAX)=>new Promise(ok=>{let n=0;const c=[];
  req.on('data',d=>{n+=d.length;if(n<=max)c.push(d)});req.on('end',()=>{if(n>max)return ok({__tooLarge:true});try{ok(JSON.parse(Buffer.concat(c).toString('utf8')||'{}'))}catch{ok(null)}});req.on('error',()=>ok(null))});

async function prepare(req,res,max){
  if(req.method!=='POST'){send(res,{status:405,ok:false,reason:'method'});return null}
  const g=gate();if(g){send(res,{status:503,ok:false,reason:g});return null}
  const rpc=base();if(!rpc){send(res,{status:503,ok:false,reason:'almacenamiento no configurado'});return null}
  const body=await readJson(req,max);
  if(body?.__tooLarge){send(res,{status:413,ok:false,reason:'too-large'});return null}
  if(!body||typeof body!=='object'){send(res,{status:400,ok:false,reason:'body'});return null}
  if(!UUID.test(String(body.restaurantId||''))){send(res,{status:422,ok:false,reason:'restaurant'});return null}
  if(!restaurantAllowed(body.restaurantId)){send(res,{status:503,ok:false,reason:'local no habilitado en producción'});return null}   /* M01 · R2 */
  return {rpc,body};
}

/* GET /api/quotes?pagina=<local> · la página de un local ya con su nombre y su foto (V15). La llama middleware.js por dentro.
   Las mismas puertas que el resto: si algo no deja pasar, la página sale sin la muestra y sin datos de nadie */
async function page(req,res,{sitePage},id){
  const r=await sitePage({rpc:gate()||!restaurantAllowed(id)?null:base(),sign:signerFactory(),id,host:req.headers?.['x-forwarded-host']||req.headers?.host});
  res.statusCode=r.status;res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control',r.found?'public, max-age=0, s-maxage=60, stale-while-revalidate=300':'no-store');
  res.end(req.method==='HEAD'?undefined:r.html);
}

/* POST /api/quotes  {restaurantId, action:'create', ...solicitud}  |  {restaurantId, action:'confirm', quoteId, accept} */
/* AR20 · la parada manda sobre todas las llaves de Acciones: cierra lo público y las altas, y deja en Studio lo que ya se debe */
/* C49 · la web viva necesita además las celebraciones; un pase de familia solo vale con las dos encendidas */
const webViva=id=>celebracionesEnabled(process.env,id)&&moduleOn('WEB_EVENTO_TEST',id),dePase=async(p,almacen)=>{const x=(await import('./pase-evento.mjs')).conPase(p.rpc,p.body,webViva(p.body.restaurantId));return [{rpc:x.rpc,almacen},p.body.restaurantId,x.b]};
const paradaOn=id=>process.env.VERCEL_ENV!=='production'&&moduleOn('ACCIONES_PARADA_TEST',id);
const accionesOn=id=>!paradaOn(id)&&moduleOn('PUBLICAR_REDES_TEST',id)&&moduleOn('ACCIONES_TEST',id);
const fichaOn=id=>accionesOn(id)&&moduleOn('ACCIONES_FICHA_TEST',id);
const participarOn=id=>process.env.VERCEL_ENV!=='production'&&fichaOn(id)&&moduleOn('ACCIONES_PARTICIPAR_TEST',id);
const juegoOn=id=>participarOn(id)&&moduleOn('ACCIONES_JUEGO_TEST',id);
const referidosOn=id=>participarOn(id)&&moduleOn('ACCIONES_REFERIDOS_TEST',id);
const consultasOn=id=>process.env.VERCEL_ENV!=='production'&&fichaOn(id)&&moduleOn('ACCIONES_ATENCION_TEST',id);
const almacenDe=async id=>participarOn(id)&&moduleOn('ACCIONES_FOTOS_TEST',id)?almacenFactory():null;
const frenoOn=id=>accionesOn(id)&&moduleOn('ACCIONES_FRENO_TEST',id),limpiezaOn=id=>process.env.VERCEL_ENV!=='production'&&accionesOn(id)&&moduleOn('ACCIONES_LIMPIEZA_TEST',id);
/* C40 · una avalancha de altas o de toques se frena antes de llegar a la base de la acción */
const frenoAcciones=async(p,user,cosa)=>frenoOn(p.body.restaurantId)?(await import('./acciones-freno.mjs')).frena({rpc:p.rpc,restaurantId:p.body.restaurantId,user,cosa}):null;
const accionDesconocida={status:422,ok:false,reason:'action'};
export async function quotes(req,res){
  if((req.method==='GET'||req.method==='HEAD')&&env('SITE_HEAD_ENABLED')==='1'){
    const P=await import('./site-page.mjs'),id=P.sitePageId(req);if(id)return page(req,res,P,id);   /* se carga aquí: apagado, los pedidos ni lo ven */
  }
  const p=await prepare(req,res);if(!p)return;
  try{
    if(p.body.action==='acciones-status'){
      const parada=paradaOn(p.body.restaurantId),enabled=parada||accionesOn(p.body.restaurantId);
      return send(res,{status:200,ok:true,enabled,tipos:enabled&&!parada?['promo','sorteo','concurso']:[],...(parada?{parada}:{})});
    }
    if(p.body.action==='acciones-ficha'){
      if(!fichaOn(p.body.restaurantId))return send(res,{status:404,ok:false,reason:'accion'});
      const {accionFicha}=await import('./acciones.mjs');
      const result=await accionFicha(p);
      if(result.ok&&result.ficha.tipo!=='promo'&&participarOn(p.body.restaurantId))
        result.participar=result.ficha.juego?juegoOn(p.body.restaurantId):!result.ficha.formato||!!await almacenDe(p.body.restaurantId);
      if(result.ok&&result.ficha.referidos&&referidosOn(p.body.restaurantId))result.referidos=true;
      if(result.ok&&consultasOn(p.body.restaurantId))result.consultas=true;
      return send(res,result);
    }
    if(p.body.action==='acciones-galeria'){
      const almacen=await almacenDe(p.body.restaurantId);
      if(!almacen)return send(res,{status:404,ok:false,reason:'accion'});
      const {galeria}=await import('./acciones-medios.mjs');
      return send(res,await galeria({...p,almacen}));
    }
    if(String(p.body.action).startsWith('acciones-'))return send(res,accionDesconocida);
    /* M13 · segundo tramo (22/12): el plato montado solo tiene precio con CONFIGURADOR_TEST y nunca en Producción */
    const quien=()=>req.headers.authorization?userResolver(req.headers.authorization):Promise.resolve(null);
    const s=quotesService({rpc:p.rpc,restaurantId:p.body.restaurantId,club:pagoCompletoOn(p.body.restaurantId)?clubDe({rpc:p.rpc,restaurantId:p.body.restaurantId,quien}):null,configurator:moduleOn('CONFIGURADOR_TEST',p.body.restaurantId),
      mesaDe:pedirMesaEnabled(process.env,p.body.restaurantId)?mesaDe({rpc:p.rpc,restaurantId:p.body.restaurantId}):null});
    if(p.body.action==='occupancy')return send(res,await s.occupancy());
    /* Dominio y hosting (fase 0): web publicada en público, con fotos firmadas */
    /* Hoja de visita con precio provisional (Lote C, 22/12): dormida salvo VISITA_TEST, nunca en Producción */
    if(p.body.action==='visita-status'){
      /* el precio provisional solo sale del servidor, y solo con la hoja encendida */
      const on=env('VISITA_TEST')==='1'&&env('VERCEL_ENV')!=='production';
      return send(res,on?{status:200,ok:true,enabled:true,prices:OFFER_PRICES}:{status:200,ok:true,enabled:false});
    }
    /* M17 · páginas de ensayo de reservas (Lote D): solo con RESERVAS_ENSAYO_TEST y nunca en Producción */
    /* M13 · configurador de ensayo (22/12): solo con CONFIGURADOR_TEST y nunca en Producción */
    /* M04 · alta desde la carta en el Studio sin ?tienda=ensayo (22/12): solo con M04_TEST y nunca en Producción */
    /* M09 · «repetir mi pedido» en Mi cuenta y aviso honesto en el seguimiento (22/12): solo con M09_TEST y nunca en Producción */
    /* M07 · caritas opcionales (comida, servicio, espera) dentro del mensaje privado de opinion.html (23/12): solo con M07_TEST y nunca en Producción */
    if(p.body.action==='m07-status')return send(res,{status:200,ok:true,enabled:moduleOn('M07_TEST',p.body.restaurantId)});
    if(p.body.action==='m09-status')return send(res,{status:200,ok:true,enabled:moduleOn('M09_TEST',p.body.restaurantId)});
    if(p.body.action==='m04-status')return send(res,{status:200,ok:true,enabled:moduleOn('M04_TEST',p.body.restaurantId)});
    if(p.body.action==='caja-status')return send(res,await cajaStatus({rpc:p.rpc,restaurantId:p.body.restaurantId,sign:signerFactory()}));
    /* F4 · el sumiller (SUMILLER_TEST, nunca en Producción): los vinos publicados y, con respuestas, el resultado. Solo lee */
    if(p.body.action==='sumiller')return send(res,await sumiller({rpc:p.rpc,restaurantId:p.body.restaurantId,answers:p.body.answers}));
    /* Juegos con tu carta (EX01–EX12): EXPERIENCIAS_TEST, nunca en Producción sin la lista. Solo lee. Ver docs/JUEGOS-CON-TU-CARTA.md */
    if(p.body.action==='experiencias')return send(res,await experiencias({rpc:p.rpc,restaurantId:p.body.restaurantId,sign:signerFactory()}));
    if(p.body.action==='experiencias-status')return send(res,{status:200,ok:true,enabled:experienciasEnabled(process.env,p.body.restaurantId)});
    /* Próximas noches (EX12): NOCHES_TEST, nunca en Producción sin la lista. Solo lee. Ver docs/PROXIMAS-NOCHES.md */
    if(p.body.action==='noches')return send(res,await noches({rpc:p.rpc,restaurantId:p.body.restaurantId,sign:signerFactory()}));
    if(p.body.action==='noches-status')return send(res,{status:200,ok:true,enabled:nochesEnabled(process.env,p.body.restaurantId)});
    /* Todo conectado (29/12): qué servicios tiene listos este local. ACCESOS_TEST, nunca en Producción sin la lista */
    if(p.body.action==='accesos-status')return send(res,await accesos({rpc:p.rpc,restaurantId:p.body.restaurantId}));
    /* C17 · la marca publicada del local, para que sus páginas se parezcan a su web. MARCA_TEST, nunca en Producción sin la lista */
    if(p.body.action==='marca-status')return send(res,await marcaStatus({rpc:p.rpc,restaurantId:p.body.restaurantId,sign:signerFactory()}));
    if(p.body.action==='sellos-status')return send(res,await sellosStatus({rpc:p.rpc,restaurantId:p.body.restaurantId}));
    if(p.body.action==='juegos-status')return send(res,await juegosStatus({rpc:p.rpc,restaurantId:p.body.restaurantId}));
    if(p.body.action==='carne-status')return send(res,await carneStatus({rpc:p.rpc,restaurantId:p.body.restaurantId}));
    if(p.body.action==='cierre-status')return send(res,{status:200,ok:true,enabled:cierreEnabled(process.env,p.body.restaurantId)});   /* F24: docs/CERRAR-EL-TURNO.md */
    if(p.body.action==='terraza-status')return send(res,{status:200,ok:true,enabled:terrazaEnabled(process.env,p.body.restaurantId)});   /* F38: docs/TERRAZA-Y-TIEMPO.md */
    if(p.body.action==='llegada-status')return send(res,{status:200,ok:true,enabled:llegadaEnabled(process.env,p.body.restaurantId)});   /* F23: docs/MESA-AL-LLEGAR.md */
    if(p.body.action==='ritmo-status')return send(res,{status:200,ok:true,enabled:ritmoEnabled(process.env,p.body.restaurantId)});   /* F39: docs/RITMO-DE-COCINA.md */
    if(p.body.action==='costes-status')return send(res,{status:200,ok:true,enabled:costesEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='insights-status')return send(res,{status:200,ok:true,enabled:insightsEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='movil-status')return send(res,{status:200,ok:true,enabled:movilEnabled(process.env,p.body.restaurantId)});
    /* el paso al móvil desde «Vinos» (29/12): solo si ese local tiene la bodega en el móvil */
    if(p.body.action==='bodega-movil-status')return send(res,{status:200,ok:true,enabled:bodegaMovilEnabled(process.env,p.body.restaurantId)});
    /* C4 · la tienda con dirección limpia (?tienda=1) y la firma de cocina en el Studio normal: dormidas */
    if(p.body.action==='studio-orden-status'){const enabled=moduleOn('STUDIO_ORDEN_TEST',p.body.restaurantId);return send(res,{status:200,ok:true,enabled,menu:enabled?'zonas':'pestanas'})}
    if(p.body.action==='studio-legible-status')return send(res,{status:200,ok:true,enabled:moduleOn('STUDIO_LEGIBLE_TEST',p.body.restaurantId)});
    if(p.body.action==='traducciones-status')return send(res,{status:200,ok:true,enabled:moduleOn('TRADUCCIONES_TEST',p.body.restaurantId)});   /* C13: docs/TRADUCCION-PENDIENTE.md */
    if(p.body.action==='cupones-status')return send(res,{status:200,ok:true,enabled:moduleOn('CUPONES_TEST',p.body.restaurantId)});   /* C25: docs/CUPONES.md */
    if(p.body.action==='entrega-status')return send(res,{status:200,ok:true,enabled:moduleOn('ENTREGA_TEST',p.body.restaurantId)});   /* C48: docs/RECOGIDA-Y-ENTREGA.md */
    if(p.body.action==='studio-palabras-status'){const enabled=moduleOn('STUDIO_PALABRAS_TEST',p.body.restaurantId);return send(res,{status:200,ok:true,enabled,textos:enabled?'claros':'de-siempre'})}
    if(p.body.action==='tienda-status')return send(res,{status:200,ok:true,enabled:moduleOn('TIENDA_TEST',p.body.restaurantId)});
    if(p.body.action==='cocina-status')return send(res,{status:200,ok:true,enabled:moduleOn('RESTAURANT_KITCHEN_REVIEW_TEST',p.body.restaurantId)});
    if(p.body.action==='configurador-status')return send(res,{status:200,ok:true,enabled:moduleOn('CONFIGURADOR_TEST',p.body.restaurantId)});
    /* Servicios en desarrollo (23/12): fichas «En desarrollo» del Studio y su demanda (clic o contacto consentido).
       Solo con SERVICIOS_TEST y nunca en Producción: ver docs/SERVICIOS-EN-DESARROLLO.md */
    if(p.body.action==='servicios-status')return send(res,{status:200,ok:true,enabled:serviciosEnabled(env)});
    if(p.body.action==='servicio-interes'){
      if(!serviciosEnabled(env))return send(res,{status:404,ok:false,reason:'servicios'});
      return send(res,await serviceDemand({rpc:p.rpc,userResolver}).handle(p.body,{authorization:req.headers.authorization}));
    }
    if(p.body.action==='reservas-ensayo-status')return send(res,{status:200,ok:true,enabled:env('RESERVAS_ENSAYO_TEST')==='1'&&env('VERCEL_ENV')!=='production'});
    /* La carta que reacciona (C31): lo que se ha acabado en la última carta publicada. Dormida: CARTA_REACCIONA_TEST */
    if(p.body.action==='reacciona-status')return send(res,{status:200,ok:true,enabled:moduleOn('CARTA_REACCIONA_TEST',p.body.restaurantId)});
    if(p.body.action==='agotados')return send(res,moduleOn('CARTA_REACCIONA_TEST',p.body.restaurantId)?await siteService({rpc:p.rpc}).agotados(p.body.restaurantId):{status:404,ok:false,reason:'reacciona'});
    if(p.body.action==='site')return send(res,await siteService({rpc:p.rpc,sign:signerFactory()}).site(p.body.restaurantId));
    /* M03 · QR dinámico por mesa (en rama): código impreso → destino actual del local, con escaneo registrado */
    if(p.body.action==='qr-status'){
      const enabled=qrEnabled(process.env,p.body.restaurantId);
      return send(res,{status:200,ok:true,enabled,...(enabled&&fichaOn(p.body.restaurantId)?{fichas:true}:{})});
    }
    /* QR de mesa (M03) y mesa que pide ayuda (M08): dormidos salvo RESTAURANT_QR_TEST, nunca en Producción */
    if(['qr','call','table','club-join'].includes(p.body.action)&&!qrEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'qr'});
    /* M06 · alta al club desde el QR (26/12): con CLUB_ALTA_QR_TEST (nunca en Producción) el salto la ofrece; si no, igual que hoy */
    if(p.body.action==='qr'){
      const restaurantId=p.body.restaurantId;
      const fichaDisponible=async slug=>{
        if(!fichaOn(restaurantId))return false;
        const {accionFicha}=await import('./acciones.mjs');
        const result=await accionFicha({rpc:p.rpc,body:{restaurantId,slug},registrar:false});
        return result.ok&&result.ficha.estado!=='cerrada';
      };
      const r=await qrService({rpc:p.rpc,fichaDisponible}).resolve(String(p.body.code||''),restaurantId);
      if(r.destination==='accion')return send(res,r);
      return send(res,{...r,...(r.ok&&clubJoinEnabled(process.env,p.body.restaurantId)?{club:{join:true}}:{}),...(r.ok&&sumillerEnabled(process.env,p.body.restaurantId)?{sumiller:true}:{})})}
    /* C38 · el socio del QR ve su tarjeta y puede salir del club (30/12): dormido salvo SELLOS_TEST y CLUB_ALTA_QR_TEST */
    if(p.body.action==='socio-tarjeta')return send(res,await sellosService({rpc:p.rpc,restaurantId:p.body.restaurantId,secret:env('TRACKING_SECRET')}).socio(p.body.code));
    if(p.body.action==='socio-salir')return send(res,await sociosForget({rpc:p.rpc,restaurantId:p.body.restaurantId,code:p.body.code}));
    if(p.body.action==='club-join')return send(res,await clubJoinService({rpc:p.rpc,restaurantId:p.body.restaurantId}).join(p.body));
    /* C10 · recogida o entrega, hora y puntos al pagar (30/12): dormido salvo PAGO_COMPLETO_TEST */
    if(p.body.action==='pago-opciones')return send(res,await pagoOpciones({rpc:p.rpc,restaurantId:p.body.restaurantId,quien,solo:p.body.solo===true,cp:p.body.cp}));
    /* M08 · mesa que pide ayuda (en rama): llamar al camarero o pedir la cuenta, sin duplicados */
    /* C9 · pedir desde la mesa y pagar en el móvil (30/12): dormido salvo PEDIR_MESA_TEST */
    if(p.body.action==='pedir-mesa-status')return send(res,await pedirMesaStatus({rpc:p.rpc,restaurantId:p.body.restaurantId,cobro:!stripeGate()}));
    if(p.body.action==='cuenta-mesa')return send(res,await cuentaMesa({rpc:p.rpc,restaurantId:p.body.restaurantId,code:p.body.code,sign:signerFactory()}));
    /* C47 · rondas de mesa (2/1): dormido salvo RONDAS_MESA_TEST */
    if(/^ronda-/.test(p.body.action))return send(res,await ronda({rpc:p.rpc,restaurantId:p.body.restaurantId,body:p.body,crea:b=>s.create(b)}));
    if(p.body.action==='mesa-carta')return send(res,await mesaCarta({rpc:p.rpc,restaurantId:p.body.restaurantId,code:p.body.code,solo:p.body.solo===true,cobro:!stripeGate(),sign:signerFactory()}));
    if(p.body.action==='call')return send(res,await tableService({rpc:p.rpc}).call(String(p.body.code||''),p.body.restaurantId,String(p.body.kind||'')));
    if(p.body.action==='table'){const r=await tableService({rpc:p.rpc}).table(String(p.body.code||''),p.body.restaurantId);return send(res,r.ok?{...r,...(sumillerEnabled(process.env,p.body.restaurantId)?{sumiller:true}:{}),...(experienciasEnabled(process.env,p.body.restaurantId)?{experiencias:true}:{}),...(pedirMesaEnabled(process.env,p.body.restaurantId)?{pedir:true}:{}),...(cuentaClaraEnabled(process.env,p.body.restaurantId)?{cuenta:true}:{}),...(recuerdoEnabled(process.env,p.body.restaurantId)?{recuerdo:true}:{})}:r)}
    /* Sala (28/12, lote E): la pantalla del local y los juegos de la espera; dormidos salvo SALA_TEST, nunca en Producción */
    if(p.body.action==='sala-status')return send(res,{status:200,ok:true,enabled:salaEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='salaCarta')return send(res,salaEnabled(process.env,p.body.restaurantId)?await salaCard({rpc:p.rpc},p.body.restaurantId):{status:404,ok:false,reason:'sala'});
    if(p.body.action==='salaEvento')return send(res,salaEventoEnabled(process.env,p.body.restaurantId)?await salaEvento({rpc:p.rpc},p.body.restaurantId,p.body.invitation):{status:404,ok:false,reason:'fiesta'});
    /* C43 · el QR de cada plato (30/12): dormido salvo QR_PLATO_TEST; apagado, el papel abre la carta */
    if(p.body.action==='qr-plato-status')return send(res,{status:200,ok:true,enabled:qrPlatoEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='plato')return send(res,await plato({rpc:p.rpc,restaurantId:p.body.restaurantId,id:p.body.plato,sign:signerFactory()}));
    /* V6 · volver a una versión anterior de la web (30/12): dormida salvo VUELTA_ATRAS_TEST; vuelve la base con la sesión de quien pulsa */
    if(p.body.action==='versiones-status')return send(res,{status:200,ok:true,enabled:moduleOn('VUELTA_ATRAS_TEST',p.body.restaurantId)});
    /* Celebraciones (28/12, lote D): el libro privado y el presupuesto de una fiesta; dormidas salvo CELEBRACIONES_TEST, nunca en Producción */
    if(p.body.action==='celebraciones-status')return send(res,{status:200,ok:true,enabled:celebracionesEnabled(process.env,p.body.restaurantId)});
    /* C49 · la web viva del evento necesita además las celebraciones */
    if(p.body.action==='web-evento-status')return send(res,{status:200,ok:true,enabled:webViva(p.body.restaurantId)});
    if(CELEBRACIONES.includes(p.body.action))return send(res,celebracionesEnabled(process.env,p.body.restaurantId)?await celebraciones({rpc:p.rpc},p.body.restaurantId,p.body):{status:404,ok:false,reason:'celebraciones'});
    /* B54 y B55 · los mensajes de voz de la fiesta (31/12), con las llaves de la cámara. Dormidos salvo VOZ_FIESTA_TEST */
    if(/^voz[A-Z-]/.test(p.body.action)){const on=moduleOn('VOZ_FIESTA_TEST',p.body.restaurantId);if(p.body.action==='voz-status')return send(res,{status:200,ok:true,enabled:on});
      const almacen=on?await almacenFactory('fiesta-voces',{tipo:'audio/wav',tope:3145728}):null;return send(res,almacen?await (await import('./voz-fiesta.mjs')).voz(...await dePase(p,almacen)):{status:404,ok:false,reason:'voz'})}
    /* E5 · la cámara de la fiesta (31/12): fotos de los invitados con carrete y revelado. Dormida salvo CAMARA_FIESTA_TEST */
    if(String(p.body.action).startsWith('camara')){const on=moduleOn('CAMARA_FIESTA_TEST',p.body.restaurantId);if(p.body.action==='camara-status')return send(res,{status:200,ok:true,enabled:on});
      const almacen=on?await almacenFactory('fiesta-fotos'):null;return send(res,almacen?await (await import('./camara-fiesta.mjs')).camara(...await dePase(p,almacen)):{status:404,ok:false,reason:'camara'})}
    /* C05 · lista de espera por QR (en rama): apuntarse, ver la posición y responder a la oferta de mesa */
    if(p.body.action==='espera-status')return send(res,{status:200,ok:true,enabled:waitlistEnabled(process.env,p.body.restaurantId)});
    /* Panel «Equipo y permisos» (#257): dormido salvo EQUIPO_TEST, nunca en Producción */
    /* C45 · el equipo entra en el Studio del ordenador, cada uno con lo suyo (EQUIPO_STUDIO_TEST) */
    if(p.body.action==='equipo-studio-status')return send(res,{status:200,ok:true,enabled:moduleOn('EQUIPO_STUDIO_TEST',p.body.restaurantId)});
    /* V11 · hoja de una página para el equipo del local (HOJA_LOCAL_TEST) */
    if(p.body.action==='hoja-local-status')return send(res,{status:200,ok:true,enabled:moduleOn('HOJA_LOCAL_TEST',p.body.restaurantId)});
    if(p.body.action==='equipo-status')return send(res,{status:200,ok:true,enabled:teamEnabled(process.env,p.body.restaurantId)});
    /* Heroes WOW (24/12): Portal QR, Levitating Banquet y Pizza Cyclone en heroes-wow.html; dormidos salvo HEROES_WOW_TEST, nunca en Producción */
    /* Home comercial (28/12): home-comercial.html; dormida salvo HOME_COMERCIAL_TEST, nunca en Producción. Solo encendida entrega los precios */
    if(p.body.action==='home-status')return send(res,homeEnabled()?{status:200,ok:true,enabled:true,prices:OFFER_PRICES,legal:legalEnabled()}:{status:200,ok:true,enabled:false});
    /* Textos legales (V4): legal.html; dormidos salvo LEGAL_TEST, nunca en Producción hasta tener los nueve datos y el abogado */
    if(p.body.action==='legal-status')return send(res,{status:200,ok:true,enabled:legalEnabled()});
    if(p.body.action==='heroes-status')return send(res,{status:200,ok:true,enabled:heroesEnabled(process.env,p.body.restaurantId)});
    /* Momentos · Pizarra en vivo (27/12): el menú de hoy que el dueño escribe en su móvil; dormida con las demás piezas, nunca en Producción */
    if(p.body.action==='pizarra')return send(res,heroesEnabled(process.env,p.body.restaurantId)?await pizarraService({rpc:p.rpc,restaurantId:p.body.restaurantId}).today():{status:404,ok:false,reason:'pizarra'});
    /* Carta Pop Art Viva (26/12): carta-pop.html, la pestaña del Studio y la carta pública; dormida salvo CARTA_POP_TEST, nunca en Producción */
    if(p.body.action==='carta-pop-status')return send(res,{status:200,ok:true,enabled:cartaPopEnabled(process.env,p.body.restaurantId)});
    /* Katana Viva (28/12): katana-viva.html, su pestaña del Studio y la web pública; dormida salvo KATANA_TEST, nunca en Producción */
    /* F30 · el cliente se lleva lo que probó (1/1/2027). Solo lee la carta. Dormido salvo RECUERDO_TEST */
    if(p.body.action==='recuerdo-status')return send(res,{status:200,ok:true,enabled:recuerdoEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='recuerdo')return send(res,await recuerdo({rpc:p.rpc,restaurantId:p.body.restaurantId,sign:signerFactory()}));
    /* F36 · guía de servicio para el equipo (1/1/2027): privada, se lee en /api/kitchen con sesión. Dormida salvo GUIA_SERVICIO_TEST */
    /* F66 · temperaturas y limpieza (2/1/2027): en /api/kitchen, con sesión. Dormida salvo HIGIENE_TEST */
    if(p.body.action==='higiene-status')return send(res,{status:200,ok:true,enabled:higieneEnabled(process.env,p.body.restaurantId)});
    /* F54 · tus locales (2/1/2027): se leen en /api/kitchen, con sesión. Dormida salvo LOCALES_TEST */
    if(p.body.action==='locales-status')return send(res,{status:200,ok:true,enabled:localesEnabled(process.env,p.body.restaurantId)});
    /* F59 · previsión (2/1/2027): se lee en /api/kitchen, con sesión. Dormida salvo PREVISION_TEST */
    if(p.body.action==='prevision-status')return send(res,{status:200,ok:true,enabled:previsionEnabled(process.env,p.body.restaurantId)});
    /* F57 · compras y mermas (2/1/2027): se apuntan en /api/kitchen, con sesión. Dormida salvo COMPRAS_TEST */
    if(p.body.action==='compras-status')return send(res,{status:200,ok:true,enabled:comprasEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='guia-status')return send(res,{status:200,ok:true,enabled:guiaEnabled(process.env,p.body.restaurantId)});
    /* F63 · vista desde la mesa (1/1/2027): las fotos que ya tienen las mesas, a pantalla completa. Dormida salvo VISTA_MESA_TEST */
    if(p.body.action==='vista-mesa-status')return send(res,{status:200,ok:true,enabled:moduleOn('VISTA_MESA_TEST',p.body.restaurantId,process.env)});
    /* La casa abierta (29/12): dormida salvo CASA_ABIERTA_TEST, nunca en Producción */
    if(p.body.action==='casa-abierta-status')return send(res,{status:200,ok:true,enabled:casaAbiertaEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='fotos-nube-status')return send(res,{status:200,ok:true,enabled:fotosNubeEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='archivo-etiquetas-status')return send(res,{status:200,ok:true,enabled:archivoEtiquetasEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='carta-pantalla-status')return send(res,{status:200,ok:true,enabled:cartaPantallaEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='katana-status')return send(res,{status:200,ok:true,enabled:katanaEnabled(process.env,p.body.restaurantId)});
    /* Vídeo de tus platos (28/12, M14): video-platos.html y su pestaña del Studio; dormido salvo VIDEO_PLATOS_TEST, nunca en Producción */
    /* La Entrada y La Cuerda de la Casa (28/12, lote B): dormidas salvo ENTRADA_CUERDA_TEST, nunca en Producción */
    /* El tocadiscos de las noches (28/12, lote F): dormido salvo TOCADISCOS_TEST, nunca en Producción */
    if(p.body.action==='disco-status')return send(res,{status:200,ok:true,enabled:tocadiscosEnabled(process.env,p.body.restaurantId)});
    /* Monta tu bol (28/12): dormida salvo BOL_TEST, nunca en Producción */
    if(p.body.action==='bol-status')return send(res,{status:200,ok:true,enabled:bolEnabled(process.env,p.body.restaurantId)});
    /* La hamburguesa al scroll (28/12): dormida salvo HAMBURGUESA_TEST, nunca en Producción */
    if(p.body.action==='hamburguesa-status')return send(res,{status:200,ok:true,enabled:hamburguesaEnabled(process.env,p.body.restaurantId)});
    /* El pasillo de los recuerdos (28/12): dormido salvo PASILLO_TEST, nunca en Producción */
    if(p.body.action==='pasillo-status')return send(res,{status:200,ok:true,enabled:pasilloEnabled(process.env,p.body.restaurantId)});
    /* La rueda de los años (28/12, lote F): dormida salvo RUEDA_TEST, nunca en Producción */
    if(p.body.action==='rueda-status')return send(res,{status:200,ok:true,enabled:ruedaEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='entrada-status')return send(res,{status:200,ok:true,enabled:entradaCuerdaEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='taller-status')return send(res,{status:200,ok:true,enabled:tallerEnabled()});
    /* Publicar en redes (C26, 29/12): pestaña del Studio; dormida salvo PUBLICAR_REDES_TEST. No manda ni publica nada */
    /* Compartir un plato (C11, 30/12): botón de la ficha; dormido salvo COMPARTIR_PLATO_TEST. La web pública lo sabe por la publicación */
    if(p.body.action==='compartir-status')return send(res,{status:200,ok:true,enabled:moduleOn('COMPARTIR_PLATO_TEST',p.body.restaurantId)});
    if(p.body.action==='redes-status')return send(res,{status:200,ok:true,enabled:moduleOn('PUBLICAR_REDES_TEST',p.body.restaurantId)});
    if(p.body.action==='video-status')return send(res,{status:200,ok:true,enabled:videoPlatosEnabled(process.env,p.body.restaurantId)});
    if(['wait','waitStatus','waitAnswer'].includes(p.body.action)&&!waitlistEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'espera'});
    /* M17 · reserva pública desde la web del local (26/12): dormida salvo RESERVAS_PUBLICAS_TEST, nunca en Producción. Sin avisos ni cobros */
    if(p.body.action==='reserva-status')return send(res,{status:200,ok:true,enabled:reservasPublicasEnabled(process.env,p.body.restaurantId)});
    if(['reservaSlots','reservaBook','reservaLookup'].includes(p.body.action)&&!reservasPublicasEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'reservas'});
    if(p.body.action==='reservaTicket'){
      if(!entradaCuerdaEnabled(process.env,p.body.restaurantId)||!reservasPublicasEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'reservas'});
      return send(res,await reservasPublicasService({rpc:p.rpc}).ticket(p.body.restaurantId,p.body));
    }
    /* C7 · el recordatorio de la reserva (30/12): dormido salvo RECORDATORIO_TEST. No envía nada; el cliente puede cancelar la suya */
    if(p.body.action==='recordatorio-status')return send(res,{status:200,ok:true,enabled:recordatorioEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='reservaCancel')return send(res,await recordatorioService({rpc:p.rpc,restaurantId:p.body.restaurantId}).cancel(p.body));
    if(p.body.action==='reservaSlots')return send(res,await reservasPublicasService({rpc:p.rpc}).slots(p.body.restaurantId,p.body));
    if(p.body.action==='reservaBook')return send(res,await reservasPublicasService({rpc:p.rpc}).book(p.body.restaurantId,p.body));
    if(p.body.action==='reservaLookup')return send(res,await reservasPublicasService({rpc:p.rpc}).lookup(p.body.restaurantId,p.body));
    /* F42 · extras antes de venir (1/1/2027): el cliente añade algo a su reserva; dormido salvo EXTRAS_RESERVA_TEST. No cobra. docs/EXTRAS-ANTES-DE-VENIR.md */
    if(p.body.action==='extras-status')return send(res,{status:200,ok:true,enabled:extrasEnabled(process.env,p.body.restaurantId)});
    if(p.body.action==='extras'||p.body.action==='extras-guarda'){
      if(!extrasEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const x=extrasService({rpc:p.rpc,restaurantId:p.body.restaurantId,sign:signerFactory()});return send(res,p.body.action==='extras'?await x.mira(p.body):await x.guarda(p.body));
    }
    if(p.body.action==='wait')return send(res,await waitlistService({rpc:p.rpc}).join(p.body.restaurantId,p.body));
    if(p.body.action==='waitStatus')return send(res,await waitlistService({rpc:p.rpc}).status(String(p.body.ticket||'')));
    if(p.body.action==='waitAnswer')return send(res,await waitlistService({rpc:p.rpc}).answer(String(p.body.ticket||''),String(p.body.answer||'')));
    /* Atención 24/7 (fase 2): datos reales publicados para el asistente de WhatsApp e Instagram */
    if(p.body.action==='facts')return send(res,await factsService({rpc:p.rpc,restaurantId:p.body.restaurantId,baseUrl:env('PUBLIC_BASE_URL')}).facts());
    if(p.body.action==='confirm')return send(res,await s.confirm(String(p.body.quoteId||''),{accept:String(p.body.accept||'')}));
    return send(res,await s.create(p.body));
  }catch{return send(res,{status:502,ok:false,reason:'retry'})}
}

/* Stripe: en Preview solo claves de prueba (como la facturación) */
function stripeGate(){
  const k=env('STRIPE_SECRET_KEY')||'';
  if(!/^(sk|rk)_(test|live)_/.test(k))return 'clave de Stripe no configurada';
  if(env('VERCEL_ENV')!=='production'&&!/^(sk|rk)_test_/.test(k))return 'en Preview solo se admiten claves de prueba';
  if(!/^https:\/\//.test(env('PUBLIC_BASE_URL')||''))return 'PUBLIC_BASE_URL no configurada';
  return null;
}
export let stripeFactory=()=>stripeConnect({secretKey:env('STRIPE_SECRET_KEY')});
export const setStripeFactory=f=>{stripeFactory=f};
const connect=rpc=>connectService({stripe:stripeFactory(),rpc,baseUrl:env('PUBLIC_BASE_URL')});

/* POST /api/orders  {restaurantId, quoteId, lines, contact, successUrl?, cancelUrl?} · cabecera Idempotency-Key
   Crea el pedido (FS11) y abre su pago en la cuenta del restaurante (Connect). */
export async function orders(req,res){
  const p=await prepare(req,res);if(!p)return;
  if(p.body.action==='acciones-participar'){
    if(!participarOn(p.body.restaurantId))return send(res,{status:404,ok:false,reason:'accion'});
    try{
      const {participar}=await import('./acciones.mjs');
      const user=await userResolver(req.headers.authorization);
      const freno=await frenoAcciones(p,user,'alta');if(freno)return send(res,freno);
      return send(res,await participar({...p,user,juegoOn:juegoOn(p.body.restaurantId),almacen:await almacenDe(p.body.restaurantId)}));
    }catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  if(p.body.action==='acciones-obra'){
    try{
      const almacen=await almacenDe(p.body.restaurantId);
      if(!almacen)return send(res,{status:404,ok:false,reason:'accion'});
      const {obraPropia}=await import('./acciones-medios.mjs');
      const user=await userResolver(req.headers.authorization);
      const freno=await frenoAcciones(p,user,'gesto');if(freno)return send(res,freno);
      return send(res,await obraPropia({...p,user,almacen}));
    }catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  if(p.body.action==='acciones-referido'){
    if(!referidosOn(p.body.restaurantId))return send(res,{status:404,ok:false,reason:'accion'});
    try{
      const {invitacion}=await import('./acciones-referidos.mjs');
      const user=await userResolver(req.headers.authorization);
      const freno=await frenoAcciones(p,user,'gesto');if(freno)return send(res,freno);
      return send(res,await invitacion({...p,user}));
    }catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  if(p.body.action==='acciones-jugar'){
    if(!juegoOn(p.body.restaurantId))return send(res,{status:404,ok:false,reason:'accion'});
    try{
      const {jugar}=await import('./acciones-juego.mjs');
      const user=await userResolver(req.headers.authorization);
      const freno=await frenoAcciones(p,user,'gesto');if(freno)return send(res,freno);
      return send(res,await jugar({...p,user}));
    }catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  if(p.body.action==='acciones-premio'){
    if(!participarOn(p.body.restaurantId))return send(res,{status:404,ok:false,reason:'accion'});
    try{
      const {miPremio}=await import('./acciones-entrega.mjs');
      const user=await userResolver(req.headers.authorization);
      const freno=await frenoAcciones(p,user,'gesto');if(freno)return send(res,freno);
      return send(res,await miPremio({...p,user}));
    }catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  if(p.body.action==='acciones-studio'){
    const id=p.body.restaurantId,parada=paradaOn(id),ensayo=process.env.VERCEL_ENV!=='production';
    if(!parada&&!accionesOn(id))return send(res,{status:404,ok:false,reason:'apagado'});
    try{
      const {accionesStudio}=await import('./acciones.mjs');
      const user=await userResolver(req.headers.authorization);
      return send(res,await accionesStudio({...p,user,parada,frenoOn:frenoOn(id),limpiezaOn:limpiezaOn(id),fichaOn:fichaOn(id),referidosOn:referidosOn(id),juegoOn:juegoOn(id),
        fuentesOn:parada||moduleOn('ACCIONES_FUENTES_TEST',id),mensajesOn:!parada&&moduleOn('ACCIONES_MENSAJES_TEST',id),atencionOn:parada||moduleOn('ACCIONES_ATENCION_TEST',id),
        copias:ensayo&&!parada&&moduleOn('ACCIONES_PUBLICAR_TEST',id)?await almacenFactory():null,almacen:parada?await almacenFactory():await almacenDe(id),
        base:'https://'+String(req.headers.host||'ensayo.invalid').replace(/[^\w.:-]/g,'')}));
    }catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  if(String(p.body.action).startsWith('acciones-'))return send(res,accionDesconocida);
  /* FS14: cuenta del cliente (sesión de Supabase con enlace por correo) y búsqueda de clientes en Studio */
  if(String(p.body.action||'').startsWith('me')||p.body.action==='customers'){
    try{
      const user=await userResolver(req.headers.authorization);
      const c=customersService({rpc:p.rpc,restaurantId:p.body.restaurantId}),b=p.body;
      if(b.action==='me-enter')return send(res,await c.enter(user));
      if(b.action==='me-update')return send(res,await c.update(user,b.patch||{}));
      if(b.action==='me-export')return send(res,await c.exportMine(user));
      if(b.action==='me-erase')return send(res,await c.erase(user,{confirm:b.confirm}));
      const stamps=()=>sellosService({rpc:p.rpc,restaurantId:b.restaurantId,secret:env('TRACKING_SECRET')});   /* C5: dormida salvo SELLOS_TEST */
      if(b.action==='me-sellos')return send(res,await stamps().mine(user));
      if(b.action==='me-socio')return send(res,await stamps().link(user,b.code));   /* C38: las visitas del móvil pasan a la cuenta */
      const games=()=>juegosService({rpc:p.rpc,restaurantId:b.restaurantId,secret:env('TRACKING_SECRET')});   /* C6: dormido salvo JUEGOS_TEST */
      if(b.action==='me-juegos')return send(res,b.event?await games().play(user,{event:b.event,accept:b.accept}):await games().mine(user));
      if(b.action==='customers'){
        if(!user)return send(res,{status:401,ok:false,reason:'session'});
        const roles=await p.rpc('staff_actor',{p_restaurant:b.restaurantId,p_user:user.id})||{};
        const actor={kind:'staff',userId:user.id,orgId:b.restaurantId,roles,mfaAt:user.aal==='aal2'?Date.now():null};
        if(b.sellos){const s=stamps(),op={leer:s.read,poner:s.stamp,canjear:s.redeem}[b.sellos];return send(res,op?await op(actor,b.code):{status:422,ok:false,reason:'sellos'})}
        if(b.juegos){const g=games(),op={leer:()=>g.read(actor,b.code),entregar:()=>g.give(actor,b.code,b.ticket),ver:()=>g.report(actor,b.game),sortear:()=>g.draw(actor,b.game)}[b.juegos];return send(res,op?await op():{status:422,ok:false,reason:'juegos'})}
        if(b.club)return send(res,await c.club(actor));
        if(b.reactivation)return send(res,await c.reactivation(actor,{days:b.days}));
        return send(res,await c.staffSearch(actor,b.q,{full:b.full===true}));
      }
      return send(res,await c.me(user));
    }catch{return send(res,{status:502,ok:false,reason:'retry'})}
  }
  /* FS13: {restaurantId, action:'track', ref, token} — seguimiento del cliente; no necesita Stripe */
  if(p.body.action==='track'){
    const secret=env('TRACKING_SECRET');if(!secret)return send(res,{status:503,ok:false,reason:'seguimiento no configurado'});
    try{const r=await trackingService({rpc:p.rpc,secret,puestos:moduleOn('BARRA_COCINA_TEST',p.body.restaurantId)}).view(String(p.body.ref||''),String(p.body.token||''),{restaurantId:p.body.restaurantId});
      if(!r.ok)return send(res,r);
      /* Web Push: con el mismo enlace válido, el cliente puede activar avisos en su móvil */
      if(p.body.subscribe){
        const sub=p.body.subscribe;
        if(!/^https:\/\//.test(String(sub?.endpoint||''))||!sub?.keys?.p256dh||!sub?.keys?.auth)return send(res,{status:422,ok:false,reason:'subscription'});
        return send(res,await p.rpc('push_subscribe',{p_ref:r.order.ref,p_sub:{endpoint:String(sub.endpoint).slice(0,1000),keys:{p256dh:String(sub.keys.p256dh),auth:String(sub.keys.auth)}}}));
      }
      return send(res,{...r,pushKey:env('VAPID_PUBLIC_KEY')||null})}catch{return send(res,{status:502,ok:false,reason:'retry'})}
  }
  const sg=stripeGate();if(sg)return send(res,{status:503,ok:false,reason:sg});
  try{
    const s=ordersService({rpc:p.rpc,restaurantId:p.body.restaurantId});
    const {quoteId,lines,contact}=p.body;
    const r=await s.create({quoteId},{idempotencyKey:req.headers['idempotency-key'],body:{lines,contact}});
    if(!r.ok||r.order?.payment!=='pending')return send(res,r);
    /* comprador con sesión (FS14): el pedido queda en su cuenta si el correo coincide con el verificado */
    if(req.headers.authorization){try{const u=await userResolver(req.headers.authorization);if(u?.emailVerified)await customersService({rpc:p.rpc,restaurantId:p.body.restaurantId}).enter(u)}catch{}}
    const tsecret=env('TRACKING_SECRET');
    const trackingToken=tsecret?await trackingService({rpc:p.rpc,secret:tsecret}).token(r.order.ref):null;
    const back=env('PUBLIC_BASE_URL')+'/seguimiento.html?r='+encodeURIComponent(p.body.restaurantId)+'&pedido='+encodeURIComponent(r.order.ref);
    const q=pagoCompletoOn(p.body.restaurantId)?await p.rpc('quotes_get',{p_restaurant:p.body.restaurantId,p_id:String(quoteId)}):null;
    const pay=await connect(p.rpc).checkout({attemptId:r.attempt.id,...(q?.quote?.breakdown?.pointsMinor?{expiresAt:caducaEn(q)}:{}),successUrl:back+'&pago=vuelta',cancelUrl:back+'&pago=cancelado'});
    if(!pay.ok)return send(res,{...r,status:409,ok:false,reason:pay.reason});
    return send(res,{...r,url:pay.location,...(trackingToken?{trackingToken}:{})});
  }catch(e){logFailure('orders',e,{restaurantId:p.body.restaurantId});return send(res,{status:502,ok:false,reason:'retry'})}
}

/* POST /api/payments/events · webhook de «Cuentas conectadas» de Stripe (cuerpo original) */
export async function paymentEvents(req,res){
  if(req.method!=='POST')return send(res,{status:405,ok:false,reason:'method'});
  const g=gate()||stripeGate();if(g)return send(res,{status:503,ok:false,reason:g});
  const rpc=base();if(!rpc)return send(res,{status:503,ok:false,reason:'almacenamiento no configurado'});
  const raw=await new Promise(ok=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>ok(Buffer.concat(c)));req.on('error',()=>ok(Buffer.alloc(0)))});
  try{
    const r=await connect(rpc).handleStripeEvent(raw,req.headers['stripe-signature'],env('STRIPE_CONNECT_WEBHOOK_SECRET'));
    /* pedido recién cobrado → correo de confirmación con seguimiento (no bloquea: si falla, se anota) */
    if(r?.ok&&r.order?.payment==='captured'&&!r.duplicate&&!r.repeat)await notify(rpc).confirmation(r.order.ref).catch(()=>null);
    /* cobro o devolución → TPV del local (dormido). El local sale del pedido pagado, no del navegador. Si falla, queda en su cola: el aviso del banco se contesta igual */
    if(r?.ok&&r.order?.ref&&!r.duplicate)await afterPayment(rpc,r.order.ref).catch(()=>null);
    return send(res,r);
  }
  catch(e){logFailure('payments/events',e);return send(res,{status:500,ok:false,reason:'retry'})}   /* Stripe reintentará */
}

/* POST /api/connect  {restaurantId, action:'onboard'|'status'} · solo el DUEÑO del restaurante (token de Supabase) */
export let userResolver=h=>supabaseUser(h,{url:serverSupabaseUrl(),apikey:serverPublishableKey()});
export const setUserResolver=f=>{userResolver=f};
export let ownerLookup=id=>{const url=serverSupabaseUrl();return supabaseBillingStore({url,secretKey:env('SUPABASE_SECRET_KEY')}).getRestaurant(id)};
export const setOwnerLookup=f=>{ownerLookup=f};
export async function connectRoute(req,res){
  const p=await prepare(req,res);if(!p)return;
  const sg=stripeGate();if(sg)return send(res,{status:503,ok:false,reason:sg});
  try{
    const user=await userResolver(req.headers.authorization);
    if(!user)return send(res,{status:401,ok:false,reason:'session'});
    const rec=await ownerLookup(p.body.restaurantId);
    if(!rec||rec.ownerId!==user.id)return send(res,{status:404,ok:false,reason:'restaurant'});   /* ajeno = inexistente */
    const c=connect(p.rpc);
    if(p.body.action==='status')return send(res,await c.refresh({restaurantId:rec.id}));
    const r=await c.onboard({restaurantId:rec.id,email:user.email,name:String(p.body.name||'').slice(0,80)||null});
    return send(res,r.location?{status:200,ok:true,url:r.location}:r);
  }catch(e){logFailure('connect',e,{restaurantId:p.body.restaurantId,action:p.body.action});return send(res,{status:502,ok:false,reason:'stripe'})}
}

/* POST /api/kitchen  {restaurantId, action:'list'|'transition'|'since', ...} · personal con sesión de Supabase (FS08+FS12) */
import {kitchenService} from './kitchen.mjs';
import {reparto} from '../commerce/puestos.mjs';
import {pricingFromSnapshot} from './quotes.mjs';
import {signAttention} from './atencion-link.mjs';
import {pizarraService} from './pizarra.mjs';
import {salaCard,salaEnabled,salaEvento,salaEventoEnabled} from './sala.mjs';
import {respuestasService,respuestasEnabled} from './respuestas-publicadas.mjs';
/* M17 · libro de reservas dormido (Lote D, 22/12/2026): la tabla es candidata; sin RESERVATIONS_BOOK_TEST=1, o en Producción,
   Studio no monta el panel. */
export const reservationsBookEnabled=(e=process.env,id)=>moduleOn('RESERVATIONS_BOOK_TEST',id,e);
/* Panel «Equipo y permisos» (#257) dormido (Muse 23/12 14:05): sin EQUIPO_TEST=1, o en Producción, el Studio no lo monta. */
export const teamEnabled=(e=process.env,id)=>moduleOn('EQUIPO_TEST',id,e);
export const homeEnabled=(e=process.env)=>e.HOME_COMERCIAL_TEST==='1'&&e.VERCEL_ENV!=='production';
export const legalEnabled=(e=process.env)=>e.LEGAL_TEST==='1'&&e.VERCEL_ENV!=='production';
export const heroesEnabled=(e=process.env,id)=>moduleOn('HEROES_WOW_TEST',id,e);
export const cartaPopEnabled=(e=process.env,id)=>moduleOn('CARTA_POP_TEST',id,e);
export const casaAbiertaEnabled=(e=process.env,id)=>moduleOn('CASA_ABIERTA_TEST',id,e);
/* Mis fotos en la cuenta (29/12): DORMIDO con FOTOS_NUBE_TEST. */
export const fotosNubeEnabled=(e=process.env,id)=>moduleOn('FOTOS_NUBE_TEST',id,e);
/* El archivo de etiquetas (29/12): DORMIDO con ARCHIVO_ETIQUETAS_TEST. */
export const archivoEtiquetasEnabled=(e=process.env,id)=>moduleOn('ARCHIVO_ETIQUETAS_TEST',id,e);
export const cartaPantallaEnabled=(e=process.env,id)=>moduleOn('CARTA_PANTALLA_TEST',id,e);
export const katanaEnabled=(e=process.env,id)=>moduleOn('KATANA_TEST',id,e);
export const tocadiscosEnabled=(e=process.env,id)=>moduleOn('TOCADISCOS_TEST',id,e);
export const bolEnabled=(e=process.env,id)=>moduleOn('BOL_TEST',id,e);
export const hamburguesaEnabled=(e=process.env,id)=>moduleOn('HAMBURGUESA_TEST',id,e);
export const pasilloEnabled=(e=process.env,id)=>moduleOn('PASILLO_TEST',id,e);
export const ruedaEnabled=(e=process.env,id)=>moduleOn('RUEDA_TEST',id,e);
export const entradaCuerdaEnabled=(e=process.env,id)=>moduleOn('ENTRADA_CUERDA_TEST',id,e);
export const tallerEnabled=(e=process.env)=>e.TALLER_TEST==='1'&&e.VERCEL_ENV==='preview';
export const videoPlatosEnabled=(e=process.env,id)=>moduleOn('VIDEO_PLATOS_TEST',id,e);
export let uploadFactory=()=>{const url=serverSupabaseUrl(),key=env('SUPABASE_SECRET_KEY');return url&&key?uploadSigner({url,secretKey:key}):async()=>null};
export let publishFactory=url=>publisher({url,apikey:serverPublishableKey()});
export const setMovilFactories=f=>{if(f.upload)uploadFactory=f.upload;if(f.publish)publishFactory=f.publish};
export async function kitchen(req,res){
  const p=await prepare(req,res);if(!p)return;
  try{
    const user=await userResolver(req.headers.authorization);
    if(!user)return send(res,{status:401,ok:false,reason:'session'});
    if(p.body.action==='reservations-status')return send(res,{status:200,ok:true,enabled:reservationsBookEnabled(process.env,p.body.restaurantId)});
    /* M17 · ajustes de la reserva pública en el Studio (26/12): mismo interruptor, con sesión */
    if(p.body.action==='reservas-publicas-status')return send(res,{status:200,ok:true,enabled:reservasPublicasEnabled(process.env,p.body.restaurantId)});
    /* C7 · el recordatorio en el Studio (30/12): solo el dueño, simulado, dormido salvo RECORDATORIO_TEST */
    if(p.body.action==='recordatorio'||p.body.action==='recordatorio-guardar'){
      const c=recordatorioService({rpc:p.rpc,restaurantId:p.body.restaurantId});
      return send(res,p.body.action==='recordatorio'?await c.panel(user):await c.save(user,p.body));
    }
    /* Momentos · Pizarra en vivo (27/12): leer y escribir el menú de hoy, con sesión y rol; mismo interruptor */
    if(p.body.action==='pizarra-leer'||p.body.action==='pizarra-guardar'){
      if(!heroesEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'pizarra'});
      const z=pizarraService({rpc:p.rpc,restaurantId:p.body.restaurantId});
      return send(res,p.body.action==='pizarra-leer'?await z.read(user):await z.save(user,p.body));
    }
    /* F54 · tus locales: salen de la cuenta, no de lo que pida la página. Cada uno, solo si la tiene encendida */
    if(p.body.action==='locales'&&!localesEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
    if(p.body.action==='locales')return send(res,await localesService({rpc:p.rpc,awake:id=>localesEnabled(process.env,id)}).lee(user));
    /* Studio móvil (27/12): el equipo edita el mismo borrador desde el teléfono. Dormido salvo STUDIO_MOVIL_TEST, nunca en Producción */
    if(String(p.body.action||'').startsWith('movil-')){
      if(!movilEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'movil'});
      const url=serverSupabaseUrl(),b=p.body;
      return send(res,await movilService({rpc:p.rpc,restaurantId:b.restaurantId,sign:signerFactory(),signUpload:uploadFactory(),publish:publishFactory(url),cellar:bodegaMovilEnabled(process.env,p.body.restaurantId),agotar:agotadoEnabled(process.env,b.restaurantId),marca:moduleOn('MARCA_TEST',b.restaurantId),idiomas:moduleOn('TRADUCCIONES_TEST',b.restaurantId),lookup:savedLookup({rpc:p.rpc}),awake:id=>movilEnabled(process.env,id),
        team:(u,x)=>kitchenService({rpc:p.rpc,restaurantId:b.restaurantId,sites:[]}).team(u,x)}).handle(user,req.headers.authorization,b));
    }
    /* M12 · «Probar respuestas» (26/12): solo el dueño, solo con ATENCION_RESPUESTAS_TEST=1 y nunca en Producción.
       Responde con la carta PUBLICADA; alérgenos, quejas, pagos y reservas concretas se derivan siempre. */
    if(p.body.action==='respuestas-status'||p.body.action==='respuestas-probar'){
      const rec=await ownerLookup(p.body.restaurantId);
      if(!user.id||!rec||rec.ownerId!==user.id)return send(res,{status:404,ok:false,reason:'restaurant'});
      if(p.body.action==='respuestas-status')return send(res,{status:200,ok:true,enabled:respuestasEnabled(process.env,p.body.restaurantId)});
      if(!respuestasEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'respuestas'});
      return send(res,await respuestasService({rpc:p.rpc,restaurantId:rec.id,baseUrl:env('PUBLIC_BASE_URL')}).ask(p.body.question));
    }
    if(p.body.action==='atencion-link'||p.body.action==='atencion-status'){
      const rec=await ownerLookup(p.body.restaurantId);
      if(!user.id||!rec||rec.ownerId!==user.id)return send(res,{status:404,ok:false,reason:'restaurant'});
      /* Interruptor apagado por defecto: sin ATTENTION_APP_ORIGIN válido, o en Producción, no hay Atención 24/7. */
      const destination=process.env.ATTENTION_APP_ORIGIN;
      const ready=!(process.env.VERCEL_ENV==='production'||!destination?.startsWith('https://')||
        !URL.canParse(destination)||new URL(destination).origin!==destination||
        destination==='https://restaurant-atencion-247.vercel.app'||
        (process.env.ATTENTION_SYNC_TEST==='1'&&rec.id!==process.env.ATTENTION_RESTAURANT_ID));
      if(p.body.action==='atencion-status')return send(res,{status:200,ok:true,enabled:ready});
      if(!ready)return send(res,{status:503,ok:false,reason:'atencion'});
      const link=signAttention(rec.id,p.body.name);
      return send(res,link?{status:200,ok:true,link,destination}:{status:503,ok:false,reason:'atencion'});
    }
    const ctx=await p.rpc('quotes_context',{p_restaurant:p.body.restaurantId});
    const sites=ctx?.publication?pricingFromSnapshot(ctx.publication.snapshot).sites:[];
    const k=kitchenService({rpc:p.rpc,restaurantId:p.body.restaurantId,tzOf:id=>sites.find(s=>s.id===id)?.timezone||'Europe/Madrid',sites,
      puestos:ctx?.publication&&moduleOn('BARRA_COCINA_TEST',p.body.restaurantId)?reparto(ctx.publication.snapshot):null});   /* C39 */
    const b=p.body;
    if(b.action==='transition'||b.action==='part'){
      const r=b.action==='part'?await k.part(user,String(b.orderId||''),{station:String(b.station||''),from:String(b.from||''),to:String(b.to||'')})
        :await k.transition(user,String(b.orderId||''),{expectedVersion:Number(b.expectedVersion),to:String(b.to||'')});
      /* recogido o entregado → petición de opinión, solo si el cliente la aceptó */
      if(r.ok&&['picked_up','delivered'].includes(r.order?.status))await notify(p.rpc).review(r.order.ref).catch(()=>null);
      if(r.ok&&(b.action!=='part'||r.order.status==='ready'))await pushStatus({rpc:p.rpc,push:push(),ref:r.order.ref,status:r.order.status,mesa:!!r.order.mesa,
        url:`/seguimiento.html?r=${encodeURIComponent(b.restaurantId)}&pedido=${encodeURIComponent(r.order.ref)}`}).catch(()=>null);
      return send(res,r);
    }
    if(b.action==='places'){   /* Studio: sugerencias de Google para dar de alta un productor (dueño, encargado o editor) */
      const roles=await p.rpc('staff_actor',{p_restaurant:b.restaurantId,p_user:user.id})||{};
      if(!Object.values(roles).some(r=>['owner','manager','editor'].includes(r)))return send(res,{status:403,ok:false,reason:'role'});
      return send(res,await placesClient({apiKey:env('GOOGLE_PLACES_API_KEY'),fetchImpl:placesFetch}).search(b.q));
    }
    const agotar=agotadoEnabled(process.env,b.restaurantId);   /* C46 */
    if(b.action==='agotados'||b.action==='agotar'){
      if(!agotar)return send(res,{status:404,ok:false,reason:'off'});
      const x=agotadoService({rpc:rpcFactory(),restaurantId:b.restaurantId});
      return send(res,b.action==='agotados'?await x.lista(user):await x.pon(user,{dishId:b.dishId,out:b.out,manana:b.manana}));
    }
    if(b.action==='cierre'||b.action==='cierre-cerrar'){   /* F24 */
      if(!cierreEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const c=cierreService({rpc:p.rpc,restaurantId:b.restaurantId,sites,ingest:()=>k.ingest()});
      return send(res,b.action==='cierre'?await c.lee(user):await c.cierra(user,b.decisions));
    }
    if(b.action==='prevision')return send(res,previsionEnabled(process.env,b.restaurantId)?await previsionService({rpc:p.rpc,restaurantId:b.restaurantId,sites}).lee(user):{status:404,ok:false,reason:'off'});   /* F59 */
    if(['higiene','higiene-apunta','higiene-tacha','higiene-lista'].includes(b.action)){   /* F66 */
      if(!higieneEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const g=higieneService({rpc:p.rpc,restaurantId:b.restaurantId,sites});return send(res,await g[{higiene:'lee','higiene-apunta':'apunta','higiene-tacha':'tacha','higiene-lista':'lista'}[b.action]](user,b));
    }
    if(['compras','compras-apunta','compras-quita','compras-precio'].includes(b.action)){   /* F57 */
      if(!comprasEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const c=comprasService({rpc:p.rpc,restaurantId:b.restaurantId,sites});return send(res,b.action==='compras'?await c.lee(user):b.action==='compras-apunta'?await c.apunta(user,b):b.action==='compras-quita'?await c.quita(user,b):await c.precio(user,b));
    }
    if(b.action==='guia'||b.action==='guia-guarda'){   /* F36 */
      if(!guiaEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const g=guiaService({rpc:p.rpc,restaurantId:b.restaurantId,sign:signerFactory()});return send(res,b.action==='guia'?await g.lee(user):await g.guarda(user,b));
    }
    if(b.action==='extras'||b.action==='extras-listo'||b.action==='extras-ajustes'){   /* F42 */
      if(!extrasEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const x=extrasService({rpc:p.rpc,restaurantId:b.restaurantId,sign:signerFactory()});
      return send(res,b.action==='extras'?await x.lee(user):b.action==='extras-listo'?await x.listo(user,b):await x.ajusta(user,b));
    }
    if(b.action==='terraza'||b.action==='terraza-mueve'){   /* F38 */
      if(!terrazaEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const x=terrazaService({rpc:p.rpc,restaurantId:b.restaurantId,sites});return send(res,b.action==='terraza'?await x.lee(user):await x.mueve(user,b));
    }
    if(b.action==='llegada'||b.action==='llegada-sentar'||b.action==='llegada-libre'){   /* F23 */
      if(!llegadaEnabled(process.env,b.restaurantId))return send(res,{status:404,ok:false,reason:'off'});
      const l=llegadaService({rpc:p.rpc,restaurantId:b.restaurantId,sites});
      return send(res,b.action==='llegada'?await l.lee(user):b.action==='llegada-libre'?await l.libera(user,b.id):await l.sienta(user,b));
    }
    const ritmo=ritmoEnabled(process.env,b.restaurantId);
    if(b.action==='ritmo'||b.action==='ritmo-tope'||b.action==='ritmo-freno'){   /* F39: con los locales sin frenar, para decir a qué hora se recogería con cada freno */
      if(!ritmo)return send(res,{status:404,ok:false,reason:'off'});
      const raw=rpcFactory(),c=await raw('quotes_context',{p_restaurant:b.restaurantId}),booked=new Map();for(const x of c?.bookings||[]){if(!booked.has(x.locationId))booked.set(x.locationId,new Map());booked.get(x.locationId).set(x.slot,x.booked)}
      const s=ritmoService({rpc:raw,restaurantId:b.restaurantId,sites:c?.publication?pricingFromSnapshot(c.publication.snapshot).sites:[],booked,ingest:()=>k.ingest()}),l=String(b.locationId||'');
      return send(res,b.action==='ritmo'?await s.lee(user,l):b.action==='ritmo-tope'?await s.tope(user,l,b.platos):await s.frena(user,l,b));
    }
    if(b.action==='locations'){const l=await k.locations(user);return send(res,l.ok&&(agotar||ritmo)?{...l,...(agotar?{agotar:true}:{}),...(ritmo?{ritmo:true}:{})}:l)}
    if(b.action==='team')return send(res,await k.team(user,{op:b.op,email:b.email,locationId:b.locationId,role:b.role,userId:b.userId}));
    if(b.action==='since')return send(res,await k.since(user,String(b.locationId||''),Number(b.lastSeq)||0));
    const board=await k.list(user,{locationId:String(b.locationId||''),q:String(b.q||''),status:b.status||null,mode:b.mode||null,date:b.date||null});
    /* la bandeja abierta empuja los reintentos al TPV (dormido): uno por refresco, y nunca deja la cocina sin respuesta */
    if(board.ok&&outEnabled(process.env,p.body.restaurantId))await posOutService({rpc:p.rpc,restaurantId:b.restaurantId,callMs:3000}).drain({budgetMs:3500,max:1}).catch(()=>null);
    return send(res,board);
  }catch{return send(res,{status:502,ok:false,reason:'retry'})}
}

/* POST /api/pos — ficha 56. Dos usos en una sola función (límite de funciones de Vercel):
   · con cabecera X-Signature y ?restaurant=<id>: aviso firmado del TPV o del sistema de reservas del local;
   · con sesión del DUEÑO: {restaurantId, action:'status'|'connect'|'reconcile', ...}. */
import {posService,weekEnabled,pairsEnabled} from './pos.mjs';
import {posOutService,outEnabled,afterPayment,round,roundKey,alertMail} from './pos-out.mjs';
import {customersService,clubJoinService,clubJoinEnabled} from './customers.mjs';
import {placesClient} from './places.mjs';
import {verifySquare,toLedgerEvent} from './square.mjs';
import {notifier,resendClient,pushStatus,pushClient} from './notify.mjs';
export let push=()=>pushClient({publicKey:env('VAPID_PUBLIC_KEY'),privateKey:env('VAPID_PRIVATE_KEY')});
export const setPush=f=>{push=f};
export let notify=rpc=>notifier({rpc,send:resendClient({apiKey:env('RESEND_API_KEY'),from:env('RESEND_FROM')}),baseUrl:env('PUBLIC_BASE_URL'),trackingSecret:env('TRACKING_SECRET')});
export const setNotify=f=>{notify=f};
export let placesFetch=(...a)=>globalThis.fetch(...a);
export const setPlacesFetch=f=>{placesFetch=f};
import {trackingService} from './tracking.mjs';
const MAX_POS=64*1024;
export let ownerMail=()=>resendClient({apiKey:env('RESEND_API_KEY'),from:env('RESEND_FROM')});
export const setOwnerMail=f=>{ownerMail=f};
export async function pos(req,res){
  /* la ronda del envío al TPV: GET /api/pos?ronda=1 con la clave del proceso programado (CRON_SECRET, 32 o más). Hoy nadie la llama */
  if(req.method==='GET'&&new URL(req.url||'/','http://x').searchParams.get('ronda')==='1'){
    if(!roundKey(req.headers.authorization,env('CRON_SECRET')))return send(res,{status:404,ok:false,reason:'method'});
    const g=gate();if(g)return send(res,{status:503,ok:false,reason:g});
    const rpc=base();if(!rpc)return send(res,{status:503,ok:false,reason:'almacenamiento no configurado'});
    const mail=a=>a.email?ownerMail()({to:a.email,...alertMail(a,env('PUBLIC_BASE_URL'))}):{ok:false};
    try{return send(res,await round({rpc,mail:async a=>mail(a)}))}catch{return send(res,{status:502,ok:false,reason:'retry'})}
  }
  if(req.method!=='POST')return send(res,{status:405,ok:false,reason:'method'});
  /* Square (sandbox): POST /api/pos?restaurant=<id>&x-vercel-protection-bypass=… con su propia firma */
  const sqSig=req.headers['x-square-hmacsha256-signature'];
  if(sqSig){
    const g=gate();if(g)return send(res,{status:503,ok:false,reason:g});
    const rpc=base();if(!rpc)return send(res,{status:503,ok:false,reason:'almacenamiento no configurado'});
    const u=new URL(req.url||'/','http://x'),rid=u.searchParams.get('restaurant')||'';
    if(!UUID.test(rid))return send(res,{status:422,ok:false,reason:'restaurant'});
    const raw=await new Promise(ok=>{const c=[];let n=0;req.on('data',d=>{n+=d.length;if(n<=MAX_POS)c.push(d)});req.on('end',()=>ok(n>MAX_POS?null:Buffer.concat(c).toString('utf8')));req.on('error',()=>ok(''))});
    if(raw===null)return send(res,{status:413,ok:false,reason:'too-large'});
    /* la URL firmada es la que está dada de alta en Square (SQUARE_WEBHOOK_URL), tal cual */
    if(!verifySquare({signatureKey:env('SQUARE_WEBHOOK_SIGNATURE_KEY'),notificationUrl:env('SQUARE_WEBHOOK_URL')||'',body:raw,signature:String(sqSig)}))
      return send(res,{status:401,ok:false,reason:'signature'});
    let ev;try{ev=JSON.parse(raw)}catch{return send(res,{status:400,ok:false,reason:'json'})}
    const e=toLedgerEvent(ev);
    if(!e)return send(res,{status:200,ok:true,ignored:ev?.type||'unknown'});   /* Square solo necesita un 2xx */
    try{return send(res,await posService({rpc,restaurantId:rid}).ingestTranslated(e))}catch{return send(res,{status:500,ok:false,reason:'retry'})}
  }
  const sig=req.headers['x-signature'];
  if(sig){
    const g=gate();if(g)return send(res,{status:503,ok:false,reason:g});
    const rpc=base();if(!rpc)return send(res,{status:503,ok:false,reason:'almacenamiento no configurado'});
    const rid=new URL(req.url||'/','http://x').searchParams.get('restaurant')||'';
    if(!UUID.test(rid))return send(res,{status:422,ok:false,reason:'restaurant'});
    const raw=await new Promise(ok=>{const c=[];let n=0;req.on('data',d=>{n+=d.length;if(n<=MAX_POS)c.push(d)});req.on('end',()=>ok(n>MAX_POS?null:Buffer.concat(c).toString('utf8')));req.on('error',()=>ok(''))});
    if(raw===null)return send(res,{status:413,ok:false,reason:'too-large'});
    try{return send(res,await posService({rpc,restaurantId:rid}).event(raw,String(sig)))}
    catch{return send(res,{status:500,ok:false,reason:'retry'})}
  }
  const p=await prepare(req,res,MAX_LIBRO);if(!p)return;
  try{
    const user=await userResolver(req.headers.authorization);
    if(!user)return send(res,{status:401,ok:false,reason:'session'});
    const roles=await p.rpc('staff_actor',{p_restaurant:p.body.restaurantId,p_user:user.id})||{};
    if(roles['*']!=='owner')return send(res,{status:403,ok:false,reason:'owner-only'});
    const s=posService({rpc:p.rpc,restaurantId:p.body.restaurantId}),b=p.body;
    if(b.action==='connect')return send(res,await s.connect({source:b.source,mapping:b.mapping,rotate:b.rotate===true}));
    if(b.action==='reconcile')return send(res,await s.reconcile(b.close||{}));
    if(b.action==='pairs'||b.action==='pairs-save'){
      if(!pairsEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'pairs'});
      if(b.action==='pairs')return send(res,await s.pairs());
      const saved=await s.savePairs(b.products);
      if(saved.ok&&outEnabled(process.env,p.body.restaurantId))await posOutService({rpc:p.rpc,restaurantId:b.restaurantId}).unblock().catch(()=>null);   /* lo que esperaba por un código, a la cola */
      return send(res,saved);
    }
    if(['out','out-set','out-run','out-resolve','out-codes'].includes(b.action)){
      if(!outEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'out'});
      const o=posOutService({rpc:p.rpc,restaurantId:b.restaurantId});
      return send(res,b.action==='out'?await o.view():b.action==='out-set'?await o.configure(b):b.action==='out-run'?await o.run():b.action==='out-codes'?await o.codes(b.codes):await o.resolve(b,user.id));
    }
    if(b.action==='week')return send(res,weekEnabled(process.env,p.body.restaurantId)?await s.week({endDate:String(b.endDate||'')}):{status:404,ok:false,reason:'week'});
    if(b.action==='costes'||b.action==='costes-guardar'){
      if(!costesEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'costes'});
      const c=costesService({rpc:p.rpc,restaurantId:p.body.restaurantId});
      return send(res,b.action==='costes'?await c.read():await c.save({revision:b.revision,vat:b.vat,manual:b.manual,book:b.book}));
    }
    if(b.action==='insights'||b.action==='insights-costs'){
      if(!insightsEnabled(process.env,p.body.restaurantId))return send(res,{status:404,ok:false,reason:'insights'});
      const q=insightsService({rpc:p.rpc,restaurantId:p.body.restaurantId});
      return send(res,b.action==='insights'?{...await q.read({endDate:String(b.endDate||'')}),...(costesEnabled(process.env,p.body.restaurantId)?{costes:true}:{})}:await q.costs({vat:b.vat,costs:b.costs}));
    }
    if(b.action==='summary')return send(res,{...await s.summary({businessDate:String(b.businessDate||'')}),...(insightsEnabled(process.env,p.body.restaurantId)?{insights:true}:{})});
    return send(res,{...await s.status(),...(outEnabled(process.env,p.body.restaurantId)?{out:true}:{})});
  }catch{return send(res,{status:502,ok:false,reason:'retry'})}
}

/* POST /api/contact — FS17. Público: {restaurantId, action:'send', subject, message, name?, reply?, consent, website?}.
   Equipo (dueño, encargado o atención al cliente, con sesión): {restaurantId, action:'inbox'|'read'|'unread'|'delete', id?}. */
import {receiveAttention} from './attention-sync.mjs';
import {contactService,senderHash} from './contact.mjs';
const INBOX_ROLES=['owner','manager','attention'];
export async function contact(req,res){
  const p=await prepare(req,res);if(!p)return;
  const b=p.body;
  try{
    if(b.action==='attention-sync')return send(res,await receiveAttention(p));
    const s=contactService({rpc:p.rpc,restaurantId:b.restaurantId});
    if(b.action==='send'){
      const ip=String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket?.remoteAddress||'';
      const enviado=await s.submit(b,{sender:senderHash(ip,env('SUPABASE_SECRET_KEY'))});
      // La acción es opcional. Si no se puede enlazar, la consulta llega igual.
      if(enviado.ok&&enviado.id&&b.accion&&consultasOn(b.restaurantId))await p.rpc('acciones_consulta',{p_restaurant:b.restaurantId,p_mensaje:enviado.id,p_slug:b.accion}).catch(()=>false);
      return send(res,enviado);
    }
    const user=await userResolver(req.headers.authorization);
    if(!user)return send(res,{status:401,ok:false,reason:'session'});
    const roles=await p.rpc('staff_actor',{p_restaurant:b.restaurantId,p_user:user.id})||{};
    if(!Object.values(roles).some(r=>INBOX_ROLES.includes(r)))return send(res,{status:403,ok:false,reason:'role'});
    // Una consulta de una acción solo la ve quien atiende esa sede.
    const enlaces=consultasOn(b.restaurantId)||paradaOn(b.restaurantId)?await p.rpc('acciones_consultas',{p_restaurant:b.restaurantId}):{};
    const visible=id=>!enlaces[id]||INBOX_ROLES.includes(roles[enlaces[id].sede]||roles['*']);
    if(['read','unread','delete'].includes(b.action)&&!visible(b.id))return send(res,{status:404,ok:false});
    if(b.action==='read'||b.action==='unread')return send(res,await s.mark(b.id,b.action==='read'));
    if(b.action==='delete')return send(res,await s.remove(b.id));
    return send(res,{status:200,ok:true,messages:(await s.list()).filter(m=>visible(m.id)).map(m=>enlaces[m.id]?{...m,accion:enlaces[m.id].titulo}:m)});
  }catch{return send(res,{status:502,ok:false,reason:'retry'})}
}
