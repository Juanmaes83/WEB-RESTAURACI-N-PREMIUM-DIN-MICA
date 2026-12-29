/* Studio · «Pedidos de la web en tu TPV» (29/12/2026, dormido con TPV_ENVIO_TEST). Dentro del TPV del local (studio-pos.mjs).
   Enseña qué se ha mandado, qué espera y qué necesita a una persona. Lo dudoso no se reenvía sin confirmarlo: podría
   haber ya un tique. Las decisiones las aplica el servidor (server/pos-out.mjs). Ver docs/ENVIO-TPV.md */
import {EN} from './tpv-envio-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(3))if(k!=null&&k!==false)n.append(k);return n};
const need=(src,key)=>new Promise((ok,no)=>{if(window[key])return ok();const s=document.createElement('script');s.src='./'+src;s.onload=ok;s.onerror=no;document.head.append(s)});
const CSS=`.te{--te-l:#cfc7b7;--te-s:#5f594e;margin-top:18px;padding-top:18px;border-top:1px solid var(--te-l);color:#1d1b17;min-width:0;container-type:inline-size}
.te :is(h5,h6,p,ul){margin:0}#studio .rs-pos .te h5,.te h5{margin:0;font:400 clamp(24px,7cqi,32px)/1.12 var(--serif,"Playfair Display",Georgia,serif);letter-spacing:0;text-transform:none}#studio .te h6,.te h6{margin:20px 0 10px;font-size:20px;font-weight:600;line-height:1.25;font-family:inherit;color:#1d1b17;letter-spacing:0;text-transform:none}
#studio .te p,.te p{font-size:15px;line-height:1.45;max-width:56ch;margin-top:6px}#studio .te .te-c,.te .te-c{color:var(--te-s)}#studio .te .te-say,.te .te-say{margin-top:14px;font-size:17px;font-weight:600;font-variant-numeric:tabular-nums}
#studio .te .te-w,.te .te-w{color:#8a2b0f}#studio .te .te-test,.te .te-test{margin-top:12px;padding:10px 12px;border:1px dashed #1d1b17;max-width:none}
.te button,.te input{box-sizing:border-box;min-height:44px;font:inherit;font-size:16px;color:#1d1b17;border-radius:0;letter-spacing:0;text-transform:none}.te button{padding:9px 14px;border:1px solid #1d1b17;background:transparent;font-weight:600;font-size:15px;cursor:pointer}
.te button:hover,.te .te-go{background:#1d1b17;color:#fffdf8}.te button:disabled{opacity:.6;cursor:progress}.te input{width:100%;padding:8px 10px;border:1px solid #8d8678;background:#fff}.te :is(button,input,summary,.te-live):focus-visible{outline:3px solid var(--studio-accent,#8f3a1c);outline-offset:2px}
.te-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#studio .te ul{margin:0}.te ul{list-style:none;padding:0;border-top:1px solid var(--te-l)}.te li{padding:14px 0;border-bottom:1px solid var(--te-l);min-width:0}#studio .te .te-n,.te .te-n{margin:0;font-size:17px;font-weight:600;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.te label{display:grid;gap:5px;margin-top:10px;font-size:15px;max-width:420px;overflow-wrap:anywhere}.te label small{font-size:14px;color:var(--te-s)}.te summary{min-height:44px;padding:11px 0;font-size:15px;font-weight:600;cursor:pointer}.te details{margin-top:12px}.te .te-r{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-size:15px;font-variant-numeric:tabular-nums}`;
const AIR=`#studio .te p,.te p{margin-top:8px;line-height:1.5}#studio .te .te-test,.te .te-test{margin-top:16px;padding:14px 16px}#studio .te .te-test+p,.te .te-test+p{margin-top:16px}#studio .te h6,.te h6{margin:28px 0 12px}
.te-b{gap:10px;margin-top:16px}.te li{padding:20px 0}.te label{gap:6px;margin-top:14px}#studio .te details,.te details{margin:16px 0 0;padding:0;border:0}`;
const LATE=15*60;

export async function mountOut(host,{call}){
  await need('dos-idiomas.js','RestaurantIdiomas');const I=window.RestaurantIdiomas,t=I.t;I.add(EN);
  if(!document.getElementById('te-css'))document.head.append(Object.assign(document.createElement('style'),{id:'te-css',textContent:CSS+AIR}));
  let D=null,state='wait',note='',busy=false,ask=null;const typed=new Map();   /* ask: {id,mode:'done'|'again'} · typed: lo escrito no se pierde al repintar */
  const box=h('section',{class:'te','aria-labelledby':'te-t'}),live=h('p',{class:'te-live',role:'status',tabindex:'-1'});host.replaceChildren(box);
  const money=m=>(m/100).toLocaleString(I.lang()==='en'?'en-GB':'es-ES',{style:'currency',currency:'EUR'}),P=(c,...k)=>h('p',{class:c},...k),B=(label,onclick,o={})=>h('button',{type:'button',disabled:busy,onclick,...o},label);
  const title=x=>t(x.kind==='refund'?'Devolución del pedido {r} · {a}':'Pedido {r} · {a}',{r:x.ref,a:money(x.amountMinor)});
  async function act(body){busy=true;note=t('Guardando…');draw();const r=await call(body).catch(()=>({}));busy=false;
    if(r.ok){D=r;state='ready';ask=null;note=t('Hecho.')}
    else if(r.reason==='changed'){const v=await call({action:'out'}).catch(()=>({}));if(v.ok)D=v;ask=null;note=t('Alguien lo ha cambiado antes. Ya ves cómo está ahora.')}
    else note=t('No se ha podido. Prueba otra vez.');
    draw();live.focus()}
  const toggle=(x,mode)=>()=>{ask=ask?.id===x.id&&ask.mode===mode?null:{id:x.id,mode};note='';draw();const li=box.querySelector(`li[data-id="${x.id}"]`);(ask?li?.querySelector('input,.te-go'):li?.querySelector('button'))?.focus()};
  const WHY={'no-answer':'El TPV no contestó y no sabemos si lo tiene. Búscalo en el TPV antes de decidir.',codes:'Falta el código del TPV de estos productos.',rejected:'El TPV lo ha rechazado.',unreachable:'Lleva un día sin poder enviarse.',
    'sale-by-hand':'La venta se pasó a mano. Haz también la devolución en el TPV.',adapter:'Este TPV ya no está conectado. Pásalo a mano.'};
  function item(x){
    const doubt=x.status==='doubt',open=ask?.id===x.id?ask.mode:null,kids=[P('te-n',title(x)),P(doubt?'te-w':'te-c',t(doubt?WHY['no-answer']:WHY[x.reason]||'Los importes no cuadran con lo cobrado. Pásalo a mano y avísanos.'))];
    if(x.detail?.said)kids.push(P('te-c',t('El TPV dice: «{x}»',{x:x.detail.said})));
    if(open==='done'){const n=h('input',{id:'te-tk-'+x.id,maxlength:'80',autocomplete:'off'});
      kids.push(h('label',{},t('Número de tique (si lo tienes)'),n),h('div',{class:'te-b'},B(t('Confirmar'),()=>act({action:'out-resolve',id:x.id,decision:'done',externalId:n.value.trim()}),{class:'te-go'}),B(t('Volver'),toggle(x,'done'))))}
    else if(open==='again')kids.push(P('te-w',t('¿Seguro que no está? Si está, saldrán dos tiques.')),h('div',{class:'te-b'},B(t('Sí, enviar otra vez'),()=>act({action:'out-resolve',id:x.id,decision:'again'}),{class:'te-go'}),B(t('Volver'),toggle(x,'again'))));
    else{
      const miss=x.reason==='codes'?x.detail?.missing||[]:[];
      if(miss.length)kids.push(...miss.map((m,i)=>{const id=`te-dl-${x.id}-${i}`,k=x.id+'|'+m.key,name=m.key==='envio:reparto'?t('Reparto'):m.name;
        return h('label',{},t('Código de {x} en el TPV',{x:name}),h('input',{'data-key':m.key,list:m.options?.length?id:null,maxlength:'120',autocomplete:'off',value:typed.get(k)||'',oninput:e=>typed.set(k,e.target.value)}),
          m.options?.length?[h('small',{},t('Tiene varios códigos: {l}',{l:m.options.join(', ')})),h('datalist',{id},m.options.map(o=>h('option',{value:o})))]:null)}));
      const retry=doubt||['rejected','unreachable'].includes(x.reason);
      kids.push(h('div',{class:'te-b'},miss.length?B(t('Guardar y enviar'),()=>{const li=box.querySelector(`li[data-id="${x.id}"]`),inputs=[...li.querySelectorAll('[data-key]')],empty=inputs.find(n=>!n.value.trim());
          if(empty){note=t('Escribe todos los códigos.');live.textContent=note;empty.focus();return}act({action:'out-codes',codes:Object.fromEntries(inputs.map(n=>[n.dataset.key,n.value.trim()]))})},{class:'te-go'}):null,
        B(t('Ya está en el TPV'),toggle(x,'done')),retry?B(t(doubt?'No está: enviar otra vez':'Enviar otra vez'),doubt?toggle(x,'again'):()=>act({action:'out-resolve',id:x.id,decision:'again'})):null));
    }
    return h('li',{'data-id':x.id,'data-status':x.status},kids);
  }
  function draw(){
    live.textContent=note;const head=[h('h5',{id:'te-t'},t('Pedidos de la web en tu TPV')),P('te-c',t('Cada pedido pagado en la web se manda a tu TPV. El tique lo emite el TPV, no la web.'))];
    if(state!=='ready'){box.replaceChildren(...head,P('',t(state==='wait'?'Leyendo…':'No se ha podido leer. Prueba otra vez.')),...(state==='error'?[h('div',{class:'te-b'},B(t('Probar otra vez'),load))]:[]));return}
    if(D.test)head.push(P('te-test',t('Ensayo: todavía no hay conexión con un TPV real y no se emite ningún tique.')));
    const late=D.enabled&&D.queue&&D.oldestSeconds>=LATE,set=on=>()=>act({action:'out-set',enabled:on,adapter:D.adapter});
    const main=D.enabled?[P('te-say',D.queue?t('Enviados: {n}. Esperan: {q}.',{n:D.sent,q:D.queue}):D.attentionTotal?t('Enviados: {n}. Sin resolver: {m}.',{n:D.sent,m:D.attentionTotal}):D.sent?t('Todo enviado: {n}.',{n:D.sent}):t('Aún no ha entrado ningún pedido.')),
        late?P('te-w',t('El más antiguo espera desde hace {m} minutos. Mira si tu TPV está encendido y con internet.',{m:Math.floor(D.oldestSeconds/60)})):null,
        h('div',{class:'te-b'},D.queue?B(t('Enviar ahora'),()=>act({action:'out-run'}),{class:'te-go'}):null,B(t('Pausar'),set(false)))]
      :D.ready===false?[P('te-say',t('Tu TPV todavía no está conectado.')),P('te-c',t('Cuando lo esté, podrás encender el envío aquí. Mientras, pasa los pedidos a mano.'))]
      :[P('te-c',t('Solo se mandan los pedidos que se paguen desde que lo enciendas.')+' '+t('Los que se paguen mientras está en pausa no se mandan: pásalos a mano.')),h('div',{class:'te-b'},B(t(D.test?'Encender el ensayo':'Encender el envío'),set(true),{class:'te-go'}))];
    box.replaceChildren(...[...head,...main,
      D.attention.length?[h('h6',{},t('Necesitan que los mires ({n})',{n:D.attentionTotal})),h('ul',{'data-mirar':''},D.attention.map(item)),D.attentionTotal>D.attention.length?P('te-c',t('Se muestran 50. Faltan {n}.',{n:D.attentionTotal-D.attention.length})):null]:null,live,
      D.recent.length?h('details',{},h('summary',{},t('Últimos enviados')),h('ul',{},D.recent.map(x=>h('li',{class:'te-r'},h('span',{},title(x)),h('span',{class:'te-c'},x.externalId?t('Tique {x}',{x:x.externalId}):t('Pasado a mano')))))):null].flat().filter(Boolean));
  }
  async function load(){state='wait';draw();const r=await call({action:'out'}).catch(()=>({}));if(r.ok){D=r;state='ready'}else state='error';draw()}
  I.onChange(()=>draw());await load();
}
