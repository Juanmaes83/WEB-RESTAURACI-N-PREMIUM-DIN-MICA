const text=v=>typeof v==='string' && v.trim().length>0;
const bilingual=v=>text(v?.es)&&text(v.en);
export function foto(image,base=globalThis.document?.baseURI){
  if(image==null||image==='')return null;
  if(!text(image))return false;
  try{
    const url=new URL(image,base);
    if(url.username||url.password||!(url.protocol==='https:'||
      (url.protocol==='http:'&&base&&url.origin===new URL(base).origin)))return false;
    return url.href;
  }catch{return false}
}

export function revisarCarta(menu,{min=1,max=Infinity,experience,base}={}){
  const valid=[],seen=new Set(),apartados=[],avisos=[];
  for(const [index,dish] of (Array.isArray(menu)?menu:[]).entries()){
    const {id,es,en,image,price,allergens}=dish??{};
    const reject=motivo=>apartados.push({index,id,motivo});
    if(dish?.available===false){reject('agotado');continue}
    if(!text(id)){reject('sin id');continue}
    if(!bilingual(dish)){reject('sin nombre');continue}
    const keys=[id,es,en].map((s,i)=>i+':'+s.trim().normalize().toLowerCase());
    if(keys.some(k=>seen.has(k))){reject('repetido');continue}
    const src=foto(image,base);
    if(src===false){reject('foto no válida');continue}
    keys.forEach(k=>seen.add(k));
    valid.push({...dish,image:src,price:text(price)?price:null,
      allergens:Array.isArray(allergens)&&allergens.every(x=>text(x)||bilingual(x))?[...allergens]:null});
  }
  if(experience==='EX05'&&valid.filter(d=>Array.isArray(d.tags)&&
    [['sweet','salty'],['hot','cold'],['light','rich']].every(pair=>pair.some(k=>d.tags.includes(k)))).length<6)
    avisos.push('Menos de seis platos etiquetados');
  return {platos:valid,apartados,avisos,puedeMontar:valid.length>=min&&valid.length<=max};
}

export function carta(menu,min=1,max=Infinity){
  const {platos,puedeMontar}=revisarCarta(menu,{min,max});
  if(!puedeMontar)throw RangeError('Platos disponibles: '+platos.length+'. Se necesitan '+min+(Number.isFinite(max)?'–'+max:' como mínimo'));
  return platos;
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
    if(withPhoto&&d.image){
      const img=create(row,'img');
      img.alt='';
      img.onerror=()=>img.remove();
      img.src=d.image;
    }
    const info=create(row,'div');
    if(d.groupLabel)create(info,'span',d.groupLabel+' · ');
    if(withPhoto)create(info,'strong',d[lang]);
    if(d.price)create(info,'div',d.price);
    create(info,'div',d.allergens===null
      ?(es?'Pregunta al equipo por los alérgenos':'Ask the team about allergens')
      :(es?'Alérgenos: ':'Allergens: ')+(d.allergens.map(a=>text(a)?a:a[lang]).join(', ')||(es?'ninguno declarado':'none declared')));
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
      try{await onAction({experience,action:a.id,ids:dishes.map(d=>d.id),...(options.ref?{ref:options.ref}:{})})}
      catch{status.textContent=es?'No se pudo completar. Vuelve a intentarlo.':'Could not complete this. Please try again.'}
      finally{busy=false}
    };
  }
}
