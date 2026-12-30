const text=v=>typeof v==='string' && v.trim().length>0;
export function carta(menu,min=1,max=Infinity){
  const valid=[],seen=new Set();
  for(const dish of Array.isArray(menu)?menu:[]){
    if(!dish||dish.available===false)continue;
    const {id,es,en,image,price,allergens}=dish;
    if(![id,es,en,image].every(text)||es.length>60||en.length>60)continue;
    let url;
    try{url=new URL(image,document.baseURI)}catch{continue}
    if(url.username||url.password||!(url.protocol==='https:'||
      (url.protocol==='http:'&&url.origin===location.origin)))continue;
    const keys=[id,es,en,url.href].map((s,i)=>i+':'+(i===3?s:s.trim().normalize().toLowerCase()));
    if(keys.some(k=>seen.has(k)))continue;
    keys.forEach(k=>seen.add(k));
    valid.push({...dish,image:url.href,price:text(price)?price:null,
      allergens:Array.isArray(allergens)&&allergens.every(text)?[...allergens]:null});
  }
  if(valid.length<min||valid.length>max)
    throw RangeError('Platos disponibles: '+valid.length+'. Se necesitan '+min+(Number.isFinite(max)?'–'+max:' como mínimo'));
  return valid;
}

export function grupos(options,count){
  const menu=carta(options.menu);
  if(!Array.isArray(options.grupos)||options.grupos.length!==count)throw RangeError('Se necesitan '+count+' grupos');
  return options.grupos.map((g,i)=>{
    if(!text(g?.es)||!text(g.en)||!Array.isArray(g.items))throw Error('Grupo incompleto '+(i+1));
    const ids=[...new Set(g.items.map(x=>typeof x==='string'?x:x?.id))];
    return {...g,items:ids.map(id=>menu.find(d=>d.id===id)).filter(Boolean)};
  });
}

export function marca(app,brand){
  const el=app.querySelector('.brand');
  if(text(brand))el.textContent=brand;
  else el.remove();
}

// Cada instancia conserva su propio reloj. Los botones de selección no cambian de pantalla.
export function guard(){
  let last=-Infinity;
  return event=>{
    const now=performance.now();
    if(event.detail && now-last<250)return true;
    last=now;
    return false;
  };
}

export function mostrar(parent,experience,dishes,lang,options,withPhoto=true){
  const es=lang==='es';
  const create=(host,tag,label='')=>{
    const node=document.createElement(tag);
    node.textContent=label;
    host.append(node);
    return node;
  };
  const panel=create(parent,'div');
  panel.className='resultado';
  for(const d of dishes){
    const row=create(panel,'div');
    if(withPhoto){
      const img=create(row,'img');
      img.alt='';
      img.onerror=()=>img.remove();
      img.src=d.image;
    }
    const info=create(row,'div');
    if(withPhoto)create(info,'strong',d[lang]);
    if(d.price)create(info,'div',d.price);
    create(info,'div',d.allergens===null
      ?(es?'Pregunta al equipo por los alérgenos':'Ask the team about allergens')
      :(es?'Alérgenos: ':'Allergens: ')+(d.allergens.join(', ')||(es?'ninguno declarado':'none declared')));
  }
  const {actions,onAction}=options;
  if(typeof onAction!=='function'||!Array.isArray(actions))return;
  const status=create(panel,'div');
  status.setAttribute('role','status');
  let busy=false;
  for(const a of actions.filter(a=>text(a?.id)&&text(a.es)&&text(a.en)).slice(0,2)){
    const button=create(panel,'button',a[lang]);
    button.type='button';
    button.className='primary';
    button.dataset.key='menu';
    button.onclick=async event=>{
      event.stopPropagation();
      if(busy)return;
      busy=true;
      status.textContent='';
      try{await onAction({experience,action:a.id,ids:dishes.map(d=>d.id)})}
      catch{status.textContent=es?'No se pudo completar. Vuelve a intentarlo.':'Could not complete this. Please try again.'}
      finally{busy=false}
    };
  }
}
