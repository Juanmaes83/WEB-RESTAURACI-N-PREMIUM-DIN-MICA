/* PIEDRAS C02 y C03 · Oferta por módulo y «sin comisiones» (PROVISIONAL).
 *
 * Decisión de Juan del 21/12/2026: precio PROVISIONAL por plan, sin comisiones y sin alta.
 * No es una oferta: no se publica en Producción ni se usa en venta hasta su aprobación final.
 * Este archivo es público y NO lleva el precio: lo entrega el servidor («visita-status»,
 * private/offer-prices.mjs) solo con la hoja encendida, nunca en Producción.
 * IVA y permanencia: sin decidir; se muestran como pendientes. El reparto de módulos por plan
 * es una PROPUESTA de Claude, pendiente de Juan.
 *
 * Regla de la cantera: nada se presenta como incluido si no funciona en Producción verificada.
 * Cada elemento lleva su estado:
 *   produccion   → probado en Producción (evidencia citada)
 *   prueba       → funciona en Producción, pero solo en modo de prueba (sin cobros reales)
 *   proximamente → aún no funciona en Producción: se dice en voz alta que no está incluido
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.RestaurantOffer=factory();
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const STATES=Object.freeze({
    produccion:'Funciona hoy',
    prueba:'En piloto · modo de prueba',
    proximamente:'Próximamente · no incluido todavía'
  });

  /* lo único verificado en Producción a 21/12/2026 (docs/M01-PRODUCCION.md §7) */
  const EVIDENCE=Object.freeze({
    web:'M01 · 21/12/2026: web publicada de Casa Prueba M01 en Producción',
    carta:'M01 · 21/12/2026: carta del local de prueba en Producción, sin datos de la demo',
    studio:'M01 fase E · 21/12/2026: el dueño de prueba entra en Studio de Producción',
    pedido:'M01 humo 3–4 · 21/12/2026: pedido de recogida cobrado con Stripe en modo de prueba y llevado a cocina'
  });

  const ITEMS=Object.freeze({
    web:{label:'Web propia del restaurante',state:'produccion',evidence:EVIDENCE.web},
    carta:{label:'Carta digital, siempre al día',state:'produccion',evidence:EVIDENCE.carta},
    studio:{label:'Cambios de platos y precios desde el panel',state:'produccion',evidence:EVIDENCE.studio},
    pedido:{label:'Pedido de recogida pagado en tu propia cuenta de Stripe',state:'prueba',evidence:EVIDENCE.pedido},
    alergenos:{label:'Alérgenos revisados por tu cocina, plato a plato',state:'proximamente',ficha:'M02'},
    qrA4:{label:'QR que no se reimprime y hoja A4 para la mesa',state:'proximamente',ficha:'M02 · M03'},
    club:{label:'Club de clientes',state:'proximamente',ficha:'M06'},
    resenas:{label:'Reseñas de tus clientes',state:'proximamente',ficha:'M07'},
    reservas:{label:'Reservas sin huecos',state:'proximamente',ficha:'M17'},
    espera:{label:'Lista de espera por QR con aviso',state:'proximamente',ficha:'C05'},
    atencion:{label:'Atención 24/7 en tus canales',state:'proximamente',ficha:'M12'},
    dominio:{label:'Dominio propio a nombre del local',state:'proximamente',ficha:'M21'}
  });

  /* escalera corta por el dolor que quita (patrón de la piedra C02, nombres propios) */
  const PLANS=Object.freeze([
    {id:'carta',name:'Que te encuentren',pain:'Tu carta está en papel o en un PDF que nadie actualiza.',
      items:['web','carta','studio','alergenos','qrA4']},
    {id:'pedidos',name:'Que pidan y vuelvan',recommended:true,
      pain:'Te llaman para pedir y luego no sabes quién vuelve.',
      items:['web','carta','studio','alergenos','qrA4','pedido','club','resenas']},
    {id:'sala',name:'Sala sin huecos',pain:'Mesas vacías por ausencias y clientes que se van por la espera.',
      items:['web','carta','studio','alergenos','qrA4','pedido','club','resenas','reservas','espera','atencion','dominio']}
  ]);

  const TERMS=Object.freeze({
    provisional:true,
    note:'Decidido el 21/12/2026. No es una oferta: falta la aprobación final.',
    currency:'€/mes por local',
    commissions:'Sin comisiones: ni por cubierto ni por pedido.',
    setup:'Sin alta ni puesta en marcha.',
    vat:'IVA: pendiente de decidir.',
    permanence:'Permanencia: pendiente de decidir.'
  });

  /* C03 · lo que el local no paga, y lo que sí paga a terceros (dicho aparte, nunca escondido) */
  const COMMISSIONS=Object.freeze({
    ours:{label:'Food Studio',perSale:'0 €',note:'La plataforma no añade ninguna comisión al cobro: el pago va directo a la cuenta de Stripe del local (cargo directo, sin comisión de aplicación).'},
    external:[{label:'Stripe, por cada pago con tarjeta',note:'Lo cobra Stripe al local según su tarifa. Food Studio no se queda nada.'}],
    data:{state:'pendiente',note:'«Tus clientes y sus datos son tuyos y exportables»: pendiente de que Juan lo declare y se cumpla. No se dice en visita.'},
    rivals:[{name:'Last',figure:'4 % + 0,20 € por venta',scope:'tienda online y QR de pedir y pagar, además de su cuota mensual',
      source:'last.app/precios',checked:'2026-12-21',
      caveat:'La misma página dice en otro bloque que la tienda online va «sin comisiones». Contradicción: aclararla antes de usar la cifra en visita.',
      usable:false}]
  });

  /* C10 · objeciones respondidas en la misma hoja. Regla: una respuesta solo se da si es verdad en
     Producción (state 'ganada' con evidencia). Las demás se quedan «por ganar», con lo que falta. */
  const OBJECTIONS=Object.freeze([
    {id:'descargar',q:'¿Hay que descargar algo?',a:'Ni tú ni tu cliente: la carta se abre en el navegador del móvil, sin cuenta.',
      state:'ganada',evidence:EVIDENCE.carta},
    {id:'tpv',q:'Ya tengo TPV.',a:'Convivimos: tu TPV sigue con caja, cocina y facturación; nosotros, la carta y la web que ve tu cliente.',
      state:'por-ganar',missing:'Convivencia probada en un local del piloto con su TPV real (C11).'},
    {id:'comisiones',q:'¿Me cobráis comisión por pedido?',a:'No: ni por cubierto ni por pedido. Stripe cobra su tarifa por cada pago con tarjeta, aparte.',
      state:'por-ganar',missing:'Aprobación final del precio y condiciones escritas (C02, C03).'},
    {id:'permanencia',q:'¿Hay permanencia?',a:'',state:'por-ganar',missing:'Decisión de Juan sobre la permanencia.'},
    {id:'datos',q:'¿Mis datos y los de mis clientes se comparten?',a:'',state:'por-ganar',
      missing:'Legal publicado completo (M16), exportación funcionando y declaración de Juan.'},
    {id:'foto',q:'Mi carta es un PDF o una foto. ¿Sirve?',a:'',state:'por-ganar',missing:'Alta desde la foto con revisión humana (M04).'},
    {id:'ausencias',q:'¿Y si el cliente reserva y no viene?',a:'',state:'por-ganar',missing:'Reservas con prepago opcional y lista de espera en Producción (M17, C05, C06).'},
    {id:'qr',q:'¿Tengo que reimprimir el QR con cada cambio?',a:'',state:'por-ganar',missing:'QR estable y hoja A4 validados en papel (M02, M03).'}
  ]);

  /* C11 · convivir con el TPV, no sustituirlo. Sin integraciones inventadas: hoy no existe ninguna. */
  const COEXISTENCE=Object.freeze({
    phrase:'Sin cambiar lo que ya tienes.',
    rows:[
      {need:'Caja, comanderos, cocina, stock y facturación',today:'Tu TPV',fs:'No lo tocamos'},
      {need:'Web y carta que ve el cliente, siempre al día',today:'PDF, foto o nada',fs:'Food Studio (funciona hoy)'},
      {need:'Pedido de recogida pagado por adelantado',today:'Teléfono o plataforma con comisión',fs:'Food Studio (en piloto, modo de prueba)'},
      {need:'Club, reseñas, reservas',today:'Varias herramientas o ninguna',fs:'Próximamente'}
    ],
    integrations:Object.freeze([]),
    note:'No hay integración con ningún TPV. Se reparte el trabajo por local (quién cambia precios y agotados, por dónde llega el pedido) y no se promete sincronización.'
  });

  const plan=id=>PLANS.find(p=>p.id===id)||null;
  const itemsOf=p=>p.items.map(k=>({key:k,...ITEMS[k],stateLabel:STATES[ITEMS[k].state]}));
  /* un plan solo se vende si aporta algo que funciona en Producción, con cobros reales, sobre el
     anterior. El modo de prueba no cuenta: un pedido cobrado con tarjeta de prueba no es una venta. */
  function sellable(p){
    const i=PLANS.indexOf(p),prev=i>0?new Set(PLANS[i-1].items):new Set();
    return p.items.some(k=>!prev.has(k)&&ITEMS[k].state==='produccion');
  }

  /* precio del servidor: un número entero positivo para cada plan, o nada (y la hoja no se pinta) */
  function priced(prices){
    if(!prices||typeof prices!=='object')return null;
    const out={};
    for(const p of PLANS){const v=prices[p.id];if(!Number.isInteger(v)||v<=0||v>999)return null;out[p.id]=v}
    return Object.freeze(out);
  }

  /* comprobación de honestidad: lista lo que se presentaría como incluido sin evidencia */
  function check(){
    const problems=[];
    for(const [k,it] of Object.entries(ITEMS)){
      if(!STATES[it.state])problems.push(`${k}: estado desconocido`);
      if(it.state!=='proximamente'&&!it.evidence)problems.push(`${k}: «${STATES[it.state]}» sin evidencia`);
    }
    for(const p of PLANS)for(const k of p.items)if(!ITEMS[k])problems.push(`${p.id}: elemento ${k} inexistente`);
    if(PLANS.filter(p=>p.recommended).length!==1)problems.push('debe haber exactamente un plan recomendado');
    if(!TERMS.provisional)problems.push('el precio no está aprobado: debe seguir marcado como provisional');
    for(const r of COMMISSIONS.rivals)if(!r.source||!r.checked)problems.push(`${r.name}: cifra sin fuente o fecha`);
    for(const o of OBJECTIONS){
      if(o.state==='ganada'&&(!o.evidence||!o.a))problems.push(`objeción ${o.id}: ganada sin evidencia o sin respuesta`);
      if(o.state!=='ganada'&&!o.missing)problems.push(`objeción ${o.id}: por ganar sin decir qué falta`);
    }
    if(COEXISTENCE.integrations.length)problems.push('C11: no se anuncia ninguna integración con TPV sin probarla');
    return problems;
  }

  /* solo Preview o local: en Producción la hoja no se enseña hasta la aprobación final */
  const allowedHost=h=>/^(localhost|127\.0\.0\.1|\[::1\])$/.test(h)||/-juanma-espinosas-projects\.vercel\.app$/.test(h);

  return Object.freeze({STATES,ITEMS,PLANS,TERMS,COMMISSIONS,OBJECTIONS,COEXISTENCE,plan,itemsOf,sellable,priced,check,allowedHost});
});
