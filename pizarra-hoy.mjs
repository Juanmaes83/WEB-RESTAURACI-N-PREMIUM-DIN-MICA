/* Momentos · «La pizarra de hoy» (27/12/2026): el formulario con el que el local cambia el menú del día en su web.
   Lo usan pizarra.html (el móvil del dueño) y la pestaña Momentos del Studio. No sabe de sesiones ni de red:
   recibe read() y save({menu,expected}) y enseña lo que responde el servidor. Lo escrito nunca se pierde si falla.
   Ver docs/MOMENTOS-EN-STUDIO.md */
const GROUPS=[['primeros','Primeros'],['segundos','Segundos'],['postres','Postres']],MAX=4;
const h=(tag,attrs={},...kids)=>{const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k in n&&k!=='list')n[k]=v;else n.setAttribute(k,v)}
  n.append(...kids.flat().filter(k=>k!=null&&k!==false));return n};
const time=iso=>{try{return new Intl.DateTimeFormat('es-ES',{hour:'numeric',minute:'2-digit'}).format(new Date(iso))}catch{return ''}};
export const EMPTY={title:'Menú del día',primeros:[],segundos:[],postres:[],price:'',note:''};
export const MESSAGES={role:'Tu cuenta no puede cambiar la pizarra de este local.',session:'La sesión ha caducado. Vuelve a entrar; lo que has escrito sigue aquí.',empty:'Escribe al menos un plato.',pizarra:'La pizarra en vivo no está activada en este entorno.',restaurant:'No encontramos este local en tu cuenta.'};

export function mountBoard(root,{read,save,base=null,normMenu,diffMenu,onSaved}={}){
  let cur=normMenu(EMPTY),revision=0,saved=null,busy=false,rows={};
  const state=h('p',{class:'pz-state'}),fields=h('div',{class:'pz-fields'}),live=h('p',{class:'pz-live',role:'status'}),clash=h('div',{class:'pz-clash',hidden:true});
  const go=h('button',{type:'submit',class:'pz-go'},'Escribir en la pizarra');
  const form=h('form',{class:'pz',noValidate:true,onsubmit:e=>{e.preventDefault();send()},oninput:()=>refresh()},state,fields,clash,h('div',{class:'pz-foot'},go,live));
  root.replaceChildren(form);
  const value=()=>normMenu({title:cur.title,price:form.elements.price.value,note:form.elements.note.value,...Object.fromEntries(GROUPS.map(([k])=>[k,rows[k].map(r=>({name:r.name.value,off:r.off.checked}))]))});
  const count=m=>GROUPS.reduce((n,[k])=>n+m[k].length,0);
  const refresh=()=>{const m=value();go.disabled=busy||!count(m)||(!!saved&&!diffMenu(saved,m).length);if(!busy)go.textContent=saved?'Cambiar la pizarra':'Escribir en la pizarra'};
  function line(k,label,l={name:'',off:false}){
    const n=rows[k].length+1,name=h('input',{type:'text',maxLength:42,value:l.name,autocomplete:'off',enterKeyHint:'next','aria-label':`${label}, plato ${n}`}),off=h('input',{type:'checkbox',checked:l.off,'aria-label':`Se ha acabado: ${label}, plato ${n}`});
    const r={name,off,node:h('div',{class:'pz-line'},name,h('label',{class:'pz-off'},off,'Agotado'))};rows[k].push(r);return r;
  }
  function draw(m){
    cur=m;rows={};fields.replaceChildren();
    for(const [k,label] of GROUPS){
      rows[k]=[];const list=h('div'),add=h('button',{type:'button',class:'pz-add',onclick:()=>{const r=line(k,label);list.append(r.node);r.name.focus();add.hidden=rows[k].length>=MAX}},'Añadir plato');
      for(const l of m[k])list.append(line(k,label,l).node);
      while(rows[k].length<(k==='postres'?1:2))list.append(line(k,label).node);
      add.hidden=rows[k].length>=MAX;fields.append(h('fieldset',{class:'pz-group'},h('legend',{},label),list,add));
    }
    fields.append(h('div',{class:'pz-two'},h('label',{},'Precio',h('input',{type:'text',name:'price',maxLength:14,value:m.price,placeholder:'14,50 €',autocomplete:'off'})),h('label',{},'Qué incluye',h('input',{type:'text',name:'note',maxLength:48,value:m.note,placeholder:'Pan, bebida y postre',autocomplete:'off'}))));
    refresh();
  }
  const say=(text,bad=false)=>{live.textContent=text;live.dataset.bad=bad?'1':'0'};
  function status(r){
    const b=r.board;revision=b?.revision||0;saved=r.live?normMenu(b.menu):null;
    state.textContent=(r.live?`En tu web ahora: el menú de hoy, escrito a las ${time(b.updatedAt)}.`:b?'Hoy todavía no has escrito la pizarra. Abajo tienes la última; revísala antes de publicarla.':'Hoy todavía no has escrito la pizarra.')
      +(r.published?'':' Tu web aún no está publicada: se verá cuando la publiques en el Studio.');
  }
  async function load(){
    say('');clash.hidden=true;let r;try{r=await read()}catch{r={ok:false}}
    if(!r?.ok){draw(normMenu(base||EMPTY));state.textContent=MESSAGES[r?.reason]||'No se ha podido leer la pizarra. Comprueba la conexión.';fields.inert=['role','pizarra','restaurant'].includes(r?.reason);go.disabled=true;
      if(!fields.inert)state.append(' ',h('button',{type:'button',class:'pz-add',onclick:load},'Volver a intentarlo'));return r}
    fields.inert=false;status(r);draw(normMenu(r.board?.menu||base||EMPTY));return r;
  }
  function conflict(b){
    clash.hidden=false;const mine=value(),theirs=b?normMenu(b.menu):null;revision=b?.revision||0;
    clash.replaceChildren(h('p',{},`Alguien ha cambiado la pizarra${b?` a las ${time(b.updatedAt)}`:''} mientras escribías. No se ha guardado lo tuyo.`),
      h('button',{type:'button',class:'pz-add',onclick:()=>{clash.hidden=true;draw(mine);send()}},'Poner lo mío'),
      theirs?h('button',{type:'button',class:'pz-add',onclick:()=>{clash.hidden=true;saved=theirs;draw(theirs);say('Esto es lo que hay escrito ahora.')}},'Quedarme con lo suyo'):null);
    clash.querySelector('button').focus();
  }
  async function send(){
    if(busy)return;const m=value();if(!count(m))return say(MESSAGES.empty,true);
    busy=true;go.disabled=true;go.textContent='Guardando…';say('');clash.hidden=true;let r;
    try{r=await save({menu:m,expected:revision})}catch{r={ok:false}}
    busy=false;
    if(r?.ok){status({live:true,board:r.board,published:published});draw(normMenu(r.board.menu));say('Hecho. Quien esté mirando la pizarra la verá cambiar en unos segundos.');onSaved?.(r.board)}
    else if(r?.status===409){conflict(r.board);refresh()}
    else{say(MESSAGES[r?.reason]||'No se ha guardado. Lo que has escrito sigue aquí: comprueba la conexión y vuelve a pulsar.',true);refresh()}
    return r;
  }
  let published=true;draw(normMenu(base||EMPTY));state.textContent='Leyendo la pizarra…';go.disabled=true;
  const ready=load().then(r=>{published=r?.published!==false;return r});
  return {ready,load,value,state:()=>({revision,saved,busy})};
}
