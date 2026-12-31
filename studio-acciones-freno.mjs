// C40 · Qué se ha frenado y qué datos caducan. Sin nombres.
const idiomas={'Protección y datos que caducan':'Protection and expiring data','Frenado en los últimos 7 días':'Held back in the last 7 days','Participaciones':'Entries','Toques en la página':'Taps on the page','Mensajes':'Messages',
  'Nadie ha ido demasiado deprisa.':'Nobody has gone too fast.','A quien va demasiado deprisa se le pide que espere. No pierde nada.':'Anyone going too fast is asked to wait. They lose nothing.',
  'Datos de participantes':'Participant data','Los nombres, respuestas y fotos se borran al cumplir su plazo. El resultado y sus referencias se quedan.':'Names, answers and photos are deleted when their time is up. The result and its references stay.',
  'No hay datos a punto de caducar.':'No data is about to expire.','Se borra el':'Deleted on','Espera a entregar el premio':'Waiting for the prize to be handed over','Espera a que elijas ganador':'Waiting for you to choose a winner','personas':'people','persona':'person','días':'days','Plazo':'Kept for',
  'Conversaciones que caducan este mes':'Conversations expiring this month','Ya borrado':'Already deleted','conversaciones':'conversations','conversación':'conversation','Se borra al abrir esta pantalla.':'Deletion runs when you open this screen.',
  'El borrado está apagado: aquí solo ves lo que tocaría.':'Deletion is off: here you only see what would be due.','No se pudo consultar. Vuelve a intentarlo.':'Could not check. Try again.','Consultar otra vez':'Check again'};
export function protegeStudio(I,request,sedes){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos.filter(Boolean));return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const sede=id=>sedes.find(s=>s.id===id)?.name||id,fecha=(v,timeZone)=>new Date(v).toLocaleDateString(I.lang(),{timeZone,dateStyle:'medium'});
  const cuerpo=el('div',{className:'ar-list'}),aviso=el('p',{role:'status',tabIndex:-1});
  const main=el('details',{className:'ar-protege'},el('style',{textContent:`#studio .fs-acciones .ar-protege h4{margin:14px 0 0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-protege ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#studio .fs-acciones .ar-protege .ap-cifras{grid-template-columns:repeat(3,minmax(0,1fr))}
#studio .fs-acciones .ar-protege li{display:grid;gap:4px;align-content:start;background:#fff;border:1px solid #d8d0c0;border-radius:10px;padding:12px 14px;overflow-wrap:anywhere}
#studio .fs-acciones .ar-protege .ap-cifras b{font:650 28px/1 system-ui;color:#211e18}
#studio .fs-acciones .ar-protege :is(small,p){margin:0;font-size:14px;font-weight:400;color:#544d42}
#studio .fs-acciones .ar-protege .ap-espera{color:#a3421a}
@media(max-width:480px){#studio .fs-acciones .ar-protege .ap-cifras{grid-template-columns:1fr}#studio .fs-acciones .ar-protege .ap-cifras li{grid-template-columns:1fr auto;align-items:center}#studio .fs-acciones .ar-protege .ap-cifras b{order:2}}`}),
    tr('summary','Protección y datos que caducan'),el('div',{className:'ar-list'},aviso,cuerpo));
  async function cargar(){
    cuerpo.inert=true;aviso.replaceChildren();
    const r=await request('limpieza');
    if(!main.isConnected)return;
    cuerpo.inert=false;
    if(!r.ok){cuerpo.replaceChildren(tr('button','Consultar otra vez',{type:'button',onclick:cargar}));aviso.replaceChildren(tr('span','No se pudo consultar. Vuelve a intentarlo.'));return aviso.focus()}
    const h=[];
    if(r.frenoOn){
      const f=r.frenadas,n=Object.values(f).some(Boolean);
      h.push(tr('h4','Frenado en los últimos 7 días'),n?el('ul',{className:'ap-cifras'},...[['alta','Participaciones'],['gesto','Toques en la página'],['mensaje','Mensajes']].map(([k,t])=>el('li',{},el('b',{textContent:Number(f[k]||0).toLocaleString(I.lang())}),tr('small',t)))):tr('p','Nadie ha ido demasiado deprisa.'),
        tr('p','A quien va demasiado deprisa se le pide que espere. No pierde nada.'));
    }
    h.push(tr('h4','Datos de participantes'),tr('p','Los nombres, respuestas y fotos se borran al cumplir su plazo. El resultado y sus referencias se quedan.'),
      tr('p',r.limpiezaOn?'Se borra al abrir esta pantalla.':'El borrado está apagado: aquí solo ves lo que tocaría.'));
    if(r.proximas.length)h.push(el('ul',{},...r.proximas.map(x=>el('li',{},el('strong',{textContent:x.titulo}),el('small',{},sede(x.sede)+' · '+x.personas+' ',tr('span',x.personas===1?'persona':'personas')),
      x.espera?tr('small',x.espera==='premio'?'Espera a entregar el premio':'Espera a que elijas ganador',{className:'ap-espera'}):el('small',{},tr('span','Se borra el'),' '+fecha(x.cuando,x.zona))))));
    else h.push(tr('p','No hay datos a punto de caducar.'));
    if(r.charlas)h.push(el('p',{},tr('span','Conversaciones que caducan este mes'),' · '+r.charlas));
    h.push(el('p',{},tr('span','Plazo'),`: ${r.plazos.acciones} `,tr('span','días'),' · ',tr('span','Mensajes'),`: ${r.plazos.charlas} `,tr('span','días')));
    if(r.hechas.length)h.push(tr('h4','Ya borrado'),el('ul',{},...r.hechas.map(x=>el('li',{},el('strong',{textContent:fecha(x.fecha)}),el('small',{},...[['personas','persona'],['conversaciones','conversación']].filter(([k])=>x[k]).flatMap(([k,uno],i)=>[(i&&x.personas?' · ':'')+x[k]+' ',tr('span',x[k]===1?uno:k)]))))));
    cuerpo.replaceChildren(...h);
  }
  main.ontoggle=()=>{if(main.open&&!cuerpo.childElementCount)cargar()};
  return main;
}
