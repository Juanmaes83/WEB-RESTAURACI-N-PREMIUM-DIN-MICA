/* Studio móvil · reglas comunes del navegador y del servidor (27/12/2026). Puro: ni red ni página.
   Un cambio es {k, id?, v, was}: qué se toca, sobre qué, el valor nuevo y el que se tenía delante. El servidor lo aplica
   sobre el MISMO borrador que edita el ordenador. Si otra persona ha tocado otra cosa, se juntan; si ha tocado lo mismo,
   se avisa y no se pisa. Los textos se guardan también en la copia en español, que es la que enseña la web.
   Ver docs/STUDIO-MOVIL-ENTREGA.md */
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.MovilDatos=make()})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},list=v=>Array.isArray(v)?v:[],clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const stable=v=>Array.isArray(v)?'['+v.map(stable).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}':JSON.stringify(v??null);
  const same=(a,b)=>stable(a)===stable(b);
  const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,HM=/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/,DAY=/^\d{4}-\d\d-\d\d$/,DISH=/^[A-Za-z0-9_-]{1,64}$/;
  const RECENT=10*60,SESSION=12*3600,MIN_DISHES=3,MAX_CHANGES=60;

  /* ── quién puede qué. El servidor lo comprueba en cada petición; ocultar un botón no es seguridad ── */
  const ORDER=['owner','manager','editor','kitchen','attention'];
  const ROLE={owner:'Dueño',manager:'Encargado',editor:'Editor',kitchen:'Cocina',attention:'Atención al cliente'};
  const PERMS={owner:['draft','settings','delete','publish','team','orders','inbox','customers','own'],manager:['draft','settings','delete','orders','inbox','customers'],
    editor:['draft'],kitchen:['orders'],attention:['orders','inbox','customers']};
  const roleOf=roles=>ORDER.find(r=>Object.values(obj(roles)).includes(r))||'';
  const can=(role,perm)=>(PERMS[role]||[]).includes(perm);

  /* ── textos de la web ── [sección, clave, rótulo, largo, permiso, ¿tiene copia en español?] */
  const TEXTS={
    'brand.name':['Nombre del local',60,'settings'],
    'hero.kicker':['Línea pequeña de arriba',80,'draft',1],'hero.line1':['Título, primera línea',40,'draft',1],'hero.line2':['Título, segunda línea',40,'draft',1],
    'hero.body':['Texto de la portada',280,'draft',1],'hero.cta':['Botón de la portada',40,'draft',1],
    'visit.title':['Título de la visita',80,'draft',1],'visit.service':['Horario que se lee en tu web',160,'draft'],
    'visit.address':['Dirección',160,'draft'],'visit.contact':['Contacto',120,'draft']};
  const DISH_TEXT={name:['Nombre',80],price:['Precio',24],short:['Descripción',240],ingredients:['Ingredientes',300],allergens:['Alérgenos',200]};
  const SLOTS={hero:'Portada',origin:'Producto y origen',atmosphere:'Sala y ambiente',chef:'Cocina o chef',logo:'Logotipo'};
  const PIECES={persiana:'La Persiana',vaho:'Vaho',pizarra:'Pizarra Viva',cuenta:'La Cuenta al Revés',sobremesa:'La Sobremesa al Revés',vela:'La Vela de tu Reserva',invito:'Te Invito',
    croqueta:'La Última Croqueta',mordisco:'Mordisco',antojo:'Antojo',oye:'Se Oye Rico',horas:'Las Horas de la Casa',mantel:'Tirón de Mantel',cuantos:'¿Cuántos Sois?',conserva:'La Conserva',retorno:'El Retorno',cuchara:'La Cuchara',mundo:'Mundo en Miniatura',barra:'Una Barra, Cien Años'};
  const SKINS={clasico:'Pop Clásico',editorial:'Pop Editorial Premium',gourmet:'Editorial Gourmet',noir:'Cine Noir',atelier:'Atelier'};

  /* la bodega (Tu bodega desde el móvil): vino, añada, formato y código van por separado; el mismo código puede estar en varias añadas */
  const WINE={name:['Vino',80],winery:['Bodega',60],do:['Denominación',60],grape:['Uva',80],vintage:['Añada',24],bottle:['Precio por botella',24],glass:['Precio por copa',24],notes:['Notas para la sala',240]};
  const WINE_TYPES={tinto:'Tinto',blanco:'Blanco',rosado:'Rosado',espumoso:'Espumoso',generoso:'Generoso',dulce:'Dulce',cerveza:'Cerveza'},MAX_WINES=300;
  /* existencias y lotes: datos de la casa. No salen a la web publicada (server/site.mjs los quita con `sinInternos`) */
  const COUNT={stock:['Existencias',99999],low:['Avisar cuando queden',9999]},MAX_LOTS=12,INTERNAL=['stock','low','lots'];

  /* C44 · el inglés de un texto y la marca. Las rutas son las de studio-traducciones.js, que decide qué está pendiente */
  const EN_TEXT=/^(?:(?:hero|philosophy|origin|atmosphere|chef|visit)\.(?:kicker|line1|line2|body|body1|body2|cta|title|caption|quote|service)|dishes\.[A-Za-z0-9_-]{1,64}\.(?:name|meta|short|story|elaboration|ingredients|allergens|origin|technique|pairing|note))$/,EN_MAX=1200;
  const EN_NAME={kicker:'Línea pequeña de arriba',line1:'Título, primera línea',line2:'Título, segunda línea',body:'Texto',body1:'Primer texto',body2:'Segundo texto',cta:'Botón',title:'Título',caption:'Pie de foto',quote:'Frase',service:'Horario',name:'Nombre',meta:'Procedencia',short:'Descripción',story:'Historia',elaboration:'Elaboración',ingredients:'Ingredientes',allergens:'Alérgenos',origin:'Origen',technique:'Técnica',pairing:'Maridaje',note:'Nota del chef'};
  const EN_PLACE={hero:'Portada',philosophy:'Filosofía',origin:'Origen',atmosphere:'La sala',chef:'La cocina',visit:'Visita'};
  const prose=v=>typeof v==='string'?v.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,' ').trim():null;
  const enOf=s=>obj(obj(obj(s.extensions).i18n).en),seals=s=>obj(obj(obj(s.extensions).traducciones).en);

  const line=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\s]+/g,' ').trim():null;
  const path=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
  const at=(o,...ks)=>ks.reduce((a,k)=>(a[k]=obj(a[k])),o);
  const dishes=s=>list(obj(s.menu).dishes),find=(s,id)=>dishes(s).find(d=>d?.id===id);
  const esOf=s=>obj(obj(obj(s.extensions).i18n).es);

  /* EAN-13, UPC-A (12) y EAN-8 con su dígito de control; UPC-A se guarda como EAN-13. Lo demás no es un código de producto: null */
  function gtin(raw){
    let d=String(raw??'').replace(/[\s-]/g,'');if(!/^\d+$/.test(d)||![8,12,13].includes(d.length))return null;if(d.length===12)d='0'+d;
    let s=0;for(let i=d.length-2,w=3;i>=0;i--,w=4-w)s+=+d[i]*w;return (10-s%10)%10===+d[d.length-1]?d:null;
  }
  const wines=s=>list(obj(obj(s.modules).cellar).wines),wineOf=(s,id)=>wines(s).find(w=>w?.id===id);
  const plain=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  /* la misma botella: mismo código (o mismo nombre, si falta el código), misma añada y mismo formato */
  const twin=(ws,w)=>list(ws).find(x=>x&&x.id!==w.id&&(w.gtin&&x.gtin?x.gtin===w.gtin:plain(x.name)===plain(w.name))&&plain(x.vintage)===plain(w.vintage)&&(+x.format||75)===(+w.format||75))||null;
  const known=(ws,g)=>g?list(ws).filter(w=>w&&w.gtin===g):[];
  const servings=w=>['copa','botella'].filter(k=>line(w?.[k==='copa'?'glass':'bottle']));
  const lots=raw=>{const a=Array.isArray(raw)?raw:null;if(!a||a.length>MAX_LOTS)return null;const o=[];for(const x of a){const code=line(obj(x).code??''),date=obj(x).date??'',n=obj(x).n;if(code==null||code.length>40||!(date===''||DAY.test(date))||!(n===''||n==null||Number.isInteger(n)&&n>=0&&n<=COUNT.stock[1])||!(code||date))return null;o.push({...(code?{code}:{}),...(date?{date}:{}),...(Number.isInteger(n)?{n}:{})})}return o};
  /* quedan pocas: solo si la casa ha dicho cuántas hay y a partir de cuántas avisar; a cero avisa siempre */
  const count=v=>v===''||v==null||!Number.isInteger(+v)?null:+v,short=w=>{const n=count(w?.stock),l=count(w?.low);return n===0||(n!=null&&l!=null&&n<=l)};
  const sinInternos=s=>{const c=obj(obj(s).modules).cellar;if(!c||!Array.isArray(c.wines)||!c.wines.some(w=>w&&INTERNAL.some(k=>k in w)))return s;
    return {...s,modules:{...s.modules,cellar:{...c,wines:c.wines.map(w=>{if(!w||typeof w!=='object')return w;const o={...w};for(const k of INTERNAL)delete o[k];return o})}}}};
  const wineField=(f,v)=>{
    if(Object.hasOwn(COUNT,f)){if(v===''||v==null)return '';const n=Number(v);return Number.isInteger(n)&&n>=0&&n<=COUNT[f][1]?n:undefined}
    if(f==='type')return Object.hasOwn(WINE_TYPES,v)?v:undefined;
    if(f==='format'){if(v===''||v==null)return '';const n=Number(v);return n>=10&&n<=1500?Math.round(n*10)/10:undefined}
    if(f==='gtin')return v===''||v==null?'':gtin(v)||undefined;
    const t=Object.hasOwn(WINE,f)?WINE[f]:null,x=line(v??'');return !t||x==null||x.length>t[1]||(f==='name'&&!x)?undefined:x;
  };

  /* lo que hoy enseña la web */
  function text(s,id){
    const base=id.startsWith('brand.')?path(s,id):path(obj(s.content),id),es=TEXTS[id]?.[3]?path(esOf(s),id):'';
    return line(es)||line(base)||'';
  }
  const dishText=(s,id,f)=>line(obj(obj(esOf(s).dishes)[id])[f])||line(find(s,id)?.[f])||'';
  function week(raw){const o={};for(let d=0;d<7;d++){const r=list(obj(raw)[d]).filter(x=>HM.test(x?.[0])&&HM.test(x?.[1])&&x[0]!==x[1]).slice(0,3).map(x=>[x[0],x[1]]);if(r.length)o[d]=r}return o}
  const schedule=raw=>{const r=obj(raw);return {tz:line(r.tz)||'Europe/Madrid',week:week(r.week),closedDates:[...new Set(list(r.closedDates).filter(d=>DAY.test(d)))].sort().slice(0,60)}};
  const offList=s=>list(obj(obj(s.modules).order).unavailable);

  function read(s,c){
    const d=c.id!=null?find(s,c.id):null,mod=obj(s.modules);
    switch(c.k){
      case 'texto':return text(s,c.id);
      case 'color':return line(obj(s.brand).accent)||'';
      case 'letra':return line(obj(s.brand).fontDisplay)||'';
      case 'tono':return obj(mod.brandKit).tone==='claro'?'claro':'oscuro';
      case 'ingles':{const [a,b,f]=String(c.id).split('.');if(a==='dishes'&&!find(s,b))return null;const o=a==='dishes'?obj(obj(enOf(s).dishes)[b])[f]:obj(enOf(s)[a])[b];return {en:prose(o)||'',sello:line(seals(s)[c.id])||''}}
      case 'plato.texto':return d?dishText(s,c.id,c.f):null;
      case 'plato.visible':return d?d.enabled!==false:null;
      case 'plato.agotado':return d?offList(s).includes(c.id):null;
      case 'plato.foto':return d?{cloudPath:line(d.cloudPath)||'',...(d.depthCarousel?.asset?{asset:d.depthCarousel.asset}:{})}:null;
      case 'plato':return d?{dish:clone(d),at:dishes(s).indexOf(d),es:clone(obj(esOf(s).dishes)[c.id])||null,off:offList(s).includes(c.id)}:null;
      case 'vino':{const w=wineOf(s,c.id);return w?{wine:clone(w),at:wines(s).indexOf(w),off:offList(s).filter(x=>x.startsWith(`bodega:${c.id}:`)),on:obj(mod.cellar).enabled===true}:null}
      case 'vino.dato':{const w=wineOf(s,c.id);return w?(c.f==='format'?+w.format||'':Object.hasOwn(COUNT,c.f)?count(w[c.f])??'':line(w[c.f])||(c.f==='type'?'tinto':'')):null}
      case 'vino.lotes':{const w=wineOf(s,c.id);return w?lots(w.lots)||[]:null}
      case 'vino.agotado':return wineOf(s,c.id)?offList(s).includes(`bodega:${c.id}:${c.f}`):null;
      case 'bodega':return obj(mod.cellar).enabled===true;
      case 'orden':return dishes(s).map(x=>x.id);
      case 'foto':return {cloudPath:line(obj(obj(s.media)[c.id]).cloudPath)||'',type:obj(obj(s.media)[c.id]).type||'image'};
      case 'horario':return schedule(obj(mod.momentos).schedule);
      case 'momento':return obj(obj(mod.momentos)[c.id]).enabled===true;
      case 'viva':return obj(mod.cartaPop).enabled===true;
      case 'viva.piel':return Object.hasOwn(SKINS,obj(mod.cartaPop).skin)?mod.cartaPop.skin:'clasico';
      case 'hero':{const h=obj(mod.heroPortada);return {hero:line(h.hero)||'',preset:line(h.preset)||''}}
      case 'resenas':return line(obj(mod.reviews).googlePlaceId)||'';
    }
    return null;
  }
  const need=c=>(c.k==='plato'||c.k==='vino')&&c.v===null?'delete':c.k==='texto'?TEXTS[c.id]?.[2]||'none':['color','letra','tono','resenas'].includes(c.k)?'settings':'draft';

  /* valida lo que llega de fuera: devuelve el cambio limpio o {error} */
  function clean(raw,{project=''}={}){
    const c=obj(raw),bad=error=>({error}),id=typeof c.id==='string'?c.id:'',out=v=>({k:c.k,...(c.id!=null?{id}:{}),...(c.f?{f:c.f}:{}),v,was:clone(c.was),...(c.reviewed===true?{reviewed:true}:{})});
    const own=p=>p===''||(typeof p==='string'&&p.split('/').length===2&&p.split('/')[0]===project&&UUID.test(p.split('/')[1]));
    if(String(c.k).startsWith('plato')&&!DISH.test(id))return bad('plato');
    if(String(c.k).startsWith('vino')&&!DISH.test(id))return bad('vino');
    switch(c.k){
      case 'texto':{const t=Object.hasOwn(TEXTS,id)?TEXTS[id]:null,v=line(c.v);if(!t||v==null||v.length>t[1])return bad('texto');return id==='brand.name'&&!v?bad('nombre'):out(v)}
      case 'color':return /^#[0-9a-f]{6}$/i.test(c.v)?out(c.v.toLowerCase()):bad('color');
      case 'letra':return typeof c.v==='string'&&/^[A-Za-z][A-Za-z -]{1,40}$/.test(c.v)?out(c.v):bad('letra');
      case 'tono':return ['oscuro','claro'].includes(c.v)?out(c.v):bad('valor');
      /* `sello` es la huella del español que se tenía delante: si mientras tanto cambia, sigue saliendo como pendiente */
      case 'ingles':{const en=prose(obj(c.v).en);if(!EN_TEXT.test(id)||en==null||en.length>EN_MAX||!/^[0-9a-z]{1,8}$/.test(obj(c.v).sello||''))return bad('texto');
        return en&&id.endsWith('.allergens')&&c.reviewed!==true?bad('revision-ingles'):out({en,sello:c.v.sello})}
      case 'plato.texto':{const t=Object.hasOwn(DISH_TEXT,c.f)?DISH_TEXT[c.f]:null,v=line(c.v);if(!t||v==null||v.length>t[1])return bad('texto');if(c.f==='name'&&!v)return bad('nombre');
        return c.f==='allergens'&&c.reviewed!==true?bad('revision'):out(v)}
      case 'plato.visible':case 'plato.agotado':return typeof c.v==='boolean'?out(c.v):bad('valor');
      case 'plato.foto':return own(c.v?.cloudPath)&&c.v.cloudPath?out({cloudPath:c.v.cloudPath}):bad('foto');
      case 'plato':{if(c.v===null)return out(null);const n=line(c.v?.dish?.name),p=line(c.v?.dish?.price)||'';if(!n||n.length>80||p.length>24)return bad('nombre');
        /* un plato nuevo nace oculto y sin alérgenos: no se enseña hasta que una persona los escriba */
        return {...out({dish:{id,name:n,price:p,short:'',meta:'',image:'',ingredients:'',origin:'',technique:'',pairing:'',note:'',allergens:'',enabled:false},at:9999}),was:null}}
      case 'vino':{if(c.v===null)return out(null);const w={id};for(const f of ['name','winery','type','do','grape','vintage','format','gtin','bottle','glass','notes','stock','low']){const v=wineField(f,obj(obj(c.v).wine)[f]??(f==='type'?'tinto':''));if(v===undefined)return bad(f==='name'?'nombre-vino':f==='gtin'?'codigo':'texto');if(v!=='')w[f]=v}
        {const l=lots(obj(obj(c.v).wine).lots??[]);if(!l)return bad('lote');if(l.length)w.lots=l}
        return {...out({wine:w,at:9999,off:[]}),was:null}}
      case 'vino.dato':{const v=wineField(c.f,c.v);return v===undefined?bad(c.f==='name'?'nombre-vino':c.f==='gtin'?'codigo':'texto'):out(v)}
      case 'vino.lotes':{const l=lots(c.v);return l?out(l):bad('lote')}
      case 'vino.agotado':return typeof c.v==='boolean'&&['copa','botella'].includes(c.f)?out(c.v):bad('valor');
      case 'bodega':return typeof c.v==='boolean'?out(c.v):bad('valor');
      case 'orden':return Array.isArray(c.v)&&c.v.length<=400&&c.v.every(x=>DISH.test(x))&&new Set(c.v).size===c.v.length?out([...c.v]):bad('orden');
      case 'foto':return Object.hasOwn(SLOTS,id)&&own(c.v?.cloudPath)&&c.v.cloudPath?out({cloudPath:c.v.cloudPath,type:'image'}):bad('foto');
      case 'horario':{const v=obj(c.v);try{new Intl.DateTimeFormat('en-US',{timeZone:line(v.tz)||'Europe/Madrid'})}catch{return bad('horario')}return out(schedule(v))}
      case 'momento':return Object.hasOwn(PIECES,id)&&typeof c.v==='boolean'?out(c.v):bad('momento');
      case 'viva':return typeof c.v==='boolean'?out(c.v):bad('valor');
      case 'viva.piel':return Object.hasOwn(SKINS,c.v)?out(c.v):bad('valor');
      case 'hero':{const h=obj(c.v),k=/^[a-z0-9-]{0,40}$/;return k.test(h.hero??'x!')&&k.test(h.preset??'')?out({hero:h.hero,preset:h.hero?h.preset||'':''}):bad('hero')}
      case 'resenas':return typeof c.v==='string'&&/^[A-Za-z0-9_-]{0,200}$/.test(c.v)?out(c.v):bad('resenas');
    }
    return bad('cambio');
  }

  /* aplica un cambio sobre el borrador (se modifica la copia que se pasa) */
  function apply(s,c){
    const d=c.id!=null?find(s,c.id):null,lang=obj(obj(s.extensions).i18n);
    /* las medidas guardadas son de la foto anterior */
    const resize=id=>{const m=obj(obj(s.seoGeo).media)[id];if(m){delete m.width;delete m.height}};
    /* un ingrediente viejo en otro idioma es peligroso: se vacía y se ve el español (la misma regla que syncCopies en project-model.js) */
    const stale=(id,f)=>{for(const [l,copy] of Object.entries(lang)){const n=obj(obj(copy).dishes)[id];if(l!=='es'&&n&&Object.hasOwn(n,f))n[f]=''}};
    const setOff=(id,on)=>{const o=at(s,'modules','order');o.unavailable=[...offList(s).filter(x=>x!==id),...(on?[id]:[])]};
    switch(c.k){
      case 'texto':{const [sec,key]=c.id.split('.');(sec==='brand'?at(s,'brand'):at(s,'content',sec))[key]=c.v;if(c.id==='brand.name'){if(s.brand.logoText)s.brand.logoText=c.v;s.name=c.v}
        if(TEXTS[c.id][3]){at(s,'extensions','i18n','es',sec)[key]=c.v}break}
      case 'color':at(s,'brand').accent=c.v;break;
      case 'letra':at(s,'brand').fontDisplay=c.v;break;
      case 'tono':at(s,'modules','brandKit').tone=c.v;break;
      case 'ingles':{const k=c.id.split('.'),f=k.pop();if(c.v.en||read(s,c).en)at(s,'extensions','i18n','en',...k)[f]=c.v.en;const t=at(s,'extensions','traducciones','en');if(c.v.sello)t[c.id]=c.v.sello;else delete t[c.id];break}
      case 'plato.texto':{if(!d)return false;d[c.f]=c.v;const some=Object.values(lang).some(l=>obj(obj(l).dishes)[c.id]);
        if(some&&(c.f==='name'||c.f==='short'||Object.hasOwn(obj(obj(obj(lang.es).dishes)[c.id]),c.f)))at(s,'extensions','i18n','es','dishes',c.id)[c.f]=c.v;
        if(c.f==='ingredients')stale(c.id,c.f);
        /* precio y alérgenos no se traducen: ninguna copia puede quedarse con el dato viejo */
        if(c.f==='price'||c.f==='allergens')for(const l of Object.values(lang)){const e=obj(obj(l).dishes)[c.id];if(e&&Object.hasOwn(e,c.f))e[c.f]=c.v}break}
      case 'plato.visible':if(!d)return false;d.enabled=c.v;break;
      case 'plato.agotado':if(!d)return false;setOff(c.id,c.v);break;
      case 'plato.foto':if(!d)return false;resize(c.id);if(c.v.cloudPath)d.cloudPath=c.v.cloudPath;else delete d.cloudPath;d.localMedia=false;if(d.depthCarousel){if(c.v.asset)d.depthCarousel.asset=c.v.asset;else delete d.depthCarousel.asset}break;
      case 'plato':{const m=at(s,'menu');m.dishes=dishes(s).filter(x=>x.id!==c.id);
        if(c.v){m.dishes.splice(Math.min(Math.max(0,c.v.at|0),m.dishes.length),0,clone(c.v.dish));if(c.v.es)at(s,'extensions','i18n','es','dishes')[c.id]=clone(c.v.es);setOff(c.id,!!c.v.off)}
        else{setOff(c.id,false);const e=obj(obj(lang.es).dishes);if(e[c.id])delete e[c.id]}break}
      case 'vino':{const m=at(s,'modules','cellar'),pre=`bodega:${c.id}:`;m.wines=wines(s).filter(x=>x?.id!==c.id);if(c.v)m.wines.splice(Math.min(Math.max(0,c.v.at|0),m.wines.length),0,clone(c.v.wine));
        const off=offList(s).filter(x=>!x.startsWith(pre)),back=c.v?list(c.v.off):[];if(off.length!==offList(s).length||back.length)at(s,'modules','order').unavailable=[...off,...back];
        if(c.v?.on===true&&m.wines.length>1)m.enabled=true;if(!c.v&&m.wines.length<2)m.enabled=false;break}   /* con menos de dos no hay estantería que enseñar */
      case 'vino.dato':{const w=wineOf(s,c.id);if(!w)return false;if(c.v===''&&c.f!=='name')delete w[c.f];else w[c.f]=c.v;break}
      case 'vino.lotes':{const w=wineOf(s,c.id);if(!w)return false;if(c.v.length)w.lots=clone(c.v);else delete w.lots;break}
      case 'vino.agotado':if(!wineOf(s,c.id))return false;setOff(`bodega:${c.id}:${c.f}`,c.v);break;
      case 'bodega':at(s,'modules','cellar').enabled=c.v;break;
      case 'orden':{const m=at(s,'menu'),pos=new Map(c.v.map((id,i)=>[id,i]));m.dishes=dishes(s).map((x,i)=>[pos.get(x.id)??1e6+i,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);break}
      case 'foto':{const m=at(s,'media',c.id);resize(c.id);if(c.v.cloudPath)m.cloudPath=c.v.cloudPath;else delete m.cloudPath;m.type=c.v.type||'image';m.local=false;break}
      case 'horario':at(s,'modules','momentos').schedule=clone(c.v);break;
      case 'momento':at(s,'modules','momentos',c.id).enabled=c.v;break;
      case 'viva':at(s,'modules','cartaPop').enabled=c.v;break;
      case 'viva.piel':at(s,'modules','cartaPop').skin=c.v;break;
      case 'hero':{const m=at(s,'modules'),custom=obj(m.heroPortada).custom;m.heroPortada={...(c.v.hero?{hero:c.v.hero,preset:c.v.preset||''}:{hero:null}),...(custom?{custom}:{})};break}   /* lo personalizado en el Studio no se pierde */
      case 'resenas':at(s,'modules','reviews').googlePlaceId=c.v;break;
      default:return false;
    }
    return true;
  }
  const eq=(c,a,b)=>c.k==='plato'?same(a&&a.dish,b&&b.dish):c.k==='vino'?same(a&&a.wine,b&&b.wine):same(a,b);
  /* dos personas chocan si han escrito un inglés distinto; el sello lo pone también el servidor y no es de nadie */
  const kept=(c,now)=>c.k==='ingles'?same(now.en,obj(c.was).en||''):eq(c,now,c.was);

  /* un envío entero: o entra todo o no entra nada. trusted = deshacer, con valores del propio registro */
  function plan(snapshot,changes,{role,recent=false,project='',trusted=false}={}){
    const no=(status,reason,x={})=>({status,ok:false,reason,...x});
    if(!Array.isArray(changes)||!changes.length||changes.length>MAX_CHANGES)return no(422,'cambios');
    const s=clone(snapshot),done=[],conflicts=[];
    for(const raw of changes){
      const c=trusted?clone(raw):clean(raw,{project});if(c.error)return no(422,c.error,{change:{k:raw?.k,id:raw?.id,f:raw?.f}});
      const perm=need(c);if(!can(role,perm))return no(403,'role');if(perm==='delete'&&!recent)return no(403,'verificar');
      const now=read(s,c);
      if(now===null&&!((c.k==='plato'||c.k==='vino')&&c.v)){conflicts.push({k:c.k,id:c.id,f:c.f,mine:c.v,theirs:null,gone:true});continue}
      if(eq(c,now,c.v))continue;
      if(!kept(c,now)){conflicts.push({k:c.k,id:c.id,f:c.f,mine:c.v,theirs:now});continue}
      if(c.k==='plato'&&c.v===null&&dishes(s).length<=MIN_DISHES)return no(422,'minimo');
      if(c.k==='plato.visible'&&c.v&&!dishText(s,c.id,'allergens'))return no(422,'alergenos',{change:{k:c.k,id:c.id}});
      if(c.k==='vino'&&c.v&&!trusted){if(wines(s).length>=MAX_WINES)return no(422,'bodega-llena');if(twin(wines(s),c.v.wine))return no(422,'repetido',{change:{k:c.k,id:c.id}})}
      if(c.k==='bodega'&&c.v&&wines(s).filter(w=>line(w?.name)).length<2)return no(422,'bodega-pocas');
      const name=c.k.startsWith('vino')?line(wineOf(s,c.id)?.name)||line(c.v?.wine?.name)||'':c.k==='ingles'?dishText(s,c.id.split('.')[1],'name'):c.id!=null&&c.k.startsWith('plato')?dishText(s,c.id,'name')||line(c.v?.dish?.name)||'':'';
      apply(s,c);done.push({...c,was:now,...(name?{name}:{})});
    }
    if(conflicts.length)return no(409,'conflicto',{conflicts});
    return {status:200,ok:true,snapshot:s,changes:done,media:done.filter(c=>(c.k==='foto'||c.k==='plato.foto')&&c.v.cloudPath).map(c=>c.v.cloudPath)};
  }
  const inverse=changes=>[...list(changes)].reverse().map(c=>({k:c.k,...(c.id!=null?{id:c.id}:{}),...(c.f?{f:c.f}:{}),v:clone(c.was),was:clone(c.v)}));

  /* lo que baja al móvil: solo lo que se edita aquí, no el proyecto entero. Con el aviso de traducción, también sus textos en los dos idiomas */
  function view(s,{idiomas=false}={}){
    const c=obj(s.content),es=esOf(s),en=enOf(s),sec=o=>Object.fromEntries((idiomas?Object.keys(EN_PLACE):['hero','visit']).map(k=>[k,obj(o[k])]));
    return clone({brand:obj(s.brand),content:sec(c),media:Object.fromEntries([...Object.keys(SLOTS),'espacio1','espacio2','espacio3'].filter(k=>obj(s.media)[k]).map(k=>[k,s.media[k]])),menu:{dishes:dishes(s)},
      modules:obj(s.modules),extensions:{i18n:{es:{...sec(es),dishes:obj(es.dishes)},...(idiomas?{en:{...sec(en),dishes:obj(en.dishes)}}:{})},...(idiomas?{traducciones:{en:seals(s)}}:{})},english:!!obj(obj(s.extensions).i18n).en});
  }

  /* ── frases ── */
  const DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],WEEK=[1,2,3,4,5,6,0];
  const hour=t=>t.replace(/^0/,'');
  function scheduleText(sc){
    const w=schedule(sc).week,say=d=>(w[d]||[]).map(r=>`${hour(r[0])}–${hour(r[1])}`).join(' y '),out=[];
    for(const d of WEEK){const t=say(d),last=out[out.length-1];if(last&&last.t===t)last.to=d;else out.push({from:d,to:d,t})}
    const cap=x=>x[0].toUpperCase()+x.slice(1);
    return out.filter(g=>g.t).map(g=>`${cap(g.from===g.to?DAYS[g.from]:`${DAYS[g.from]} a ${DAYS[g.to]}`)}: ${g.t}`).join(' · ');
  }
  const yes=v=>v?'sí':'no',q=v=>v?`«${v}»`:'vacío';
  function describe(c){
    const n=c.name||'un plato';
    switch(c.k){
      case 'texto':return `${TEXTS[c.id]?.[0]||c.id}: ${q(c.was)} → ${q(c.v)}`;
      case 'color':return `Color de la marca: ${c.was||'sin color'} → ${c.v}`;
      case 'letra':return `Letra de la marca: ${c.was||'la de siempre'} → ${c.v}`;case 'tono':return `Fondo de tus páginas: ${c.was||'oscuro'} → ${c.v}`;
      case 'ingles':{const k=String(c.id).split('.'),f=k.pop(),de=`Inglés de ${(EN_NAME[f]||f).toLowerCase()} · ${k[0]==='dishes'?n:EN_PLACE[k[0]]||k[0]}`;return obj(c.was).en===obj(c.v).en?`${de}: ${c.v.en?'vale como está':'se queda en español'}`:`${de}: ${q(obj(c.was).en)} → ${q(obj(c.v).en)}`}
      case 'plato.texto':return c.f==='price'?`Precio de ${n}: ${c.was||'sin precio'} → ${c.v||'sin precio'}`:c.f==='name'?`Nombre de plato: ${q(c.was)} → ${q(c.v)}`:`${DISH_TEXT[c.f][0]} de ${n}${c.reviewed?', revisados por una persona':''}: ${q(c.was)} → ${q(c.v)}`;
      case 'plato.visible':return c.v?`${n}: ahora está en la carta`:`${n}: ya no está en la carta`;
      case 'plato.agotado':return c.v?`${n}: agotado`:`${n}: vuelve a estar disponible`;
      case 'plato.foto':return `Foto de ${n}`;case 'plato':return c.v?`Plato añadido: ${n}`:`Plato eliminado: ${n}`;
      case 'vino':return c.v?`Botella añadida: ${c.name||'sin nombre'}`:`Botella quitada: ${c.name||'sin nombre'}`;
      case 'vino.dato':return `${c.f==='type'?'Tipo':c.f==='format'?'Formato':c.f==='gtin'?'Código de barras':COUNT[c.f]?.[0]||WINE[c.f]?.[0]||c.f} de ${c.name||'un vino'}: ${q(c.f==='type'?WINE_TYPES[c.was]:c.f==='format'&&c.was?c.was+' cl':Object.hasOwn(COUNT,c.f)?String(c.was??''):c.was)} → ${q(c.f==='type'?WINE_TYPES[c.v]:c.f==='format'&&c.v?c.v+' cl':Object.hasOwn(COUNT,c.f)?String(c.v??''):c.v)}`;
      case 'vino.lotes':return `Lotes de ${c.name||'un vino'}: ${list(c.v).map(l=>l.code||l.date).join(', ')||'ninguno'}`;
      case 'vino.agotado':return `${c.name||'Un vino'} por ${c.f}: ${c.v?'agotado':'vuelve a estar disponible'}`;case 'bodega':return `Bodega en la web: ${c.v?'encendida':'apagada'}`;
      case 'orden':return 'Orden de la carta';case 'foto':return `Foto: ${SLOTS[c.id]}`;case 'horario':return `Horario: ${scheduleText(c.v)||'sin horas'}`;
      case 'momento':return `${PIECES[c.id]}: ${c.v?'encendido':'apagado'}`;case 'viva':return `Carta Viva: ${c.v?'encendida':'apagada'}`;case 'viva.piel':return `Piel de Carta Viva: ${SKINS[c.v]}`;
      case 'hero':return c.v.hero?'Hero de portada elegido':'Portada de siempre';case 'resenas':return `Ficha de Google: ${c.v?'enlazada':'quitada'}`;
    }
    return 'Cambio';
  }
  return Object.freeze({EN_MAX,EN_NAME,EN_PLACE,WINE,WINE_TYPES,MAX_WINES,MAX_LOTS,COUNT,count,short,sinInternos,gtin,twin,known,servings,wines,RECENT,SESSION,MIN_DISHES,ROLE,PERMS,roleOf,can,TEXTS,DISH_TEXT,SLOTS,PIECES,SKINS,DAYS,WEEK,line,text,dishText,schedule,scheduleText,read,need,clean,apply,plan,inverse,view,describe,same,yes});
});
