/* CLASS 52 — DEL OBRADOR AL HORNO · MODELO PURO

   Un producto horneado contado con el scroll en cinco etapas: ingredientes → preparación →
   entrada al horno → horneado → salida humeante (y su «Añadir al pedido»).

   PLANOS (skill `nano-banana-parallax`, demolab): cada escena se compone de planos que se mueven
   a distinta velocidad con el scroll:
     · fondo opaco por etapa (`scenes`: mesa, boca del horno, interior del horno) o la foto de
       ingredientes del producto (opaca, propia de cada producto);
     · el PRODUCTO como recorte RGBA en dos estados REGISTRADOS entre sí (`crudo` y `horneado`,
       generado el segundo con el primero como referencia: mismo encuadre, IoU ≥ 0,99). El motor
       funde uno en otro con el scroll: el dorado avanza al ritmo de la mano;
     · luz, calor y vapor, pintados en código (sin vídeo ni imágenes extra).

   COLOCACIÓN: el recorte se coloca por su `anchor` (centro x, y y anchura `size` del producto en
   fracciones de su imagen) en el punto de cada etapa (`place`: x, y en fracciones del escenario
   y escala). Así el producto no salta aunque cambie el fondo.

   ID COMPARTIDO: `dishId` es el id del plato en la carta (o de una pizza de Pizza Slice Orbit):
   es el que entra en el Pedido (Class 32).

   Datos: Project State `modules.ovenJourney`. Este archivo no toca el DOM ni la red. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantOvenJourneyModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const STAGES=['ingredientes','preparacion','entrada','horneado','salida'];
  const SCENES=['mesa','boca','interior'];
  const FAMILIES=['pizza','pan','reposteria','plato','asado'];
  const MAX_PRODUCTS=8;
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
  const anchor=(a,d={x:.5,y:.5,size:.8})=>({x:clamp(num(a?.x,d.x),0,1),y:clamp(num(a?.y,d.y),0,1),size:clamp(num(a?.size,d.size),.05,1)});

  /* dónde está el producto en cada etapa: centro (fracción del escenario) y escala relativa */
  const PLACE=Object.freeze({
    preparacion:{x:.5,y:.6,scale:1},
    boca:{x:.5,y:.6,scale:.42},       // a la altura de la boca del horno (al final de «entrada»)
    horneado:{x:.5,y:.7,scale:.78},
    salida:{x:.5,y:.6,scale:1}
  });

  const DEFAULTS=Object.freeze({
    enabled:false,
    demoMedia:false,
    eyebrow:'Del obrador al horno',
    title:'Así sale del horno',
    lead:'Baja despacio: de los ingredientes a la mesa, pasando por el fuego.',
    labels:{
      choose:'Elige qué hornear',stages:'Etapas',add:'Añadir al pedido',added:'Añadido al pedido',openOrder:'Ver el pedido',
      noOrder:'El pedido en línea no está activo en esta web.',noPrice:'Sin precio en la carta: pregunta en el local.',
      noDish:'No está en la carta.',demo:'Imágenes de demostración',scroll:'Desplázate para hornear',
      temp:'Temperatura',time:'Tiempo'
    },
    stages:[
      {id:'ingredientes',kicker:'1 · Ingredientes',title:'Lo que lleva',text:'{ingredientes}.'},
      {id:'preparacion',kicker:'2 · Preparación',title:'A mano, en la mesa',text:'Se prepara a mano, sobre la madera enharinada, justo antes de hornear.'},
      {id:'entrada',kicker:'3 · Al horno',title:'Entra en el horno',text:'La pala lo deja sobre la piedra caliente.'},
      {id:'horneado',kicker:'4 · Horneado',title:'{temp} · {tiempo}',text:'El calor lo dora poco a poco: cuanto más bajas, más hecho.'},
      {id:'salida',kicker:'5 · Sale humeante',title:'{nombre}',text:'Recién salido del horno, directo a tu mesa.'}
    ],
    scenes:{mesa:null,boca:null,interior:null},
    products:[],
    start:'',
    /* largo del recorrido: pantallas de scroll por etapa */
    pace:1,
    /* intensidad del paralaje (0 = planos quietos) */
    depth:.6,
    steam:true
  });

  function productOf(p,i){
    const id=slug(str(p?.id))||`producto-${i+1}`;
    const M=p?.media||{};
    return {
      id,dishId:str(p?.dishId),name:str(p?.name)||`Producto ${i+1}`,
      family:FAMILIES.includes(p?.family)?p.family:'plato',
      ingredients:(Array.isArray(p?.ingredients)?p.ingredients:typeof p?.ingredients==='string'?p.ingredients.split(/[,·\n]+/):[]).map(x=>String(x).trim()).filter(Boolean),
      temp:str(p?.temp),time:str(p?.time),
      accent:hex(p?.accent,'#e0893a'),
      enabled:p?.enabled!==false,
      media:{ingredientes:media(M.ingredientes),crudo:media(M.crudo),horneado:media(M.horneado)},
      anchor:anchor(p?.anchor)
    };
  }

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const L={...DEFAULTS.labels};
    Object.keys(L).forEach(k=>{L[k]=str(r.labels?.[k],L[k])});
    const stages=STAGES.map((id,i)=>{
      const d=DEFAULTS.stages[i],x=(Array.isArray(r.stages)?r.stages:[]).find(s=>s&&s.id===id)||{};
      return {id,kicker:str(x.kicker,d.kicker),title:str(x.title,d.title),text:str(x.text,d.text)};
    });
    const scenes=Object.fromEntries(SCENES.map(k=>[k,media(r.scenes?.[k])]));
    const seen=new Set();
    const products=(Array.isArray(r.products)?r.products:[]).slice(0,MAX_PRODUCTS).map(productOf)
      .filter(p=>!seen.has(p.id)&&seen.add(p.id));
    return {
      enabled:r.enabled===true,demoMedia:r.demoMedia===true,
      eyebrow:str(r.eyebrow,DEFAULTS.eyebrow),title:str(r.title,DEFAULTS.title),lead:typeof r.lead==='string'?r.lead.trim():DEFAULTS.lead,
      labels:L,stages,scenes,products,start:slug(str(r.start)),
      pace:clamp(num(r.pace,DEFAULTS.pace),.5,2),depth:clamp(num(r.depth,DEFAULTS.depth),0,1),
      steam:r.steam!==false
    };
  }
  /* un producto se puede contar si tiene los dos estados del recorte */
  const usable=s=>(s?.products||[]).filter(p=>p.enabled&&p.media.crudo&&p.media.horneado);
  const ready=s=>!!s&&s.enabled&&usable(s).length>0;
  const match=(s,id)=>usable(s).find(p=>p.id===id||p.dishId&&p.dishId===id)||null;

  /* {nombre} {ingredientes} {temp} {tiempo}: lo que falte se borra limpiamente */
  function fill(text,p){
    const map={nombre:p?.name||'',ingredientes:(p?.ingredients||[]).join(', '),temp:p?.temp||'',tiempo:p?.time||''};
    return String(text||'').replace(/\{(nombre|ingredientes|temp|tiempo)\}/g,(_,k)=>map[k])
      .replace(/\s*·\s*(?=·|$)/g,'').replace(/^\s*·\s*/,'').replace(/\s{2,}/g,' ').replace(/^[\s.,]+$/,'').trim();
  }

  /* ---------------- la línea de tiempo: todo sale de un único progreso p ∈ [0, 5] ---------------- */
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  /* etapa visible (la que manda en el texto) */
  const stageAt=p=>clamp(Math.floor(clamp(p,0,STAGES.length-1e-6)),0,STAGES.length-1);
  /* cada plano de fondo con su opacidad; se funden en el último cuarto de su etapa */
  function layers(p){
    const fade=(i)=>i===0?1-smooth(.72,1,p):smooth(i-.28,i,p)*(1-smooth(i+.72,i+1,p));
    const ing=fade(0),mesa1=fade(1),boca=fade(2),interior=fade(3),mesa2=p>=3.72?smooth(3.72,4,p):0;
    return {ingredientes:ing,mesa:Math.max(mesa1,mesa2),boca,interior};
  }
  /* el producto: posición, escala, opacidad, horneado (0 crudo → 1 hecho) */
  function product(p){
    const P=PLACE;
    let x=P.preparacion.x,y=P.preparacion.y,scale=P.preparacion.scale,opacity=smooth(.72,1,p);
    if(p>=2&&p<3){                       // entra en el horno: hacia la boca y más pequeño
      const t=smooth(2.05,2.8,p);
      x=mix(P.preparacion.x,P.boca.x,t);y=mix(P.preparacion.y,P.boca.y,t);scale=mix(1,P.boca.scale,t);
      opacity=1;                         // sigue visible: el cambio de escena lo hace el fondo
    }
    if(p>=2.72&&p<3.72){                 // dentro: sobre la piedra
      const t=smooth(2.72,3.02,p);
      x=mix(P.boca.x,P.horneado.x,t);y=mix(P.boca.y,P.horneado.y,t);scale=mix(P.boca.scale,P.horneado.scale,t);
    }
    if(p>=3.72){                         // sale: vuelve a la mesa
      const t=smooth(3.72,4.1,p);
      x=mix(P.horneado.x,P.salida.x,t);y=mix(P.horneado.y,P.salida.y,t);scale=mix(P.horneado.scale,P.salida.scale,t);
    }
    const bake=smooth(3.08,3.88,p);
    return {x,y,scale,opacity:clamp(opacity,0,1),bake};
  }
  /* luz del fuego, calor (ondulación) y vapor */
  function fx(p){
    const glow=Math.max(smooth(2.2,2.9,p)*(1-smooth(3.7,4,p)),0);
    const heat=smooth(2.9,3.2,p)*(1-smooth(3.68,3.85,p));
    const steam=smooth(3.9,4.2,p)*(1-smooth(4.75,5,p)*.35);
    const order=smooth(4.25,4.5,p);
    return {glow,heat,steam,order};
  }
  /* paralaje: el fondo se mueve menos que el producto (planos a distinta profundidad) */
  function parallax(p,depth){
    const local=p-stageAt(p)-.5;         // −0,5 … 0,5 dentro de cada etapa
    return {bg:local*-24*depth,product:local*-46*depth,bgScale:1.06+.04*depth*Math.abs(local)};
  }

  /* lo que dice el Pedido de este producto */
  function orderInfo(p,catalog,enabled){
    if(!enabled)return {ok:false,reason:'noOrder',price:null};
    if(!p?.dishId||!catalog?.get?.(p.dishId))return {ok:false,reason:'noDish',price:null};
    const it=catalog.get(p.dishId);
    if(it.price===null||it.price===undefined||it.orderable===false)return {ok:false,reason:'noPrice',price:null};
    return {ok:true,reason:'',price:it.price};
  }

  return Object.freeze({STAGES,SCENES,FAMILIES,PLACE,DEFAULTS,normalize,usable,ready,match,fill,stageAt,layers,product,fx,parallax,orderInfo,slug,smooth});
});
