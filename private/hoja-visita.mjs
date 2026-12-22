/* C10 + C11 · Hoja de visita · herramienta comercial de Studio (privada: private/ no se sirve como archivo;
   la entrega /api/kitchen?herramientas=1 solo con sesión y usuario autorizado, ver server/sales-tools.mjs).
   C10: cada respuesta a una objeción lleva su PRUEBA. Solo se enseña al local la que está verificada en producción;
        si una prueba cae, la respuesta sale del bloque. Hoy (21/12/2026) ninguna lo está: el bloque «para el local» va vacío.
   C11: «sin cambiar lo que ya tienes». Comparativa de tres columnas y mapa de convivencia con el TPV, sin integraciones
        inventadas ni nombres de TPV que no se hayan probado en un local real. Sin precios: no están decididos. */
export const CHECKED='2026-12-21';
/* status: 'por-ganar' (no se enseña) | 'verificada' (se enseña; exige verifiedAt en producción) */
export const OBJECTIONS=Object.freeze([
  {id:'tpv',q:'¿Ya tengo TPV?',a:'Lo mantienes. Food Studio es la parte que ve tu cliente (ficha, carta, QR, club, reseñas) y convive con tu caja.',
   proof:'Comparativa M10 aprobada por Juan y convivencia probada un servicio entero en un local del piloto (C11).',ficha:'M10 · M02',status:'por-ganar',verifiedAt:null},
  {id:'comisiones',q:'¿Cobráis comisión por cubierto o por pedido?',a:'No. Ninguna comisión por cubierto ni por pedido; si el medio de pago tiene un coste, se dice aparte y por escrito.',
   proof:'Oferta decidida por Juan y condiciones escritas (C02, C03).',ficha:'M10',status:'por-ganar',verifiedAt:null},
  {id:'permanencia',q:'¿Hay permanencia?',a:'La que figure en las condiciones escritas, sin letra pequeña.',
   proof:'Decisión de precio y alcance de Juan (C02). Hoy no consta: no se responde.',ficha:'M10',status:'por-ganar',verifiedAt:null},
  {id:'datos',q:'¿Mis datos y los de mis clientes se comparten?',a:'Son del local y se pueden exportar.',
   proof:'Lo legal publicado completo (M16) y la exportación funcionando en producción.',ficha:'M16',status:'por-ganar',verifiedAt:null},
  {id:'descargar',q:'¿Hay que descargar algo?',a:'Ni tú ni tu cliente: la ficha y el QR se abren en el navegador.',
   proof:'Ficha y QR recorridos en producción sin cuenta ni instalación (M01, M02).',ficha:'M01 · M02',status:'por-ganar',verifiedAt:null},
  {id:'carta-pdf',q:'Mi carta es un PDF o una foto, ¿sirve?',a:'Sí, como punto de partida: la pasamos contigo y los alérgenos quedan «sin confirmar» hasta que los revises.',
   proof:'Alta real desde una foto en una sesión, con revisión humana de alérgenos (M04).',ficha:'M04',status:'por-ganar',verifiedAt:null},
  {id:'no-show',q:'¿Y si el cliente no viene?',a:'Puedes pedir señal solo en los casos que elijas y tener lista de espera en la puerta.',
   proof:'Reservas sin huecos funcionando en producción (M17): prepago real y lista de espera con aviso.',ficha:'M17',status:'por-ganar',verifiedAt:null},
  {id:'reimprimir',q:'¿Tengo que reimprimir el QR cada vez que cambie la carta?',a:'No: el QR impreso apunta siempre a tu carta actual.',
   proof:'QR dinámico cerrado (M03) y la hoja A4 del piloto validada en papel.',ficha:'M03',status:'por-ganar',verifiedAt:null}
]);
/* C11 · necesidad → quién la cubre hoy → qué aporta Food Studio (solo lo validado en producción se enseña al local) */
export const COMPARISON=Object.freeze([
  {need:'Caja, cobro en mesa y tickets',today:'Tu TPV',fs:'Nada: sigue en tu TPV.',validated:true},
  {need:'Comandas, cocina y stock',today:'Tu TPV',fs:'Nada: sigue en tu TPV.',validated:true},
  {need:'Escandallos y facturación',today:'Tu TPV o tu gestoría',fs:'Nada: sigue donde está.',validated:true},
  {need:'Ficha y web del local',today:'',fs:'Ficha propia, rápida y al día.',validated:false},
  {need:'Carta que vende, con alérgenos revisados',today:'',fs:'Carta digital con fotos y alérgenos confirmados por el local.',validated:false},
  {need:'QR de mesa que no se reimprime',today:'',fs:'QR que apunta siempre a la carta actual.',validated:false},
  {need:'Club de clientes sin aplicación',today:'',fs:'Puntos y canjes desde el navegador.',validated:false},
  {need:'Reseñas y reputación',today:'',fs:'Opinión privada y enlace a reseñas, igual para todos.',validated:false}
]);
/* mapa de convivencia en blanco, para rellenar con el dueño: un sitio claro para cada cosa */
export const COEXISTENCE=Object.freeze(['Precios','Agotados','Pedidos (cómo llegan al equipo)','Cobro','Carta y alérgenos','Club y canjes']);

export const shownToLocal=list=>list.filter(o=>o.status==='verificada'&&/^\d{4}-\d{2}-\d{2}$/.test(String(o.verifiedAt||'')));
export const shownComparison=rows=>rows.filter(r=>r.validated);

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export function render(root,{mode='interna'}={}){
  const internal=mode==='interna';
  const objs=internal?OBJECTIONS:shownToLocal(OBJECTIONS);
  const rows=internal?COMPARISON:shownComparison(COMPARISON);
  const tab=(m,label)=>h('button',{type:'button',class:'tab','aria-pressed':String(mode===m),'data-mode':m,onclick:()=>render(root,{mode:m})},label);
  root.replaceChildren(
    h('nav',{class:'no-print tabs','aria-label':'Vista'},tab('interna','Interna (con pruebas)'),tab('local','Para el local'),
      h('button',{type:'button',class:'tab',onclick:()=>window.print()},'Imprimir')),
    h('h1',{},internal?'Hoja de visita · interna':'Preguntas frecuentes'),
    internal?h('p',{class:'warn','data-internal-note':''},`Revisado el ${CHECKED}. Regla: cada respuesta tiene que ser verdad en producción el día que se enseña. Una respuesta «por ganar» no se dice en la visita. Sin precios: no están decididos.`):null,
    h('section',{'data-objections':''},
      h('h2',{},internal?'Objeciones y su prueba (C10)':'Lo que suelen preguntarnos'),
      objs.length?h('dl',{},...objs.map(o=>[h('dt',{},o.q),h('dd',{},o.a,
        internal?h('p',{class:'proof','data-proof':o.id},h('strong',{},o.status==='verificada'?`Verificada ${o.verifiedAt}`:'Por ganar'),` · Prueba: ${o.proof} · ${o.ficha}`):null)]))
        :h('p',{'data-empty':''},'Todavía no hay respuestas verificadas en producción. Se añaden a medida que se ganan.')),
    h('section',{'data-comparison':''},
      h('h2',{},'Sin cambiar lo que ya tienes (C11)'),
      h('table',{},h('thead',{},h('tr',{},h('th',{},'Lo que necesitas'),h('th',{},'Quién lo cubre hoy'),h('th',{},'Qué aporta Food Studio'))),
        h('tbody',{},...rows.map(r=>h('tr',{'data-validated':String(r.validated)},h('td',{},r.need),h('td',{class:'fill'},r.today||'\u00a0'),
          h('td',{},r.fs,internal&&!r.validated?h('span',{class:'proof'},' · aún no validado en producción: no se enseña'):null))))),
      h('p',{class:'note'},'No prometemos conexiones automáticas con ningún TPV: hoy no existen. Convivir es repartir tareas, y se prueba en tu local.')),
    h('section',{'data-coexistence':''},
      h('h2',{},'Mapa de convivencia (para rellenar juntos)'),
      h('table',{},h('thead',{},h('tr',{},h('th',{},'Qué'),h('th',{},'Dónde se toca'),h('th',{},'Quién lo actualiza'))),
        h('tbody',{},...COEXISTENCE.map(c=>h('tr',{},h('td',{},c),h('td',{class:'fill'},'\u00a0'),h('td',{class:'fill'},'\u00a0')))))));
}
/* estilos acotados a la herramienta dentro de Studio; al imprimir solo sale la herramienta */
export const STYLE=`.fs-tool{--fg:#1d1b17;--mute:#5e584d;--line:#d9d3c7;--warn:#8a4b00;color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}.fs-tool h1{font-size:1.5rem;margin:.6rem 0}.fs-tool h2{font-size:1.1rem;margin:1.4rem 0 .5rem}.fs-tool .tabs{display:flex;flex-wrap:wrap;gap:.5rem}.fs-tool .tab{font:inherit;padding:.5rem .9rem;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--fg);cursor:pointer;min-height:44px}.fs-tool .tab[aria-pressed=true]{background:var(--fg);color:#fff}.fs-tool .warn{color:var(--warn);border-left:3px solid var(--warn);padding-left:.7rem}.fs-tool dt{font-weight:700;margin-top:1rem}.fs-tool dd{margin:.2rem 0 0}.fs-tool .proof{color:var(--mute);font-size:.85rem;margin:.25rem 0 0}.fs-tool table{width:100%;border-collapse:collapse;table-layout:fixed}.fs-tool th,.fs-tool td{border:1px solid var(--line);padding:.5rem;text-align:left;vertical-align:top;overflow-wrap:anywhere}.fs-tool td.fill{min-height:2.2em}.fs-tool .note{color:var(--mute);font-size:.9rem}`;
