// AR13 · Resultados de una acción: del enlace a la entrega y del cupón a la venta neta.
import {resumenJuego} from './studio-acciones-juego.mjs';
import {resumenReferidos} from './studio-acciones-referidos.mjs';
const idiomas={
  'Resultados':'Results','Ver resultados':'See results','Actualizar resultados':'Refresh results','Calculando…':'Working…',
  'No se pudieron cargar los resultados. Repite.':'Could not load the results. Try again.',
  'Por origen del enlace':'By link source','Todos los enlaces':'All links','Importadas de redes':'Imported from social media',
  'Visitas':'Visits','Recibidas':'Received','Válidas':'Valid','Entregados':'Handed over','Sin datos':'No data',
  'válidas por cada 100 visitas':'valid per 100 visits','Hay más inscripciones que visitas registradas. No se calcula la proporción.':'There are more entries than recorded visits. The rate is not calculated.',
  'La acción no tiene página para tus clientes, así que las visitas no se miden.':'This action has no public page, so visits are not measured.',
  'Una visita es una apertura de la página. La misma persona puede sumar varias.':'A visit is one page opening. The same person can add several.',
  'No pasaron por un enlace. No tienen visitas que comparar.':'They did not come through a link. There are no visits to compare.',
  'Entradas que no son válidas':'Entries that are not valid','Todavía no hay visitas ni inscripciones.':'No visits or entries yet.',
  'En revisión':'Under review','Rechazada':'Rejected','Cancelada':'Cancelled','Duplicada':'Duplicate','Fuera de plazo':'Outside the dates','No cumple los requisitos':'Does not meet the requirements','Sin revisar':'Not reviewed',
  'Foto retirada':'Photo withdrawn','Acción cancelada':'Action cancelled',
  'Ventas con el cupón':'Sales with the coupon','Venta neta':'Net sales','Cobrado':'Captured','Devuelto':'Refunded','Canjes':'Redemptions',
  'Canjes sin cobro':'Redemptions without payment','Pedidos pagados':'Paid orders','Pedidos pendientes de pago':'Orders awaiting payment','Pedidos con devolución':'Orders with a refund','Pagos fallidos o cancelados':'Failed or cancelled payments',
  'Ningún pedido cobrado todavía.':'No paid orders yet.','Canjes del mismo código fuera de las fechas de la acción':'Redemptions of the same code outside the action dates',
  'Red de origen: desconocida. El código es el mismo en todas, así que la venta se atribuye a la acción.':'Source network: unknown. The code is the same everywhere, so sales are credited to the action.',
  'Solo cuenta pedidos online de esta sede. Un canje es un presupuesto confirmado, aunque no se haya pagado.':'Only online orders for this location count. A redemption is a confirmed quote, even if unpaid.',
  'Desconocido':'Unknown','QR de mesa':'Table QR','Web':'Website'
};
const redes={instagram:'Instagram',facebook:'Facebook',whatsapp:'WhatsApp',tiktok:'TikTok',google:'Google',youtube:'YouTube'};
const propios={mesa:'QR de mesa',web:'Web',desconocido:'Desconocido'};
const estados={revision:'En revisión',rechazada:'Rechazada',cancelada:'Cancelada',duplicada:'Duplicada',fuera_plazo:'Fuera de plazo',requisito:'No cumple los requisitos',nueva:'Sin revisar'};
const fijos={obra_retirada:'Foto retirada',accion_cancelada:'Acción cancelada'};
const estilo=`
#studio .fs-acciones .ar-informe{border:1px solid #c6bda9;border-radius:14px;background:#fffdf6;padding:18px}
#studio .fs-acciones .ar-informe h3{margin:0;font:650 20px/1.25 system-ui;color:#211e18}
#studio .fs-acciones .ar-informe h4{margin:10px 0 0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-informe h5{margin:0;font:650 16px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-origen{border-top:1px solid #ddd4c2;padding-top:12px}
#studio .fs-acciones .ar-origen.ar-total{border-top:3px solid #1f6b45}
#studio .fs-acciones .ar-inf-cifras{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}
#studio .fs-acciones .ar-inf-cifras>div{display:grid;align-content:space-between;gap:2px;padding:10px 12px;border-radius:10px;background:#f2eee2}
#studio .fs-acciones .ar-inf-cifras dt{margin:0;color:#5c5346;font:14px/1.3 system-ui}
#studio .fs-acciones .ar-inf-cifras dd{margin:0;font:650 20px/1.25 system-ui;font-variant-numeric:tabular-nums}
#studio .fs-acciones .ar-inf-cifras dd.ar-vacio{font-weight:400;font-size:16px}
#studio .fs-acciones .ar-neta{margin:0;padding:14px;border-radius:10px;background:#e3efe6;color:#123d28}
#studio .fs-acciones .ar-neta strong{display:block;font:700 30px/1.15 system-ui;font-variant-numeric:tabular-nums}
#studio .fs-acciones .ar-motivos{margin:0;padding:0;list-style:none}
#studio .fs-acciones .ar-motivos li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid #ddd4c2}
#studio .fs-acciones .ar-motivos strong{font-variant-numeric:tabular-nums}
#studio .fs-acciones .ar-nota{color:#5c5346;font-size:14px}
@media(min-width:600px){#studio .fs-acciones .ar-inf-cifras{grid-template-columns:repeat(4,minmax(0,1fr))}}
`;
export function informeStudio(I,request,a){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const aviso=el('p',{role:'status',tabIndex:-1}),cuerpo=el('div',{className:'ar-list'});
  const ver=tr('button','Ver resultados',{type:'button',className:'ar-main',onclick:cargar});
  const main=el('section',{className:'ar-list ar-informe'},el('style',{textContent:estilo}),tr('h3','Resultados'),ver,aviso,cuerpo);
  let datos;
  // Cifras y monedas se escriben en el idioma del panel.
  const soltar=I.onChange(()=>{if(!main.isConnected)return soltar();if(datos)pinta()});
  async function cargar(){
    ver.disabled=true;
    aviso.replaceChildren(tr('span','Calculando…'));
    const r=await request('informe',{accionId:a.id});
    ver.disabled=false;
    if(!main.isConnected)return;
    aviso.replaceChildren(...(r.ok?[]:[tr('span','No se pudieron cargar los resultados. Repite.')]));
    if(!r.ok)return aviso.focus();
    datos=r;
    ver.langKey='Actualizar resultados';
    ver.textContent=I.t(ver.langKey);
    ver.className='';
    pinta();
    cuerpo.querySelector('h4')?.focus();
  }
  function pinta(){
    const numero=n=>new Intl.NumberFormat(I.lang()).format(n);
    const dinero=(n,currency)=>new Intl.NumberFormat(I.lang(),{style:'currency',currency}).format(n/100);
    const cifras=pares=>el('dl',{className:'ar-inf-cifras'},...pares.map(([k,v])=>el('div',{},tr('dt',k),
      v===null?tr('dd','Sin datos',{className:'ar-vacio'}):el('dd',{textContent:typeof v==='number'?numero(v):v}))));
    const nombre=o=>propios[o]?tr('h5',propios[o]):el('h5',{textContent:redes[o]||o});
    const bloque=(titulo,f,clase='')=>{
      const caja=el('article',{className:'ar-list ar-origen '+clase},titulo,
        cifras([...(f.medio==='importada'?[]:[['Visitas',f.visitas]]),['Recibidas',f.recibidas],['Válidas',f.validas],['Entregados',f.entregadas]]));
      if(f.porCien!==null)caja.append(el('p',{},el('strong',{textContent:numero(f.porCien)}),' ',tr('span','válidas por cada 100 visitas')));
      else if(f.incompleta&&f.visitas!==null)caja.append(tr('p','Hay más inscripciones que visitas registradas. No se calcula la proporción.',{className:'ar-nota'}));
      return caja;
    };
    const partes=[],enlaces=datos.origenes.filter(f=>f.medio==='enlace'),importadas=datos.origenes.filter(f=>f.medio==='importada');
    const v=datos.ventas,apartado=k=>tr('h4',k,{tabIndex:-1});
    if(v){
      partes.push(apartado('Ventas con el cupón'));
      for(const m of v.importes)partes.push(el('p',{className:'ar-neta'},tr('span','Venta neta'),el('strong',{textContent:dinero(m.neto,m.moneda)}),
        tr('span','Cobrado'),' '+dinero(m.capturado,m.moneda)+' · ',tr('span','Devuelto'),' '+dinero(m.devuelto,m.moneda)));
      if(!v.importes.length)partes.push(tr('p','Ningún pedido cobrado todavía.'));
      const n=k=>v.pedidos[k]||0,devueltos=n('devolucion_parcial')+n('devolucion_total');
      partes.push(cifras([['Canjes',v.canjes],['Canjes sin cobro',v.sinCobro],['Pedidos pagados',n('cobrado')+devueltos],['Pedidos con devolución',devueltos],
        ...(n('pendiente')?[['Pedidos pendientes de pago',n('pendiente')]]:[]),...(n('fallido')?[['Pagos fallidos o cancelados',n('fallido')]]:[])]));
      if(v.fuera)partes.push(el('p',{className:'ar-nota'},tr('span','Canjes del mismo código fuera de las fechas de la acción'),' · '+numero(v.fuera)));
      partes.push(tr('p','Red de origen: desconocida. El código es el mismo en todas, así que la venta se atribuye a la acción.',{className:'ar-nota'}),
        tr('p','Solo cuenta pedidos online de esta sede. Un canje es un presupuesto confirmado, aunque no se haya pagado.',{className:'ar-nota'}));
    }
    else if(datos.tipo==='promo')partes.push(apartado('Ventas con el cupón'),tr('p','Sin datos'));
    const orden=(x,y)=>y.recibidas-x.recibidas||(y.visitas||0)-(x.visitas||0);
    partes.push(apartado('Por origen del enlace'));
    if(enlaces.length){
      if(datos.tipo==='promo')for(const f of enlaces.sort(orden))partes.push(el('article',{className:'ar-list ar-origen'},nombre(f.origen),cifras([['Visitas',f.visitas]])));
      else{
        partes.push(...enlaces.sort(orden).map(f=>bloque(nombre(f.origen),f)));
        if(enlaces.length>1)partes.push(bloque(tr('h5','Todos los enlaces'),datos.total,'ar-total'));
      }
      if(datos.conFicha)partes.push(tr('p','Una visita es una apertura de la página. La misma persona puede sumar varias.',{className:'ar-nota'}));
    }else if(datos.conFicha)partes.push(tr('p','Todavía no hay visitas ni inscripciones.'));
    if(!datos.conFicha)partes.push(cifras([['Visitas',null]]),tr('p','La acción no tiene página para tus clientes, así que las visitas no se miden.',{className:'ar-nota'}));
    if(importadas.length)partes.push(apartado('Importadas de redes'),...importadas.sort(orden).map(f=>bloque(nombre(f.origen),f)),
      tr('p','No pasaron por un enlace. No tienen visitas que comparar.',{className:'ar-nota'}));
    if(datos.juego)partes.push(...resumenJuego(I,datos.juego,{apartado,cifras,el}));
    if(datos.referidos)partes.push(...resumenReferidos(I,datos.referidos,{apartado,cifras,tr}));
    if(datos.motivos.length)partes.push(apartado('Entradas que no son válidas'),el('ul',{className:'ar-motivos'},...datos.motivos.map(m=>el('li',{},
      el('span',{},tr('span',estados[m.estado]||m.estado),...(fijos[m.motivo]?[' · ',tr('span',fijos[m.motivo])]:m.motivo?[' · '+m.motivo]:[])),
      el('strong',{textContent:numero(m.total)})))));
    cuerpo.replaceChildren(...partes);
  }
  return main;
}
