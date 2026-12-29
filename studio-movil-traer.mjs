/* Tu bodega · traer la lista de golpe (29/12/2026): Excel, CSV, el texto de la carta o su foto → fichas que revisa una persona.
   El archivo y las fotos no salen del dispositivo. Nada se guarda hasta pulsar «Guardar». Se descarga solo al abrir esta pantalla. */
import {readSheet} from './commerce/hoja.mjs';
import {fromSheets,fromText,FIELDS} from './commerce/bodega-lista.mjs';
import {FORMATS} from './commerce/botella.mjs';
const TROUBLE={viejo:'Es un Excel antiguo (.xls). Ábrelo y guárdalo como .xlsx o como CSV.',clave:'El archivo tiene contraseña. Quítasela y vuelve a probar.',grande:'Es demasiado grande. Deja solo la hoja de los vinos.',vacio:'El archivo está vacío.',pdf:'Un PDF no se puede leer aquí. Ábrelo, copia el texto y pégalo abajo.',navegador:'Este navegador no abre archivos de Excel. Guárdalo como CSV.',formato:'No parece un Excel ni un CSV.'};
const EDIT=['name','winery','type','vintage','format','do','grape','bottle','glass','stock'],PLANTILLA='Vino;Bodega;Tipo;Denominación;Uva;Añada;Formato;Precio por botella;Precio por copa;Existencias;Código de barras';
export function traerView({D,h,btn,small,back,go,draw,why,P,plain,attempt}){
  let S=null,said='',busy=false,only='todos';
  const uid=()=>'vino-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),num=n=>n===1?'1 vino':`${n} vinos`;
  /* de lo leído a la lista de repaso */
  function load(r,src){
    S={src,sheets:src.sheets||null,map:src.map||{},cols:r.cols,left:r.left,items:r.wines.map(w=>{const v={...w.v},lost=[...w.lost];if(v.gtin&&!D.gtin(v.gtin)){lost.push(`${FIELDS.gtin}: «${v.gtin}» no es correcto`);delete v.gtin}return {id:uid(),v,guess:new Set(w.guess),lost,where:w.where,on:null}})};only='todos';said='';
  }
  /* qué es cada uno ahora mismo: se calcula al pintar, porque depende de los demás y de la bodega */
  function judge(){
    const mine=D.wines(P()),seen=[];
    for(const x of S.items){
      const w={...x.v,id:x.id},alike=mine.filter(m=>(w.gtin&&m.gtin?m.gtin===w.gtin:plain(m.name)===plain(w.name))&&(+m.format||75)===(+w.format||75)&&(!w.vintage||!m.vintage));
      /* la lista no dice la añada y en casa hay una sola: es esa. Si hay varias, lo decide una persona */
      const t=D.twin(mine,w)||(!w.vintage&&alike.length===1?alike[0]:null);x.twin=t;x.up=t?['bottle','glass','stock','low'].filter(f=>x.v[f]!==undefined&&x.v[f]!==''&&!D.same(D.read(P(),{k:'vino.dato',id:t.id,f}),x.v[f])):[];
      x.state=!D.line(x.v.name)?'nombre':t?(x.up.length?'cambia':'tienes'):D.twin(seen,w)?'repetido':!x.v.type?'tipo':alike.length?'duda':'nuevo';x.use=x.on??(x.state==='nuevo');if(['nuevo','tipo','duda'].includes(x.state))seen.push(w);
    }
  }
  const CAN=x=>['nuevo','cambia','duda'].includes(x.state);
  const ready=()=>S.items.filter(x=>x.use&&CAN(x)),stop=()=>S.items.filter(x=>x.state==='tipo'||x.state==='nombre');
  const LABEL={nuevo:'Nuevo',cambia:'Ya la tienes: cambia',tienes:'Ya la tienes igual',repetido:'Repetido en la lista',duda:'Puede que ya la tengas: mira la añada',tipo:'Falta decir qué tipo es',nombre:'Falta el nombre'};

  const START=()=>{
    const say=h('p',{class:'sm-lead',role:'status',id:'traer-voz'},said||'Trae todos tus vinos de una vez. Los repasas aquí antes de guardar.'),area=h('textarea',{rows:8,maxLength:60000,placeholder:'TINTOS\nViña Clara Crianza 2019, Rioja … 3,50 € / 18 €'});
    const run=async f=>{if(busy)return;busy=true;try{await f()}catch(e){said='';say.textContent=TROUBLE[e?.why]||'No se ha podido leer. Prueba con otro archivo o pega el texto.';busy=false;return}busy=false;if(location.hash!=='#traer')return;if(!S.items.length){const n=S.left.length;S=null;say.textContent=n?`No he encontrado vinos entre ${n} renglones. Comprueba que cada vino tenga su nombre y, en la carta, su precio en el mismo renglón.`:'No he encontrado vinos.';return}draw()};
    const pick=(label,cls,accept,on,many)=>{const i=h('input',{type:'file',accept,multiple:!!many,'aria-label':label,onchange:()=>{const f=[...i.files];i.value='';if(f.length)run(()=>on(f))}});return h('label',{class:'sm-btn sm-file '+cls},label,i)};
    return [back('bodega','Tu bodega'),h('h2',{},'Traer mi lista'),say,
      pick('Elegir un Excel o un CSV','go','.xlsx,.csv,.tsv,.txt,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',async([f])=>{say.textContent='Leyendo el archivo…';const sheets=await readSheet(f);load(fromSheets(sheets),{sheets})}),
      pick('Fotos de la carta de vinos','','image/*',async files=>{const {readPhoto}=await import('./commerce/menu-ocr.mjs');let text='',low=false;for(let i=0;i<files.length;i++){const r=await readPhoto(files[i],{onProgress:p=>{say.textContent=`Leyendo la foto ${files.length>1?`${i+1} de ${files.length} `:''}en este móvil… ${p} %`}});text+=r.text+'\n';low||=r.confidence<70}load(fromText(text),{});S.weak=low},true),
      h('details',{class:'sm-card sm-mas'},h('summary',{},'Pegar el texto de la carta'),h('label',{class:'sm-f'},'Un vino en cada renglón, con su precio',area),btn('Leer el texto',()=>run(async()=>load(fromText(area.value),{})))),
      h('details',{class:'sm-card sm-mas'},h('summary',{},'Cómo preparar el Excel'),h('p',{},'Una fila por vino. Con una columna de nombre basta. También se entienden bodega, tipo, denominación, uva, añada, formato, precios, existencias, lote y código de barras, en cualquier orden.'),h('p',{},'El precio de compra no se guarda: se reconoce y se deja fuera.'),
        h('a',{class:'sm-btn',download:'plantilla-bodega.csv',href:URL.createObjectURL(new Blob(['\ufeff'+PLANTILLA+'\r\n'],{type:'text/csv;charset=utf-8'}))},'Descargar una plantilla')),
      h('p',{class:'sm-note'},'El archivo y las fotos no salen de este dispositivo. También puedes hacerlo desde un ordenador, entrando aquí con tu cuenta.')];
  };

  const opt=(l,v)=>l.map(([k,t])=>h('option',{value:String(k),selected:String(k)===String(v??'')},t));
  function card(x){
    const v=x.v,set=(k,val)=>{if(k==='format')val=val===''?'':+val;if(k==='stock')val=val.trim()===''?'':/^\d{1,5}$/.test(val.trim())?+val:v.stock??'';if(val==='')delete v[k];else v[k]=val;x.guess.delete(k);x.on=null;refresh(x)};
    const field=k=>h('label',{class:'sm-f'},FIELDS[k],k==='type'?h('select',{name:k,onchange:e=>set(k,e.target.value)},opt([['','Elige el tipo'],...Object.entries(D.WINE_TYPES)],v.type)):k==='format'?h('select',{name:k,onchange:e=>set(k,e.target.value)},opt([...FORMATS,...(v.format&&!FORMATS.some(([c])=>c===+v.format)?[[v.format,v.format+' cl']]:[])],v.format)):
      h('input',{type:'text',name:k,value:String(v[k]??''),maxLength:D.WINE[k]?.[1]||5,inputmode:k==='stock'||k==='vintage'?'numeric':null,autocomplete:'off',onchange:e=>set(k,D.line(e.target.value)||'')}),x.guess.has(k)?h('small',{class:'sm-sug'},'Deducido. Compruébalo.'):null);
    const can=CAN(x),tick=h('input',{type:'checkbox',checked:x.use&&can,disabled:!can,'aria-label':`Traer ${v.name||'este vino'}`,onchange:()=>{x.on=tick.checked;x.use=tick.checked;foot()}});
    const old=f=>D.read(P(),{k:'vino.dato',id:x.twin.id,f}),sub=[D.WINE_TYPES[v.type],v.do||v.winery,v.vintage,v.format&&+v.format!==75?FORMATS.find(([c])=>c===+v.format)?.[1]||v.format+' cl':''].filter(Boolean).join(' · ');
    const d=h('details',{class:'sm-traer','data-estado':x.state,'data-id':x.id},h('summary',{},h('span',{},h('b',{},v.name||'Sin nombre'),small(sub||'Sin más datos'),x.state==='nuevo'?null:h('small',{class:can||x.state==='tienes'?'':'alert'},LABEL[x.state]+(x.up.length?` ${x.up.map(f=>`${({bottle:'botella',glass:'copa',stock:'existencias',low:'aviso'})[f]} ${old(f)===''?'—':old(f)} → ${v[f]}`).join(' · ')}`:''))),h('span',{},v.bottle||(v.glass?v.glass+' copa':'—'))));
    /* los campos se crean al abrir: con 300 vinos serían 3.000 */
    d.addEventListener('toggle',()=>{if(d.open&&d.children.length===1){d.append(h('div',{class:'sm-campos'},x.lost.length?h('p',{class:'sm-sug'},'No he entendido: '+x.lost.join(' · ')):null,x.where?h('p',{class:'sm-note'},'Sale de: '+x.where):null,EDIT.map(field)))}});
    return h('li',{},h('label',{class:'sm-tick'},tick),d);
  }
  let ul,bar,count;
  function refresh(x){judge();const li=ul.querySelector(`[data-id="${x.id}"]`)?.closest('li');if(li){const open=li.querySelector('details').open,k=document.activeElement?.name,n=card(x);li.replaceWith(n);if(open){n.querySelector('details').open=true;setTimeout(()=>n.querySelector(`[name="${k}"]`)?.focus(),0)}}foot()}
  function foot(){const n=ready().length,s=stop().length;bar.replaceChildren(...[s?h('p',{class:'sm-sug'},`${s===1?'A 1 le falta':`A ${s} les falta`} el tipo o el nombre. No se guardan hasta que lo digas.`):null,h('button',{type:'button',class:'sm-btn go',id:'traer-guardar',disabled:!n,onclick:save},n?`Guardar ${num(n)}`:'Nada que guardar')].filter(Boolean));count.textContent=`He leído ${num(S.items.length)}. Marcados para guardar: ${n}.`}
  async function save(){
    const list=ready(),b=document.getElementById('traer-guardar');b.disabled=true;let ok=0,bad=null;
    for(const [i,x] of list.entries()){
      let r='';if(x.state==='cambia'){for(const f of x.up)r=r||attempt({k:'vino.dato',id:x.twin.id,f,v:x.v[f]})}
      else{const {lot,...w}=x.v;r=attempt({k:'vino',id:x.id,v:{wine:{...w,...(lot?{lots:[{code:lot,...(Number.isInteger(w.stock)?{n:w.stock}:{})}]}:{})}},was:null})}
      if(r){bad=r;x.on=false;if(r==='bodega-llena'||r==='cargando')break}else{ok++;x.done=true}
      if(i%10===9){b.textContent=`Guardando ${i+1} de ${list.length}…`;await new Promise(r=>setTimeout(r,0))}
    }
    S.items=S.items.filter(x=>!x.done);
    if(bad){said='';S.note=`${ok?`Guardados ${num(ok)}. `:''}${why(bad)}`;return draw()}
    S=null;said='';traido=ok;go('bodega');
  }
  let traido=0;
  const REVIEW=()=>{
    judge();const kinds=[['todos','Todos',()=>true],['revisar','Por completar',x=>x.state==='tipo'||x.state==='nombre'],['mios','Ya los tienes',x=>['tienes','cambia','duda'].includes(x.state)]].map(([k,t,f])=>[k,t,S.items.filter(f)]);
    ul=h('ul',{class:'sm-list sm-traidos'});bar=h('div',{class:'sm-pie'});count=h('p',{class:'sm-lead',role:'status',id:'traer-voz'});
    const fill=()=>ul.replaceChildren(...kinds.find(([k])=>k===only)[2].map(card)),noType=S.items.filter(x=>x.state==='tipo');fill();
    const chips=h('div',{class:'sm-chips',role:'group','aria-label':'Qué vinos se ven'},kinds.filter(([k,,l])=>k==='todos'||l.length).map(([k,t,l])=>h('button',{type:'button',class:'sm-chip','aria-pressed':String(k===only),onclick:e=>{only=k;chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)));fill()}},`${t} (${l.length})`)));
    const many=S.cols.some(c=>c.sheet);
    const out=[h('button',{type:'button',class:'sm-back',onclick:()=>{if(!confirm('¿Dejar esta lista? Lo que no has guardado se pierde.'))return;S=null;draw()}},'‹ Empezar otra vez'),h('h2',{},'Repasa la lista'),count,S.note?h('p',{class:'sm-card','data-w':'1',role:'alert'},S.note):null,S.weak?h('p',{class:'sm-card','data-w':'1'},'La foto se ha leído con dificultad. Repasa con calma nombres y precios.'):null,
      noType.length>1?h('div',{class:'sm-card'},h('label',{class:'sm-f'},`A los ${noType.length} que no dicen el tipo, ponles`,h('select',{id:'tipo-todos',onchange:e=>{if(!e.target.value)return;for(const x of noType)x.v.type=e.target.value;draw(false)}},opt([['','Uno por uno'],...Object.entries(D.WINE_TYPES)],'')))):null,
      S.cols.length?h('details',{class:'sm-card sm-mas',open:S.openCols},h('summary',{},'Qué es cada columna'),h('p',{class:'sm-note'},'Si cambias una, se vuelve a leer el archivo y se pierde lo que hayas corregido a mano.'),S.cols.map(c=>h('label',{class:'sm-f'},(many&&c.sheetName?c.sheetName+' · ':'')+c.title,h('select',{'data-col':`${c.sheet}:${c.i}`,onchange:e=>{(S.map[c.sheet]??={})[c.i]=e.target.value;load(fromSheets(S.sheets,{map:S.map}),{sheets:S.sheets,map:S.map});S.openCols=true;draw(false)}},opt([['','No se usa'],...(c.field==='cost'?[['cost','Precio de compra: no se guarda']]:[]),...Object.entries(FIELDS)],c.field)),c.sample?h('small',{},'Por ejemplo: '+c.sample):null))):null,
      chips,ul,S.left.length?h('details',{class:'sm-card sm-mas'},h('summary',{},`Lo que no he usado (${S.left.length})`),h('ul',{class:'sm-sueltos'},S.left.slice(0,200).map(l=>h('li',{},h('small',{},`${l.sheet?l.sheet+', ':''}${S.cols.length?'fila':'renglón'} ${l.row}: `),l.text)))):null,bar];
    foot();return out;
  };
  return {TRAER:()=>S?REVIEW():START(),traidos:()=>{const n=traido;traido=0;return n}};
}
