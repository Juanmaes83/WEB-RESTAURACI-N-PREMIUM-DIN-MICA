/* Tu bodega desde el móvil · las pantallas (28/12/2026): la lista, escanear, revisar la ficha y cada vino.
   Escribe en la MISMA bodega que usan la web, el Pedido y el sumiller (modules.cellar) y en la única lista de agotados.
   Lo que llega de un código o de una etiqueta es una sugerencia: hasta que una persona pulsa «Guardar», no hay nada guardado. */
import {live,codeInFile,labelInFile,warmUp} from './studio-movil-lector.mjs';
import {FORMATS} from './commerce/botella.mjs';
import {traerView} from './studio-movil-traer.mjs';
const PIC={tinto:'tinto',blanco:'blanco',rosado:'rosado',espumoso:'cava',generoso:'jerez',dulce:'jerez',cerveza:'cerveza'};
export function cellarViews({D,h,btn,text,sw,row,rows,small,back,go,draw,edit,why,can,api,P,off,plain,leaving,attempt}){
  const wines=()=>D.wines(P()).filter(w=>w?.id&&D.line(w.name)),cl=n=>n?FORMATS.find(([c])=>c===+n)?.[1]||String(n).replace('.',',')+' cl':'';
  const pic=w=>typeof w.image?.src==='string'&&w.image.src||typeof w.image==='string'&&w.image||`assets/biblioteca/bodega/botella-${PIC[w.type]||'tinto'}.webp`;
  const out=w=>{const s=D.servings(w),o=off();return s.length>0&&s.every(k=>o.includes(`bodega:${w.id}:${k}`))},sub=w=>[w.do||w.winery,w.vintage,+w.format&&+w.format!==75?cl(w.format):''].filter(Boolean).join(' · ')||'Sin más datos';
  const price=w=>D.line(w.bottle)||(D.line(w.glass)?w.glass+' copa':'—'),fresh=()=>({gtin:'',from:'mano',v:{type:'tinto',format:75},sug:new Set(),year:''});
  let query='',draft=null,saved='',caja=null,few=false;const list_=traerView({D,h,btn,small,back,go,draw,why,P,plain,attempt});
  const left=w=>{const n=D.count(w.stock);return n==null?null:n===0?'No queda ninguna':n===1?'Queda 1':`Quedan ${n}`};
  const full=()=>D.wines(P()).length>=D.MAX_WINES;

  const BODEGA=()=>{
    saved='';caja=null;
    const all=wines(),n=all.length,list=h('ul',{class:'sm-list'}),q=h('input',{class:'sm-search',type:'search',placeholder:'Buscar en la bodega','aria-label':'Buscar en la bodega',value:query});
    const paint=()=>{const k=plain(query),hit=all.filter(w=>!few||D.short(w)).filter(w=>plain([w.name,w.winery,w.do,w.grape,w.vintage].join(' ')).includes(k));
      list.replaceChildren(...(hit.length?hit.map(w=>h('li',{},row(w.name,[small(sub(w)),out(w)?h('small',{class:'alert'},'Agotado'):null,left(w)?h('small',{class:D.short(w)?'alert':''},left(w)):null],'vino/'+w.id,price(w),pic(w)))):[h('li',{class:'sm-log'},query||few?'Ninguna botella se llama así.':'Todavía no hay botellas. Escanea la primera.')]))};
    const low=all.filter(D.short).length,got=list_.traidos();if(!low)few=false;const chip=low?h('button',{type:'button',class:'sm-chip',id:'quedan-pocas','aria-pressed':String(few),onclick:()=>{few=!few;chip.setAttribute('aria-pressed',String(few));paint()}},`Quedan pocas (${low})`):null;
    q.oninput=()=>{query=q.value;paint()};paint();const on=P().modules?.cellar?.enabled===true;
    return [back('carta','Carta'),h('h2',{},'Tu bodega'),got?h('p',{class:'sm-lead',role:'status'},got===1?'1 vino guardado de tu lista.':`${got} vinos guardados de tu lista.`):null,full()?h('p',{class:'sm-card','data-w':'1'},`La bodega admite ${D.MAX_WINES} botellas y ya las tienes. Quita una para añadir otra.`):[btn('Escanear una botella',()=>go('escanear'),'go'),btn('Escribir una a mano',()=>{draft=fresh();go('botella')}),btn('Traer mi lista: Excel, CSV o carta',()=>go('traer'))],
      n>5?q:null,chip,list,h('div',{class:'sm-card'},sw('La bodega se ve en tu web',n<2?'Hacen falta al menos 2 botellas':on?'Tus clientes la ven al publicar':'Ahora está oculta',on,v=>{const r=edit({k:'bodega',v});if(r)draw(false);return r},{disabled:n<2&&!on})),
      h('p',{class:'sm-note'},`${n} de ${D.MAX_WINES} botellas. Es la misma bodega que usan tu web, el pedido y el sumiller.`)];
  };

  /* ───── escanear ───── */
  const ESCANEAR=()=>{
    saved='';caja=null;
    const say=h('p',{class:'sm-lead',role:'status',id:'lector-voz'},'Abriendo la cámara…'),video=h('video',{'aria-label':'Imagen de la cámara',muted:true,playsinline:true}),box=h('div',{class:'sm-cam','data-s':'abriendo'},video,h('i',{'aria-hidden':'true'})),torch=btn('Encender la luz',async()=>{torch.textContent=await cam?.torch()?'Apagar la luz':'Encender la luz'},'',{hidden:true}),retry=btn('Abrir la cámara',()=>open(),'go',{hidden:true}),answer=h('div',{id:'lector-respuesta'});
    let cam=null,gone=false,turn=0;const here=()=>!gone&&location.hash==='#escanear',halt=s=>{turn++;cam?.stop();cam=null;torch.hidden=true;box.dataset.s=s};
    const TROUBLE={permiso:'La cámara está bloqueada para esta página. Puedes darle permiso en los ajustes del navegador, o usar una foto.','sin-camara':'Aquí no se puede abrir la cámara. Usa una foto o escribe el código.',ocupada:'Otra aplicación está usando la cámara. Ciérrala y vuelve a abrirla aquí.',lector:'No se ha podido descargar el lector. Comprueba la conexión.'};
    async function open(){
      answer.replaceChildren();retry.hidden=true;box.dataset.s='abriendo';say.textContent='Abriendo la cámara…';const mine=++turn;
      try{const c=await live(video,{onCode:g=>{if(mine===turn&&here()){halt('leido');found(g)}}});if(mine!==turn||!here()){c.stop();return}cam=c;box.dataset.s='viva';torch.hidden=!c.hasTorch;torch.textContent='Encender la luz';say.textContent='Pon el código de barras dentro del marco.'}
      catch(e){if(mine!==turn||!here())return;box.dataset.s='sin';say.textContent=TROUBLE[e.why]||TROUBLE['sin-camara'];retry.hidden=false}
    }
    /* el código: primero la bodega del local; si no está, el catálogo abierto */
    async function found(g){
      draft=null;const mine=wines().filter(w=>w.gtin===g);
      if(mine.length){say.textContent='Ya está en tu bodega.';answer.replaceChildren(rows(mine.map(w=>row(w.name,small(sub(w)),'vino/'+w.id,price(w),pic(w)))),full()?'':btn('Es otra añada u otro formato',()=>{const w=mine[0];draft={...fresh(),gtin:g,from:'otra',v:{...Object.fromEntries(['name','winery','type','do','grape','format'].filter(k=>w[k]).map(k=>[k,w[k]]))}};go('botella')}),btn('Escanear otra',()=>open(),'go'));return}
      if(full()){say.textContent=`Esta botella no está, y la bodega ya tiene ${D.MAX_WINES}.`;answer.replaceChildren(btn('Volver a la bodega',()=>go('bodega')));return}
      say.textContent='No está en tu bodega. Buscando en el catálogo…';const t=turn;let r;try{r=await api('movil-botella',{code:g})}catch{r={}}
      if(t!==turn||!here())return;draft={...fresh(),gtin:g,from:'codigo'};
      if(r.ok&&r.found){const {vintage,drink,...f}=r.found,v=Object.fromEntries(Object.entries(f).filter(([,x])=>x));draft={gtin:g,from:'catalogo',v:{type:'tinto',format:75,...v},sug:new Set(Object.keys(v)),year:vintage||'',odd:!drink,noType:!v.type};return go('botella')}
      say.textContent=r.internal?'Ese código es interno de una tienda: no dice qué vino es.':r.ok?'El catálogo no conoce esta botella.':'El catálogo no contesta ahora.';
      answer.replaceChildren(h('p',{},'El código se queda guardado con la ficha: la próxima vez se abrirá sola.'),labelBtn('Hacer una foto de la etiqueta','go'),btn('Escribir la ficha',()=>go('botella')),btn('Escanear otra',()=>open()));
    }
    const file=(label,cls,on)=>{const i=h('input',{type:'file',accept:'image/*','aria-label':label,onchange:async()=>{const f=i.files[0];i.value='';if(f)await on(f)}});return h('label',{class:'sm-btn sm-file '+cls},label,i)};
    function labelBtn(label,cls=''){return file(label,cls,async f=>{
      halt('foto');const t=turn;answer.replaceChildren();say.textContent='Leyendo la etiqueta en este móvil…';
      try{const r=await labelInFile(f,p=>{if(t===turn&&here())say.textContent=`Leyendo la etiqueta en este móvil… ${p} %`});if(t!==turn||!here())return;
        const {confidence,drink,...x}=r,v=Object.fromEntries(Object.entries(x).filter(([,y])=>y)),keep=draft&&draft.gtin&&draft.from==='codigo'?draft.gtin:'';
        draft={gtin:keep,from:'etiqueta',v:{type:'tinto',format:75,...v},sug:new Set(Object.keys(v)),year:'',empty:!Object.keys(v).length,noType:!v.type,weak:confidence<60};go('botella')}
      catch{if(t!==turn||!here())return;say.textContent='No se ha podido leer la foto. Prueba con más luz y de frente, o escribe la ficha.';answer.replaceChildren(btn('Escribir la ficha',()=>{draft=draft||fresh();go('botella')}));retry.hidden=false}})}
    const byHand=h('input',{type:'text',inputmode:'numeric',maxLength:20,autocomplete:'off',placeholder:'8410000000000'}),bad=h('p',{class:'sm-bad',role:'alert',hidden:true});
    leaving().push(()=>{if(cam||box.dataset.s==='abriendo'){halt('sin');say.textContent='La cámara está cerrada.';retry.hidden=false}});
    const watch=()=>{if(location.hash!=='#escanear'){gone=true;halt('sin');removeEventListener('hashchange',watch)}};addEventListener('hashchange',watch);
    warmUp();setTimeout(open,0);
    return [back('bodega','Tu bodega'),h('h2',{},'Escanear una botella'),box,say,torch,retry,answer,
      h('details',{class:'sm-card sm-mas'},h('summary',{},'La cámara no lo lee'),h('p',{},'Los códigos arrugados, curvos o con brillo cuestan más. Prueba con otra de estas:'),
        file('Foto del código','',async f=>{halt('foto');const t=turn;answer.replaceChildren();say.textContent='Buscando el código en la foto…';let g=null;try{g=await codeInFile(f)}catch{}if(t!==turn||!here())return;if(g)return found(g);say.textContent='No se ve ningún código en la foto. Acércate más o usa la etiqueta.';retry.hidden=false}),labelBtn('Foto de la etiqueta'),
        h('form',{onsubmit:e=>{e.preventDefault();const g=D.gtin(byHand.value);bad.hidden=!!g;if(!g){bad.textContent='Revisa los números: ese código no es correcto.';return}halt('leido');found(g)}},h('label',{class:'sm-f'},'Escribe los números del código',byHand),bad,h('button',{type:'submit',class:'sm-btn'},'Buscar este código'))),
      h('p',{class:'sm-note'},'La imagen de la cámara y las fotos no salen de este móvil. Al catálogo abierto solo se le pregunta por el número.')];
  };

  /* ───── revisar la ficha antes de guardarla ───── */
  const options=(list,v)=>list.map(([k,t])=>h('option',{value:String(k),selected:String(k)===String(v)},t)),formats=v=>[...FORMATS,...(v&&!FORMATS.some(([c])=>c===+v)?[[+v,cl(v)]]:[])].map(([c,t])=>[c,t]);
  const BOTELLA=()=>{
    const d=draft=draft||fresh(),fields={},mark=(k,node,extra)=>{const s=d.sug.has(k)?h('small',{class:'sm-sug'},'Sugerido. Compruébalo.'):null,done=()=>{d.sug.delete(k);s?.remove()};node.addEventListener('input',()=>{d.v[k]=node.value;done()});node.addEventListener('change',()=>{d.v[k]=node.value;done()});fields[k]=node;return [node,s,extra]};
    const f=(k,x={})=>h('label',{class:'sm-f'},D.WINE[k][0],mark(k,h('input',{type:'text',name:k,maxLength:D.WINE[k][1],value:d.v[k]||'',autocomplete:'off',...x.p}),x.hint?h('small',{},x.hint):null)),bad=h('p',{class:'sm-bad',role:'alert',hidden:true});
    const LEAD={catalogo:'Datos de Open Food Facts, un catálogo que rellena la gente. Compáralos con la botella.',etiqueta:d.empty?'La etiqueta no se ha podido leer. Escribe la ficha.':`Leído de tu foto${d.weak?', con dificultad':''}. Compáralo con la botella.`,codigo:'Escribe lo que pone en la botella. El código ya va con la ficha.',otra:'Copiado de la que ya tienes. Cambia la añada o el formato.',mano:'Solo el nombre es obligatorio.'};
    return [back('bodega','Tu bodega'),h('h2',{},'Revisa la ficha'),h('p',{class:'sm-lead'},LEAD[d.from]),d.odd?h('p',{class:'sm-card','data-w':'1'},'El catálogo no la tiene como bebida. Asegúrate de que es esta botella.'):null,
      h('form',{id:'ficha-botella',onsubmit:e=>{e.preventDefault();const id='vino-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),wine=Object.fromEntries([...Object.entries(fields).map(([k,n])=>[k,n.value]),['gtin',d.gtin]]);
        const twin=D.twin(D.wines(P()),{...wine,id});if(twin){bad.replaceChildren('Esa botella ya está en tu bodega. ',h('a',{href:'#vino/'+twin.id},'Abrir su ficha'));bad.hidden=false;return}
        const r=attempt({k:'vino',id,v:{wine},was:null});if(r){bad.textContent=why(r);bad.hidden=false;return}saved=id;draft=null;go('vino/'+id,true)}},
        f('name',{p:{required:true}}),f('winery'),h('label',{class:'sm-f'},'Tipo',mark('type',h('select',{name:'type'},options(Object.entries(D.WINE_TYPES),d.v.type)),d.noType?h('small',{class:'sm-sug'},'No se sabe el tipo: elígelo tú.'):null)),
        h('div',{class:'sm-two'},f('vintage',{p:{inputmode:'numeric'},hint:d.year?`El catálogo dice ${d.year}. Mira la tuya.`:'La que pone en la botella'}),h('label',{class:'sm-f'},'Formato',mark('format',h('select',{name:'format'},options(formats(d.v.format),d.v.format))))),
        f('do'),f('grape'),h('div',{class:'sm-two'},f('bottle',{p:{placeholder:'24 €'}}),f('glass',{p:{placeholder:'4 €'}})),d.gtin?h('p',{class:'sm-note'},'Código de barras: '+d.gtin):null,bad,h('button',{type:'submit',class:'sm-btn go'},'Guardar en mi bodega'))];
  };
  /* ───── existencias y lotes: solo las ve el equipo. No se descuentan solas con los pedidos: las lleva la casa ───── */
  const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},day=d=>d?d.split('-').reverse().join('/'):'';
  /* lo que se va escribiendo de la caja vive fuera de la pantalla: la ficha se repinta al llegar al servidor y antes se lo llevaba (29/12) */
  const STOCK=(w,S,o)=>{
    const id=w.id,n=D.count(w.stock),lots=Array.isArray(w.lots)?w.lots:[],put=(f,v)=>{if(edit({k:'vino.dato',id,f,v}))draw(false)},whole=s=>/^\s*\d{1,5}\s*$/.test(s)?+s:null,off=S.length&&S.every(k=>o.includes(`bodega:${id}:${k}`));
    if(caja?.id!==id)caja={id,abierta:false,llegan:'',lote:'',fecha:today(),dice:''};const k=caja,va=f=>e=>{k[f]=e.target.value};
    const units=h('input',{type:'text',inputmode:'numeric',name:'llegan',maxLength:5,autocomplete:'off',placeholder:'6',value:k.llegan,oninput:va('llegan')}),code=h('input',{type:'text',name:'lote',maxLength:40,autocomplete:'off',placeholder:'L 23-115',value:k.lote,oninput:va('lote')}),when=h('input',{type:'date',name:'fecha',max:today(),value:k.fecha,oninput:va('fecha')}),bad=h('p',{class:'sm-bad',role:'alert',hidden:true}),say=h('p',{class:'sm-note',role:'status'},k.dice);
    /* siempre sobre la última ficha pintada, aunque la foto se empezara a leer en otra */
    k.di=(t,lote)=>{k.dice=say.textContent=t;if(lote)k.lote=code.value=lote};
    const photo=h('input',{type:'file',accept:'image/*',capture:'environment','aria-label':'Leer el lote de una foto',onchange:async()=>{const f=photo.files[0];photo.value='';if(!f)return;k.di('Leyendo la foto en este móvil…');try{const [{readLines},{lotOf}]=await Promise.all([import('./commerce/menu-ocr.mjs'),import('./commerce/bodega-lista.mjs')]),r=await readLines(f),c=lotOf(r.lines.map(l=>l.text).join('\n'));if(c)k.di('Leído de la foto. Compruébalo con la botella.',c);else k.di('No se ve ningún lote claro. Escríbelo.')}catch{k.di('No se ha podido leer la foto. Escríbelo.')}}});
    return h('div',{class:'sm-card',id:'existencias'},h('h3',{},'Existencias'),h('div',{class:'sm-cuenta'},btn('−',()=>put('stock',Math.max(0,(n||0)-1)),'',{'aria-label':'Una menos',disabled:!n}),h('output',{},n==null?'Sin contar':n===1?'1 botella':`${n} botellas`),btn('+',()=>put('stock',(n||0)+1),'',{'aria-label':'Una más'})),
      n===0&&!off&&S.length?h('p',{class:'sm-sug'},'No queda ninguna y tu web la sigue ofreciendo. Márcala arriba como agotada.'):n>0&&off?h('p',{class:'sm-sug'},'Hay botellas, pero está marcada como agotada.'):null,
      h('label',{class:'sm-f'},'Avisar cuando queden',h('input',{type:'text',inputmode:'numeric',name:'low',maxLength:4,value:D.count(w.low)??'',placeholder:'3',onchange:e=>{const s=e.target.value.trim(),v=s===''?'':whole(s);if(v===null){e.target.value=D.count(w.low)??'';return}put('low',v)}})),
      h('details',{class:'sm-mas',id:'llega-caja',open:k.abierta,ontoggle:e=>{if(e.target.isConnected)k.abierta=e.target.open}},h('summary',{},'Ha llegado una caja'),h('form',{onsubmit:e=>{e.preventDefault();const u=whole(units.value),c=D.line(code.value)||'';if(!u){bad.textContent='Escribe cuántas botellas han llegado.';bad.hidden=false;return}
          if((c||when.value)&&edit({k:'vino.lotes',id,v:[{code:c,date:when.value,n:u},...lots].slice(0,D.MAX_LOTS)}))edit({k:'vino.dato',id,f:'stock',v:Math.min(D.COUNT.stock[1],(n||0)+u)});caja=null;draw(false)}},
        h('div',{class:'sm-two'},h('label',{class:'sm-f'},'Botellas',units),h('label',{class:'sm-f'},'Fecha',when)),h('label',{class:'sm-f'},'Lote (si lo lleva)',code),h('label',{class:'sm-btn sm-file'},'Leer el lote de una foto',photo),say,bad,h('button',{type:'submit',class:'sm-btn go'},'Sumar a las existencias'))),
      lots.length?h('div',{},h('h4',{},'Lotes recibidos'),h('ul',{class:'sm-sueltos'},lots.map((l,i)=>h('li',{},h('span',{},[l.code||'Sin lote',day(l.date),l.n!=null?`${l.n} recibidas`:''].filter(Boolean).join(' · ')),btn('Quitar',()=>{if(edit({k:'vino.lotes',id,v:lots.filter((_,k)=>k!==i)}))draw(false)},'',{'aria-label':`Quitar el lote ${l.code||day(l.date)}`}))))):null,
      h('p',{class:'sm-note'},'Solo lo ve tu equipo: no sale en la web. Los pedidos no lo descuentan solos.'));
  };
  /* `saved` dura hasta salir a la lista o a escanear: la pantalla se repinta al llegar al servidor y el botón no puede desaparecer.
     la ficha nueva se abre al guardarse; así se ve lo que ha quedado y se sigue con la siguiente */
  const VINO=id=>{
    const w=wines().find(x=>x.id===id);if(!w)return [back('bodega','Tu bodega'),h('h2',{},'Esa botella ya no está'),h('p',{},'Puede que otra persona la haya quitado.')];
    const T=(label,f,x)=>text(label,{k:'vino.dato',id,f},x),just=saved===id,o=off(),S=D.servings(w);
    const pick=(label,f,list,v)=>h('label',{class:'sm-f'},label,h('select',{name:f,onchange:e=>{const r=edit({k:'vino.dato',id,f,v:e.target.value});if(r)draw(false)}},options(list,v)));
    return [back('bodega','Tu bodega'),h('h2',{},w.name),just?[h('p',{class:'sm-lead',role:'status'},'Guardada en tu bodega.'),full()?null:btn('Escanear otra botella',()=>go('escanear'),'go')]:null,h('img',{class:'sm-botella',src:pic(w),alt:''}),
      S.length?h('div',{class:'sm-card'},S.map(k=>sw(k==='copa'?'Copa agotada':'Botella agotada',D.line(k==='copa'?w.glass:w.bottle),o.includes(`bodega:${id}:${k}`),v=>edit({k:'vino.agotado',id,f:k,v}),{'data-off':k}))):h('p',{class:'sm-note'},'Sin precio no se puede pedir. En tu web se ve igual.'),
      STOCK(w,S,o),T('Precio por botella','bottle',{max:24,placeholder:'24 €'}),T('Precio por copa','glass',{max:24,placeholder:'4 €'}),T('Nombre','name',{max:80}),T('Bodega','winery',{max:60}),pick('Tipo','type',Object.entries(D.WINE_TYPES),w.type||'tinto'),
      h('div',{class:'sm-two'},h('div',{},T('Añada','vintage',{max:24})),pick('Formato','format',[['','Sin indicar'],...formats(w.format)],w.format||'')),T('Denominación','do',{max:60}),T('Uva','grape',{max:80}),T('Notas para la sala','notes',{area:true,max:240}),
      w.gtin?h('p',{class:'sm-note'},'Código de barras: '+w.gtin):null,h('p',{class:'sm-note'},'La foto de la botella, el color de la etiqueta y los platos con los que marida se cambian en el ordenador.'),
      can('delete')?btn('Quitar de la bodega',()=>{if(!confirm(`¿Quitar «${w.name}» de la bodega? Podrás recuperarla en Ajustes, Cambios.`))return;if(edit({k:'vino',id,v:null})){leaving().length=0;go('bodega')}},'bad'):h('p',{class:'sm-note'},'Quitar botellas lo hace el dueño o el encargado. Tú puedes marcarlas como agotadas.')];
  };
  return {BODEGA,ESCANEAR,BOTELLA,VINO,TRAER:list_.TRAER};
}
