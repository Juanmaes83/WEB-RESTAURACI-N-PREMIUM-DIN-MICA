/* CLASS 42 — DEL OBRADOR A LA CAJA · MODELO PURO

   Una pizza contada en cuatro etapas sobre la MISMA tabla (masa → ingredientes → horno →
   corte) y una quinta escena: la pizza entra en su caja y pasa al pedido.

   REGISTRO (el mismo contrato que el Relato de proceso, Class 30): cada foto declara dónde
   está la pizza (centro x, y y diámetro `size`, en fracciones de la imagen). El motor coloca
   cada foto para que ese círculo caiga en el mismo sitio y con el mismo tamaño en pantalla:
   la pizza no se mueve aunque cambie la foto entera, y la caja se coloca igual, de modo que
   la pizza cortada «cae» dentro.

   ID COMPARTIDO: cada pizza lleva `dishId`, el id del plato en la carta (`dishes`). Ese id
   es el que entra en el Pedido (Class 32) y el que se busca en el Half Orbit (Class 24);
   `orbitIds` admite además los ids de `pizzaSliceOrbit` (diavola, margarita…).

   Datos: Project State `modules.ovenToBox`. Este archivo no toca el DOM ni la red. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantOvenToBoxModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const STAGES=['masa','ingredientes','horno','corte'];
  const MAX_PIZZAS=12;
  const str=(v,d='')=>typeof v==='string'&&v.trim()?v.trim():d;
  const num=(v,d)=>{const n=typeof v==='string'&&v.trim()!==''?Number(v.replace(',','.')):v;return typeof n==='number'&&Number.isFinite(n)?n:d};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const slug=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }
  const anchor=(a,d)=>({x:clamp(num(a?.x,d.x),0,1),y:clamp(num(a?.y,d.y),0,1),size:clamp(num(a?.size,d.size),.05,1.5)});
  const list=v=>(Array.isArray(v)?v:typeof v==='string'?v.split(/[,·\n]+/):[]).map(x=>String(x).trim()).filter(Boolean);

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Del obrador a la caja',
    title:'Tu pizza, de la masa a la caja',
    lead:'Elige una pizza y mira cómo se hace: amasado, ingredientes, horno y corte. Después entra en su caja y en tu pedido.',
    labels:{
      choose:'Elige tu pizza',stage:'Etapa',next:'Siguiente etapa',prev:'Etapa anterior',
      toBox:'Llevar a la caja',back:'Volver a la tabla',again:'Ver otra vez',
      add:'Añadir al pedido',added:'Añadida al pedido',openOrder:'Ver el pedido',qty:'Cantidad',
      noOrder:'El pedido en línea no está activo en esta web.',noPrice:'Sin precio en la carta: pregunta en el local.',
      noDish:'Esta pizza no está en la carta.',demo:'Imágenes de demostración',hint:'Toca la tabla o usa las flechas para avanzar.',
      all:'Todas las etapas',box:'En la caja'
    },
    board:{anchor:{x:.5,y:.5,size:.66}},
    box:{anchor:{x:.5,y:.56,size:.56},empty:null},
    fill:.8,
    stages:[
      {id:'masa',kicker:'1 · Masa',title:'La masa',text:'Masa estirada a mano sobre la tabla enharinada.'},
      {id:'ingredientes',kicker:'2 · Ingredientes',title:'Los ingredientes',text:'{ingredientes}.'},
      {id:'horno',kicker:'3 · Horno',title:'El horno',text:'Unos minutos en el horno: el borde se infla y se tuesta.'},
      {id:'corte',kicker:'4 · Corte',title:'El corte',text:'Ocho porciones iguales, listas para la caja.'}
    ],
    shared:{masa:null},
    pizzas:[],
    start:'',
    syncHalfOrbit:true,
    demoMedia:false
  });

  function pizzaOf(p,i,s){
    const id=slug(str(p?.id))||`pizza-${i+1}`;
    const M=p?.media||{};
    const anchors=p?.anchors||{};
    return {
      id,dishId:str(p?.dishId),orbitIds:list(p?.orbitIds).map(slug).filter(Boolean),
      name:str(p?.name)||`Pizza ${i+1}`,ingredients:list(p?.ingredients),
      accent:hex(p?.accent,'#d8a24a'),bg:hex(p?.bg,'#16110c'),
      media:Object.fromEntries([...STAGES,'caja'].map(k=>[k,media(M[k])||(k==='masa'?s.shared.masa:null)])),
      anchors:Object.fromEntries([...STAGES,'caja'].map(k=>[k,anchors[k]?anchor(anchors[k],k==='caja'?s.box.anchor:s.board.anchor):null]))
    };
  }

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{},D=DEFAULTS,LB=r.labels||{};
    const board={anchor:anchor(r.board?.anchor,D.board.anchor)};
    const box={anchor:anchor(r.box?.anchor,D.box.anchor),empty:media(r.box?.empty)};
    const byId=new Map((Array.isArray(r.stages)?r.stages:[]).map(x=>[slug(x?.id),x]));
    const stages=D.stages.map(d=>{const x=byId.get(d.id)||{};return {id:d.id,kicker:str(x.kicker,d.kicker),title:str(x.title,d.title),text:str(x.text,d.text)}});
    const shared={masa:media(r.shared?.masa)};
    const base={board,box,shared};
    const pizzas=[];
    (Array.isArray(r.pizzas)?r.pizzas:[]).slice(0,MAX_PIZZAS).forEach((p,i)=>{
      const n=pizzaOf(p,i,base);let id=n.id,k=2;while(pizzas.some(x=>x.id===id))id=`${n.id}-${k++}`;pizzas.push({...n,id});
    });
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:typeof r.lead==='string'?r.lead.trim():D.lead,
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,str(LB[k])||D.labels[k]])),
      board,box,fill:clamp(num(r.fill,D.fill),.3,1),stages,shared,pizzas,
      start:pizzas.some(p=>p.id===slug(r.start))?slug(r.start):(pizzas[0]?.id||''),
      syncHalfOrbit:r.syncHalfOrbit!==false,demoMedia:r.demoMedia===true
    };
  }
  /* una pizza se puede contar si tiene la foto de las cuatro etapas */
  const complete=p=>!!p&&STAGES.every(k=>p.media[k]);
  const usable=s=>s?s.pizzas.filter(complete):[];
  const ready=s=>!!(s&&s.enabled&&usable(s).length);

  /* la pizza que corresponde a un id de la carta, del Half Orbit o de pizzaSliceOrbit */
  function match(s,id){
    const k=slug(id);if(!k||!s)return null;
    return usable(s).find(p=>p.id===k||slug(p.dishId)===k||p.orbitIds.includes(k))||null;
  }

  /* posición de una foto registrada en un marco cuadrado, en % del marco: el círculo
     declarado (anchor) queda centrado y con diámetro `fill` del marco */
  function place(a,fill=DEFAULTS.fill){
    const scale=fill/a.size;
    const r=v=>+v.toFixed(3);
    return {width:r(scale*100),left:r((.5-a.x*scale)*100),top:r((.5-a.y*scale)*100),scale:r(scale)};
  }
  /* el círculo de la pizza dentro de su propia foto, para recortarla (clip-path) */
  function circle(a,grow=1.02){
    const r=+(a.size/2*grow*100).toFixed(3);
    return `circle(${r}% at ${+(a.x*100).toFixed(3)}% ${+(a.y*100).toFixed(3)}%)`;
  }
  const anchorFor=(s,p,stage)=>p?.anchors?.[stage]||(stage==='caja'?s.box.anchor:s.board.anchor);

  /* texto de etapa con la pizza dentro: {pizza}, {ingredientes} */
  function text(t,p){
    const ing=p?.ingredients?.length?p.ingredients.join(', '):'';
    const cap=ing?ing[0].toUpperCase()+ing.slice(1):'';
    return String(t||'').replace(/\{pizza\}/g,p?.name||'').replace(/\{ingredientes\}/g,cap).replace(/\s+\./g,'.').replace(/^\.$/,'').trim();
  }
  const stageIndex=id=>STAGES.indexOf(id);
  /* 0..3 etapas; 4 = la caja */
  const step=(i,d)=>clamp(i+d,0,STAGES.length);

  /* lo que se puede hacer con el pedido para esta pizza (catálogo de Class 32 o null) */
  function orderInfo(p,catalog,enabled){
    if(!enabled)return {ok:false,reason:'noOrder',price:null};
    const d=p?.dishId&&catalog?catalog.get(p.dishId):null;
    if(!d)return {ok:false,reason:'noDish',price:null};
    if(!d.orderable)return {ok:false,reason:'noPrice',price:d.price??null};
    return {ok:true,reason:'',price:d.price};
  }

  return Object.freeze({DEFAULTS,STAGES,MAX_PIZZAS,clamp,slug,media,list,normalize,complete,usable,ready,match,place,circle,anchorFor,text,stageIndex,step,orderInfo});
});
