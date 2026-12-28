/* Personaliza tu portada (28/12/2026) · lo que el dueño cambia en su hero. Puro: sin DOM y sin red.
   Se guarda en `modules.heroPortada.custom.<hero>` (aditivo). Reglas:
   · Un texto sin tocar es el de la escena, en su versión neutra: nada que afirme algo que el local no ha dicho
     (lonja de hoy, huerta propia, obrador, terraza, reparto).
   · El origen, el productor o el secreto solo salen si el dueño los escribe. Nadie los comprueba: se le dice.
   · Los platos son los de su carta con foto recortada de la biblioteca; las fotos propias van donde la escena lleva una sala.
   Ver docs/HERO-EN-STUDIO.md */
(function(root,factory){
  const node=typeof module==='object'&&module.exports,api=factory();
  if(node)module.exports=api;else root.HeroPersonaliza=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},line=(v,n)=>String(typeof v==='string'||typeof v==='number'?v:'').replace(/\s+/g,' ').trim().slice(0,n);
  const MAX={kicker:32,title:48,text:110,label:24,origin:40,word:8,recipe:120};
  /* textos neutros: [pantalla]: {kicker,title,text}. {local} es el nombre del restaurante */
  const N={
    portal:{0:{kicker:'{local}'}},
    banquete:{0:{kicker:'{local}'}},
    ciclon:{0:{kicker:'{local}'}},
    catedral:{0:{kicker:'{local}',text:'Aquí se cocina con fuego.'},1:{text:'Llama, brasa y paciencia.'},2:{text:'Reserva y ven a probarlo.'}},
    oceano:{0:{kicker:'{local}',text:'Cocina que sabe a mar.'},1:{title:'Bajo la superficie.',text:'Sal, brasa y poco más.'},2:{text:'Reserva y ven a probarlo.'}},
    bigbang:{0:{kicker:'{local}',text:'Brasa, pan y ganas.'}},
    eclipse:{0:{kicker:'{local}',text:'Espresso y leche al punto.'},2:{text:'Te esperamos.'}},
    vermut:{0:{kicker:'{local}'},1:{text:'Algo de picar y alguien con quien compartirlo.'},2:{text:'Reserva para el aperitivo.'}},
    supernova:{0:{kicker:'{local}'},2:{text:'Reserva y celébralo con nosotros.'}},
    caleidoscopio:{0:{kicker:'{local}',text:'Guarda sitio para el final.'},2:{text:'Pregunta por los postres de hoy.'}},
    mercado:{0:{kicker:'{local}',text:'Vapor, neón y lluvia.'},1:{text:'Cocina de calle, plato a plato.'},2:{text:'Mira la carta y elige.'}},
    estaciones:{0:{kicker:'{local}',text:'Un cóctel para cada momento.'},1:{text:'Cuatro copas, cuatro maneras de brindar.'},2:{title:'Elige la tuya.',text:'Reserva y brindamos.'}},
    amanecer:{0:{kicker:'{local}',text:'Harina, agua y paciencia.'},1:{text:'Dorado por fuera, tierno por dentro.'},2:{text:'Ven a por el tuyo.'}},
    avalancha:{0:{kicker:'{local}',text:'Hojas, color y crujiente.'},2:{text:'Elige la tuya en la carta.'}},
    chef:{0:{kicker:'{local}'},1:{text:'Cada cosa en su sitio, justo antes de salir.'}},
    liquido:{0:{kicker:'{local}'},2:{text:'Reserva mesa y brindamos.'}},
    acuario:{0:{kicker:'{local}',title:'Todo empieza en el mar.',text:'Mira bien: ahí abajo está la cena.'},1:{text:'El que acaba en la brasa.'},3:{text:'Reserva y ven a probarlo.'}},
    huerta:{0:{kicker:'{local}',text:'Y acaba en tu plato.'},1:{text:'Lo que crece despacio sabe mejor.'},3:{text:'Reserva y ven a probarlo.'}},
    libro:{0:{kicker:'{local}'},3:{text:'Te espera en la carta de la casa.'}}
  };
  /* datos propios de cada escena, y huecos para una foto del local */
  const DATA={
    acuario:{origin:['Qué pescado es','Cuándo se pescó','De dónde viene','Otro dato']},
    huerta:{origin:['Qué se ha cosechado','Cuándo','De dónde viene','Quién lo cultiva'],producer:'Cartel de la huerta'},
    libro:{recipe:true},liquido:{word:true}
  };
  const PHOTOS={
    portal:[{id:'fachada',path:'fachada',name:'Fachada'},{id:'sala',path:'sala',name:'Sala'}],
    banquete:[{id:'sala',path:'sala',name:'Sala del fondo'}],
    oceano:[{id:'sala',path:'oceano.room',name:'Barra o sala'}]
  };
  const SOURCES={hero:'La de Media: portada',atmosphere:'La de Media: sala y ambiente',chef:'La de Media: cocina o chef',origin:'La de Media: producto y origen',espacio1:'Espacio 1 de La Cuchara',espacio2:'Espacio 2 de La Cuchara',espacio3:'Espacio 3 de La Cuchara'};
  const slotOf=id=>'portada'+id[0].toUpperCase()+id.slice(1);
  const CTA={carta:['Ver la carta','#signature'],reservar:['Reservar mesa','#visit'],pedido:['Pedir ahora','#signature'],llegar:['Cómo llegar','#visit']};
  const DEFAULT_CTA=k=>k==='libro'?['carta','reservar','llegar']:['carta','reservar'];

  /* lo guardado, saneado: lo que no se reconoce se ignora */
  function clean(key,raw){
    const r=obj(obj(raw)[key]),o={},d=DATA[key]||{};
    const texts={};for(const [i,t] of Object.entries(obj(r.texts)))if(/^[0-3]$/.test(i)){const x={};for(const f of ['kicker','title','text']){const v=line(obj(t)[f],MAX[f]);if(v)x[f]=v}if(Object.keys(x).length)texts[i]=x}
    if(Object.keys(texts).length)o.texts=texts;
    if(Array.isArray(r.cta)){const c=[...new Set(r.cta.filter(x=>Object.hasOwn(CTA,x)))].slice(0,3);if(c.length)o.cta=c}
    const labels={};for(const k of Object.keys(CTA)){const v=line(obj(r.labels)[k],MAX.label);if(v)labels[k]=v}if(Object.keys(labels).length)o.labels=labels;
    if(line(r.dish,80))o.dish=line(r.dish,80);
    if(Array.isArray(r.dishes)){const l=[...new Set(r.dishes.map(x=>line(x,80)).filter(Boolean))].slice(0,8);if(l.length)o.dishes=l}
    const photos={};for(const p of PHOTOS[key]||[]){const v=obj(r.photos)[p.id];if(v==='propia'||Object.hasOwn(SOURCES,v||''))photos[p.id]=v}if(Object.keys(photos).length)o.photos=photos;
    if(d.origin&&Array.isArray(r.origin)){const l=[0,1,2,3].map(i=>line(r.origin[i],MAX.origin));if(l.some(Boolean))o.origin=l}
    if(d.producer&&line(r.producer,24))o.producer=line(r.producer,24);
    if(d.word){const w=line(r.word,MAX.word);if(/^[\p{L}]{2,8}$/u.test(w))o.word=w.toUpperCase()}
    if(d.recipe){const q=obj(r.recipe),x={},body=(Array.isArray(q.body)?q.body:[]).map(t=>line(t,MAX.recipe)).filter(Boolean).slice(0,4);if(body.length)x.body=body;for(const f of ['kicker','note','stamp']){const v=line(q[f],f==='note'?80:40);if(v)x[f]=v}if(Object.keys(x).length)o.recipe=x}
    return o;
  }
  /* los textos de partida de una escena: los suyos con la capa neutra encima */
  function base(key,brand,original=[]){
    return original.map((b,i)=>{const n=N[key]?.[i]||{},f=k=>(n[k]??b[k]??'').replace('{local}',brand);return {kicker:f('kicker'),title:f('title'),text:f('text')}});
  }
  /* solo lo que cambia respecto a la escena, para el motor */
  function overlay(key,brand,custom){
    const out=[];for(let i=0;i<4;i++){const n=N[key]?.[i]||{},c=custom.texts?.[i]||{},x={};for(const f of ['kicker','title','text']){const v=c[f]??n[f];if(v)x[f]=v.replace('{local}',brand)}out.push(x)}
    return out;
  }
  const url=m=>m&&m.type!=='video'&&!m.local&&typeof m.url==='string'?m.url:'';
  /* fotos del proyecto que se pueden poner: [{id,name,src}]. La que no ha subido el local es de la plantilla, y se dice */
  function photosOf(project,slot){
    const M=obj(project?.media),own=url(M[slotOf(slot)]);
    return [...(own?[{id:'propia',name:'La que has subido para este sitio',src:own}]:[]),...Object.entries(SOURCES).map(([id,name])=>({id,name:M[id]?.cloudPath?name:name+' (de la plantilla)',src:url(M[id])})).filter(x=>x.src)];
  }
  return Object.freeze({MAX,NEUTRAL:N,DATA,PHOTOS,CTA,DEFAULT_CTA,clean,base,overlay,photosOf,slotOf,line});
});
