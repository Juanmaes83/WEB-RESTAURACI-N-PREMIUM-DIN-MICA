/* CLASS 48 — DESTAPAR · MODELO PURO

   Un plato llega TAPADO (campana, cocotte, tapa de cerámica, caja de vapor, caja lacada…).
   Al pulsar (o al llegar con el scroll) la tapa se levanta con vapor y deja ver el plato;
   después el visitante coge una PIEZA (su ficha y, si la hay, la foto de dentro) y lo
   añade al Pedido (Class 32) con el id del plato de la carta.

   ESCENA: tres fotos con la MISMA cámara.
     · `closed`: el recipiente tapado;
     · `open`: el mismo recipiente destapado;
     · `lid`: la tapa recortada (con transparencia), que se coloca en la caja `lid`
       {x, y, w, h} (fracciones de la escena) y es la que se levanta.
   No hace falta que las dos fotos encajen al píxel: al destapar, la tapa recortada tapa
   el cambio de foto y el vapor hace el resto.

   PIEZAS: puntos sobre la foto destapada {x, y} (fracciones), con nombre, texto y una foto
   opcional del interior (`inside`). Sin `inside`, la lupa amplía la propia foto.

   IDIOMA: los textos del módulo están en español; `i18n.en` y `en` en cada plato o pieza
   ponen la versión inglesa. El nombre del plato sale de la carta (y de su i18n).

   Datos: Project State `modules.uncover`. Este archivo no toca el DOM ni la red. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantUncoverModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const MAX_DISHES=8,MAX_PIECES=6;
  const TRIGGERS=['tap','scroll'];
  const str=(v,d='')=>typeof v==='string'&&v.trim()?v.trim():d;
  const num=(v,d)=>{const n=typeof v==='string'&&v.trim()!==''?Number(v.replace(',','.')):v;return typeof n==='number'&&Number.isFinite(n)?n:d};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const slug=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const frac=(v,d)=>clamp(num(v,d),0,1);
  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const LABELS_ES=Object.freeze({
    choose:'Elige un recipiente',uncover:'Destapar',cover:'Volver a tapar',fresh:'Recién destapado · {t}',
    pieces:'Coge una pieza',inside:'Por dentro',close:'Cerrar',add:'Añadir al pedido',added:'Añadido al pedido',
    openOrder:'Ver el pedido',noOrder:'El pedido en línea no está activo en esta web.',
    noPrice:'Sin precio en la carta: pregunta en el local.',noDish:'Este plato no está en la carta.',
    demo:'Imágenes de demostración',hint:'Toca la tapa para destapar.',scene:'Escena',covered:'Tapado',uncovered:'Destapado'
  });
  const LABELS_EN=Object.freeze({
    choose:'Choose a vessel',uncover:'Lift the lid',cover:'Cover it again',fresh:'Just uncovered · {t}',
    pieces:'Pick a piece',inside:'Inside',close:'Close',add:'Add to order',added:'Added to your order',
    openOrder:'View order',noOrder:'Online ordering is not active on this site.',
    noPrice:'No price on the menu: ask at the restaurant.',noDish:'This dish is not on the menu.',
    demo:'Demo images',hint:'Tap the lid to lift it.',scene:'Scene',covered:'Covered',uncovered:'Uncovered'
  });

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Destapar',
    title:'Llega tapado. Se descubre en la mesa.',
    lead:'Elige un recipiente y levanta la tapa: el vapor, el plato y, pieza a pieza, lo que lleva dentro.',
    trigger:'tap',
    steam:{on:true,color:'#f4efe6',amount:1},
    fresh:true,
    ratio:1200/896,
    utensil:null,
    labels:LABELS_ES,
    i18n:{en:{eyebrow:'Uncover',title:'It arrives covered. It is revealed at the table.',lead:'Choose a vessel and lift the lid: the steam, the dish and, piece by piece, what is inside.',labels:LABELS_EN}},
    dishes:[],
    start:'',
    demoMedia:false
  });

  function utensilOf(u){
    if(!u||typeof u!=='object')return null;
    const m=media(u.media);if(!m)return null;
    return {media:m,tip:{x:frac(u.tip?.x,0),y:frac(u.tip?.y,1)},width:clamp(num(u.width,.34),.08,.9),angle:clamp(num(u.angle,0),-90,90)};
  }
  function box(b,d){return {x:frac(b?.x,d.x),y:frac(b?.y,d.y),w:clamp(num(b?.w,d.w),.02,1),h:clamp(num(b?.h,d.h),.02,1)}}
  function pieceOf(p,i){
    const name=str(p?.name)||`Pieza ${i+1}`;
    return {
      id:slug(str(p?.id))||slug(name)||`pieza-${i+1}`,name,text:str(p?.text),
      x:frac(p?.x,.5),y:frac(p?.y,.6),inside:media(p?.inside),
      en:{name:str(p?.en?.name),text:str(p?.en?.text)}
    };
  }
  function dishOf(d,i){
    const id=slug(str(d?.id))||`plato-${i+1}`;
    const M=d?.media||{};
    const pieces=[];
    (Array.isArray(d?.pieces)?d.pieces:[]).slice(0,MAX_PIECES).forEach((p,k)=>{
      const n=pieceOf(p,k);let pid=n.id,c=2;while(pieces.some(x=>x.id===pid))pid=`${n.id}-${c++}`;pieces.push({...n,id:pid});
    });
    return {
      id,dishId:str(d?.dishId),name:str(d?.name),vessel:str(d?.vessel),story:str(d?.story),
      en:{name:str(d?.en?.name),vessel:str(d?.en?.vessel),story:str(d?.en?.story)},
      accent:hex(d?.accent,'#d8a24a'),
      media:{closed:media(M.closed),open:media(M.open),lid:media(M.lid)},
      lid:box(d?.lid,{x:.25,y:.2,w:.5,h:.55}),
      steam:{x:frac(d?.steam?.x,.5),y:frac(d?.steam?.y,.6),w:clamp(num(d?.steam?.w,.4),.05,1)},
      utensil:utensilOf(d?.utensil),
      pieces
    };
  }

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{},D=DEFAULTS,LB=r.labels||{};
    const en=r.i18n?.en||{},LBen=en.labels||{};
    const dishes=[];
    (Array.isArray(r.dishes)?r.dishes:[]).slice(0,MAX_DISHES).forEach((d,i)=>{
      const n=dishOf(d,i);let id=n.id,k=2;while(dishes.some(x=>x.id===id))id=`${n.id}-${k++}`;dishes.push({...n,id});
    });
    const st=r.steam&&typeof r.steam==='object'?r.steam:{};
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:typeof r.lead==='string'?r.lead.trim():D.lead,
      trigger:TRIGGERS.includes(r.trigger)?r.trigger:'tap',
      steam:{on:st.on!==false&&r.steam!==false,color:hex(st.color,D.steam.color),amount:clamp(num(st.amount,1),0,2)},
      fresh:r.fresh!==false,
      ratio:clamp(num(r.ratio,D.ratio),.5,2.5),
      utensil:utensilOf(r.utensil),
      labels:Object.fromEntries(Object.keys(LABELS_ES).map(k=>[k,str(LB[k])||LABELS_ES[k]])),
      i18n:{en:{
        eyebrow:str(en.eyebrow,D.i18n.en.eyebrow),title:str(en.title,D.i18n.en.title),
        lead:typeof en.lead==='string'?en.lead.trim():D.i18n.en.lead,
        labels:Object.fromEntries(Object.keys(LABELS_EN).map(k=>[k,str(LBen[k])||LABELS_EN[k]]))
      }},
      dishes,
      start:dishes.some(d=>d.id===slug(r.start))?slug(r.start):(dishes[0]?.id||''),
      demoMedia:r.demoMedia===true
    };
  }
  /* un plato se puede destapar si tiene las tres fotos */
  const complete=d=>!!d&&!!(d.media.closed&&d.media.open&&d.media.lid);
  const usable=s=>s?s.dishes.filter(complete):[];
  const ready=s=>!!(s&&s.enabled&&usable(s).length);
  function match(s,id){
    const k=slug(id);if(!k||!s)return null;
    return usable(s).find(d=>d.id===k||slug(d.dishId)===k)||null;
  }

  /* textos en el idioma de la página: 'en' usa i18n.en y los `en` de plato y pieza */
  const isEn=lang=>String(lang||'').slice(0,2)==='en';
  function texts(s,lang){
    if(!isEn(lang))return {eyebrow:s.eyebrow,title:s.title,lead:s.lead,labels:s.labels};
    return {...s.i18n.en};
  }
  /* nombre del plato: el de la carta traducido a ese idioma (su i18n); si la carta no lo
     traduce, el del módulo (`name` en español, `en.name` en inglés); y si tampoco, el de la carta */
  function dishName(d,lang,carta){
    const c=carta&&d.dishId?carta.get(d.dishId):null;
    if(c?.i18nName)return c.i18nName;
    return (isEn(lang)?d.en.name:d.name)||c?.name||d.name||d.id;
  }
  const dishText=(d,lang)=>isEn(lang)?{vessel:d.en.vessel||d.vessel,story:d.en.story||d.story}:{vessel:d.vessel,story:d.story};
  const pieceText=(p,lang)=>isEn(lang)?{name:p.en.name||p.name,text:p.en.text||p.text}:{name:p.name,text:p.text};

  /* contador «recién destapado»: segundos → mm:ss (tope 99:59) */
  function clock(sec){
    const s=Math.max(0,Math.min(5999,Math.floor(num(sec,0))));
    return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  }
  const freshText=(label,sec)=>String(label||'').replace(/\{t\}/g,clock(sec));

  /* caja de la tapa en % de la escena (para colocar la capa) */
  const lidStyle=d=>({left:+(d.lid.x*100).toFixed(3),top:+(d.lid.y*100).toFixed(3),width:+(d.lid.w*100).toFixed(3),height:+(d.lid.h*100).toFixed(3)});
  /* recorrido de la tapa al levantarse: sube hasta salir por arriba de su caja con margen */
  const liftDistance=d=>+Math.max(.18,Math.min(.6,d.lid.y+d.lid.h*.35)).toFixed(3);
  /* utensilio: posición (en px) de su esquina para que la punta caiga en (px, py) */
  function utensilAt(u,px,py,sceneW,imgRatio=1){
    const w=u.width*sceneW,h=w/imgRatio;
    return {left:+(px-u.tip.x*w).toFixed(2),top:+(py-u.tip.y*h).toFixed(2),width:+w.toFixed(2),height:+h.toFixed(2)};
  }
  /* lupa sin foto de dentro: background-position que centra el punto (x, y) con zoom z */
  function lens(p,z=2.6){
    return {size:`${(z*100).toFixed(1)}% auto`,pos:`${(p.x*100).toFixed(2)}% ${(p.y*100).toFixed(2)}%`};
  }

  /* lo que se puede hacer con el pedido para este plato (catálogo de Class 32 o null) */
  function orderInfo(d,catalog,enabled){
    if(!enabled)return {ok:false,reason:'noOrder',price:null};
    const c=d?.dishId&&catalog?catalog.get(d.dishId):null;
    if(!c)return {ok:false,reason:'noDish',price:null};
    if(!c.orderable)return {ok:false,reason:'noPrice',price:c.price??null};
    return {ok:true,reason:'',price:c.price};
  }

  return Object.freeze({DEFAULTS,LABELS_ES,LABELS_EN,TRIGGERS,MAX_DISHES,MAX_PIECES,clamp,slug,media,normalize,complete,usable,ready,match,
    isEn,texts,dishName,dishText,pieceText,clock,freshText,lidStyle,liftDistance,utensilAt,lens,orderInfo});
});
