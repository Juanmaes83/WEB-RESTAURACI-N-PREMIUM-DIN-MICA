/* CLASS 32 — PEDIDO · MODELO

   Puro: sin DOM ni red. Convierte la configuración del restaurante (`modules.order`) y
   su carta (`dishes`) en precios, líneas de pedido, totales, el objetivo de la bolsa y
   el texto que sale hacia WhatsApp. Todo lo que el motor pinta sale de aquí, y las
   pruebas lo ejercitan sin navegador.

   Reglas que no se negocian:
     · un precio que no se entiende NO es cero: el plato queda «a consultar» y no se
       puede añadir;
     · la bolsa guarda referencias (plato, extras, cantidad), nunca precios: al
       recalcular se usa siempre la carta vigente, y lo que ya no existe se descarta;
     · ningún plato, extra o texto está fijado aquí: llegan de la configuración. */
(() => {
  'use strict';
  const clone=v=>JSON.parse(JSON.stringify(v));
  const text=v=>String(v??'').trim();
  const num=(v,d)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const round2=n=>Math.round((n+Number.EPSILON)*100)/100;

  const MODES=['simulated','whatsapp','link','online'];
  const DEFAULTS=Object.freeze({
    enabled:false,
    currency:'EUR',
    locale:'es-ES',
    fly:true,
    labels:{
      bag:'Pedido',
      title:'Tu pedido',
      add:'Añadir al pedido',
      extras:'Extras',
      variant:'Ración',
      quantity:'Cantidad',
      total:'Total',
      empty:'Todavía no has añadido ningún plato.',
      name:'Nombre (opcional)',
      note:'Nota para cocina (opcional)',
      ask:'Precio a consultar',
      unavailable:'Este plato no se puede pedir desde la web.'
    },
    output:{
      mode:'simulated',
      whatsapp:{phone:'',intro:'Hola, quiero hacer este pedido:'},
      link:{url:'',label:'Ir a la página de pedidos'}
    },
    goal:{
      enabled:false,
      amount:60,
      reward:'el postre de la casa',
      pending:'Te faltan {rest} para {reward}.',
      reached:'Conseguido: {reward} va de nuestra parte.'
    },
    /* los vinos de la Bodega (Class 36) por copa y por botella; sólo si la Bodega está publicada */
    drinks:{enabled:true},
    commonExtras:[],
    dishExtras:{},
    /* VARIANTES DE PRECIO (media / entera, copa / botella de la casa…): por plato, una LISTA
       [{dishId, options:[{id,label,price}]}]. Con variantes, el precio de la línea es el de la
       variante elegida (el de la carta deja de contar) y los extras se suman encima. */
    variants:{},
    unavailable:[],
    /* VARIANTE 5.16 · contador de hornada: unidades del día por plato. `items` es una LISTA [{dishId, units}]
       (como dishExtras: al importar otro restaurante se sustituye entera). Un plato sin unidades no tiene límite. */
    batch:{
      enabled:false,
      low:3,
      labels:{left:'Quedan {n} de hoy',low:'¡Últimas {n} de hoy!',soldOut:'Agotado por hoy'},
      items:[]
    }
  });

  /* ---------- precio ----------
     Acepta lo que escribe un restaurante: «€28», «28 €», «28,50 €», «1.250,00 €»,
     «$12.5» o un número. El separador decimal es el ÚLTIMO de los dos si aparecen
     ambos; si sólo aparece uno, es decimal cuando le siguen una o dos cifras. */
  function parsePrice(value){
    if(typeof value==='number')return Number.isFinite(value)&&value>=0?round2(value):null;
    const raw=text(value);
    if(!raw)return null;
    const s=raw.replace(/[^0-9.,]/g,'');
    if(!/\d/.test(s))return null;
    let norm;
    const lc=s.lastIndexOf(','),ld=s.lastIndexOf('.');
    if(lc>-1&&ld>-1){
      const dec=lc>ld?',':'.',thou=dec===','?'.':',';
      norm=s.split(thou).join('').replace(dec,'.');
    }else if(lc>-1||ld>-1){
      const sep=lc>-1?',':'.',parts=s.split(sep);
      const tail=parts[parts.length-1];
      norm=parts.length===2&&tail.length>0&&tail.length<=2?parts.join('.'):parts.join('');
    }else norm=s;
    const n=Number(norm);
    return Number.isFinite(n)&&n>=0?round2(n):null;
  }

  function format(amount,cfg={}){
    const n=num(amount,0);
    try{return new Intl.NumberFormat(cfg.locale||DEFAULTS.locale,{style:'currency',currency:cfg.currency||DEFAULTS.currency}).format(n)}
    catch{return `${n.toFixed(2)} ${cfg.currency||DEFAULTS.currency}`}
  }

  /* ---------- configuración ---------- */
  function normExtra(x,i){
    if(!x||typeof x!=='object')return null;
    const label=text(x.label);
    const price=parsePrice(x.price);
    if(!label||price===null)return null;
    return {id:text(x.id)||`extra-${i+1}`,label,price};
  }
  function normVariant(x,i){
    if(!x||typeof x!=='object')return null;
    const label=text(x.label);
    const price=parsePrice(x.price);
    if(!label||price===null)return null;
    return {id:text(x.id)||`variante-${i+1}`,label,price};
  }
  function normalize(input){
    const c=input&&typeof input==='object'?input:{};
    const base=clone(DEFAULTS);
    const out=c.output||{};
    const mode=MODES.includes(out.mode)?out.mode:base.output.mode;
    const goal=c.goal||{};
    /* `dishExtras` se guarda como LISTA [{dishId, extras}]: al importar otro restaurante
       una lista se sustituye entera, mientras que un objeto con claves se mezclaría con
       el del restaurante anterior. Se acepta también el objeto {id: [...]} por si llega. */
    const dishExtras={};
    const src=c.dishExtras;
    const pairs=Array.isArray(src)?src.map(e=>[text(e?.dishId),e?.extras]):Object.entries(src&&typeof src==='object'?src:{});
    pairs.forEach(([id,list])=>{if(id&&Array.isArray(list))dishExtras[id]=list.map(normExtra).filter(Boolean)});
    const variants={};
    const vsrc=c.variants;
    const vpairs=Array.isArray(vsrc)?vsrc.map(e=>[text(e?.dishId),e?.options]):Object.entries(vsrc&&typeof vsrc==='object'?vsrc:{});
    vpairs.forEach(([id,list])=>{
      if(!id||!Array.isArray(list))return;
      const seen=new Set(),opts=list.map(normVariant).filter(v=>v&&!seen.has(v.id)&&seen.add(v.id));
      if(opts.length)variants[id]=opts;
    });
    return {
      enabled:c.enabled===true,
      currency:text(c.currency)||base.currency,
      locale:text(c.locale)||base.locale,
      fly:c.fly!==false,
      labels:{...base.labels,...Object.fromEntries(Object.entries(c.labels||{}).filter(([,v])=>text(v)))},
      output:{
        mode,
        whatsapp:{phone:text(out.whatsapp?.phone),intro:text(out.whatsapp?.intro)||base.output.whatsapp.intro},
        link:{url:text(out.link?.url),label:text(out.link?.label)||base.output.link.label}
      },
      goal:{
        enabled:goal.enabled===true,
        amount:Math.max(0,num(parsePrice(goal.amount),base.goal.amount)),
        reward:text(goal.reward)||base.goal.reward,
        pending:text(goal.pending)||base.goal.pending,
        reached:text(goal.reached)||base.goal.reached
      },
      drinks:{enabled:c.drinks?.enabled!==false},
      commonExtras:(Array.isArray(c.commonExtras)?c.commonExtras:[]).map(normExtra).filter(Boolean),
      dishExtras,
      variants,
      unavailable:(Array.isArray(c.unavailable)?c.unavailable:[]).map(text).filter(Boolean),
      batch:normBatch(c.batch,base.batch)
    };
  }

  /* ---------- 5.16 · hornada del día ----------
     Quedan = unidades de hoy − vendidas hoy − las que ya están en la bolsa. Así el número baja al añadir y vuelve
     si se quita de la bolsa. «Vendidas» lo lleva el motor (nivel 1: en el navegador, por día); aquí sólo se cuenta. */
  const units=v=>{if(v===''||v===null||v===undefined)return null;const n=Math.floor(Number(v));return Number.isFinite(n)&&n>=0?n:null};
  function normBatch(b,base){
    const x=b&&typeof b==='object'?b:{};
    const map={};
    const pairs=Array.isArray(x.items)?x.items.map(e=>[text(e?.dishId),e?.units]):Object.entries(x.items&&typeof x.items==='object'?x.items:{});
    pairs.forEach(([id,u])=>{const n=units(u);if(id&&n!==null)map[id]=n});
    return {enabled:x.enabled===true,low:Math.max(0,Math.floor(num(x.low,base.low))),
      labels:{...base.labels,...Object.fromEntries(Object.entries(x.labels||{}).filter(([,v])=>text(v)))},units:map};
  }
  const pad2=n=>String(n).padStart(2,'0');
  const dayKey=(d=new Date())=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
  /* FS05 · tipos de línea (menú combinado…). Una línea con `type` no es un plato: su adaptador
     la valida, le pone precio y dice qué platos consume. Sin adaptador registrado la línea se
     CONSERVA tal cual (no se descarta ni se cobra) hasta que alguien sepa leerla. */
  const LINE_TYPES=new Map();
  const typed=l=>!!(l&&l.type&&l.type!=='dish');
  function registerLineType(type,adapter){
    if(!type||type==='dish'||!adapter||typeof adapter.price!=='function')return false;
    LINE_TYPES.set(String(type),adapter);return true;
  }
  const lineType=type=>LINE_TYPES.get(String(type))||null;
  /* platos que consume una línea: un plato se consume a sí mismo; un combo, sus componentes */
  function consumes(l){
    if(!l)return [];
    if(!typed(l))return l.dishId?[{dishId:l.dishId,qty:Math.max(0,Math.floor(num(l.qty,0)))}]:[];
    const a=lineType(l.type);
    return a&&typeof a.components==='function'?a.components(l):[];
  }
  const inBag=(bag,dishId)=>(Array.isArray(bag)?bag:[]).reduce((s,l)=>s+consumes(l).filter(x=>x.dishId===dishId).reduce((a,x)=>a+Math.max(0,Math.floor(num(x.qty,0))),0),0);
  /* null = sin límite (hornada apagada o plato sin unidades) */
  function batchLeft(cfg,dishId,{sold={},bag=[]}={}){
    const c=cfg&&cfg.batch?cfg:normalize(cfg);const b=c.batch;
    if(!b.enabled||!(dishId in b.units))return null;
    return Math.max(0,b.units[dishId]-Math.max(0,Math.floor(num(sold?.[dishId],0)))-inBag(bag,dishId));
  }
  function batchInfo(cfg,dishId,{sold={},bag=[]}={}){
    const c=cfg&&cfg.batch?cfg:normalize(cfg);const b=c.batch;
    const left=batchLeft(c,dishId,{sold,bag});
    if(left===null)return {limited:false,left:null,soldOut:false,low:false,text:''};
    const n=b.units[dishId],s=Math.max(0,Math.floor(num(sold?.[dishId],0)));
    /* agotado = no se puede añadir más. Lo que ya está en la bolsa sigue valiendo */
    const soldOut=left===0,low=!soldOut&&left<=b.low;
    return {limited:true,units:n,sold:s,inBag:inBag(bag,dishId),left,soldOut,low,
      text:soldOut?b.labels.soldOut:fill(low?b.labels.low:b.labels.left,{n:left})};
  }
  /* si bajan las unidades (o ya se vendieron), la bolsa no puede pasarse: se recorta desde la última línea */
  function clampBag(bag,cfg,sold={}){
    const c=cfg&&cfg.batch?cfg:normalize(cfg);const b=c.batch;
    let list=Array.isArray(bag)?clone(bag):[];
    if(!b.enabled)return list;
    for(const id of Object.keys(b.units)){
      let room=Math.max(0,b.units[id]-Math.max(0,Math.floor(num(sold?.[id],0)))),total=inBag(list,id);
      for(let i=list.length-1;i>=0&&total>room;i--){
        if(typed(list[i])){
          /* un menú pierde unidades enteras: nunca queda medio menú */
          const per=consumes({...list[i],qty:1}).filter(x=>x.dishId===id).reduce((a,x)=>a+x.qty,0);
          if(!per)continue;
          const cut=Math.min(list[i].qty,Math.ceil((total-room)/per));list[i]={...list[i],qty:list[i].qty-cut};total-=cut*per;continue;
        }
        if(list[i].dishId!==id)continue;
        const cut=Math.min(list[i].qty,total-room);list[i]={...list[i],qty:list[i].qty-cut};total-=cut;
      }
    }
    return list.filter(l=>l.qty>0);
  }
  /* lo vendido en un pedido confirmado se suma a lo vendido hoy */
  function addSold(sold,lines){
    const out={...(sold&&typeof sold==='object'?sold:{})};
    (lines||[]).forEach(l=>consumes(l).forEach(x=>{out[x.dishId]=Math.max(0,Math.floor(num(out[x.dishId],0)))+Math.max(0,Math.floor(num(x.qty,0)))}));
    return out;
  }
  /* lista guardada → la lista con las unidades de un plato cambiadas (vacío = sin límite: sale de la lista) */
  function withBatchUnits(items,dishId,value){
    const list=(Array.isArray(items)?items:Object.entries(items&&typeof items==='object'?items:{}).map(([d,u])=>({dishId:d,units:u}))).filter(e=>e&&e.dishId!==dishId);
    const n=units(value);
    return n===null?list:[...list,{dishId,units:n}];
  }

  /* Disponibilidad manual: independiente del contador de hornada. */
  function withUnavailable(items,dishId,unavailable=true){
    const id=text(dishId);
    const list=[...new Set((Array.isArray(items)?items:[]).map(text).filter(Boolean))].filter(value=>value!==id);
    return id&&unavailable?[...list,id]:list;
  }

  /* ---------- bebidas de la Bodega (Class 36) ----------
     Cada vino da hasta dos productos: la copa y la botella, con el precio que escribe el
     restaurante en la Bodega. El id es `bodega:<vino>:copa|botella`. Sin Bodega publicada
     no hay bebidas, y lo que hubiera en la bolsa sale al recalcular (regla de `sanitize`). */
  const DRINK_PREFIX='bodega:';
  const SERVINGS=['copa','botella'];
  const drinkId=(wineId,serving)=>`${DRINK_PREFIX}${wineId}:${serving}`;
  const isDrink=id=>String(id||'').startsWith(DRINK_PREFIX);
  function drinks(cellar){
    const c=cellar&&typeof cellar==='object'?cellar:{};
    if(c.enabled!==true)return [];
    const L=c.labels||{},names={copa:text(L.glass)||'Copa',botella:text(L.bottle)||'Botella'};
    const out=[];
    (Array.isArray(c.wines)?c.wines:[]).slice(0,300).forEach((w,i)=>{
      if(!w||typeof w!=='object')return;
      const id=text(w.id)||`vino-${i+1}`,name=text(w.name)||id;
      const image=typeof w.image==='string'?w.image:(w.image?.src||'');
      SERVINGS.forEach(s=>{
        const price=text(s==='copa'?w.glass:w.bottle);
        if(price)out.push({id:drinkId(id,s),name:`${name} · ${names[s]}`,price,image,drink:true,wineId:id,serving:s});
      });
    });
    return out;
  }

  /* ---------- carta ----------
     El catálogo es la carta del restaurante tal y como está: un plato apagado no se
     puede pedir y un plato sin precio legible queda «a consultar». Las bebidas de la
     Bodega se suman si el pedido las admite; no llevan extras. */
  function catalog(dishes,cfg,drinkList=[]){
    const c=cfg&&cfg.labels?cfg:normalize(cfg);
    const map=new Map();
    if(c.drinks?.enabled!==false)(Array.isArray(drinkList)?drinkList:[]).forEach(d=>{
      if(!d||!isDrink(d.id))return;
      const price=parsePrice(d.price);
      map.set(d.id,{id:d.id,name:text(d.name)||d.id,price,image:d.image||'',drink:true,
        orderable:price!==null&&!c.unavailable.includes(d.id),
        reason:price===null?'ask':c.unavailable.includes(d.id)?'unavailable':'',extras:[]});
    });
    (Array.isArray(dishes)?dishes:[]).forEach(d=>{
      if(!d||!d.id||d.enabled===false)return;
      const price=parsePrice(d.price);
      if(isDrink(d.id))return;
      const variants=c.variants?.[d.id]||[];
      const priced=variants.length>0||price!==null;
      map.set(d.id,{
        id:d.id,name:text(d.name)||d.id,price,
        image:typeof d.image==='string'?d.image:(d.image?.src||d.depthCarousel?.asset||''),
        orderable:priced&&!c.unavailable.includes(d.id),
        reason:!priced?'ask':c.unavailable.includes(d.id)?'unavailable':'',
        extras:[...c.commonExtras,...(c.dishExtras[d.id]||[])],
        variants
      });
    });
    return map;
  }
  const extrasFor=(cat,dishId)=>cat.get(dishId)?.extras||[];
  const variantsFor=(cat,dishId)=>cat.get(dishId)?.variants||[];
  /* la variante válida para un plato: la pedida si existe; si no, la primera; '' si no tiene */
  function variantOf(cat,dishId,variant){
    const vs=variantsFor(cat,dishId);
    if(!vs.length)return '';
    return vs.some(v=>v.id===variant)?variant:vs[0].id;
  }

  /* ---------- bolsa ---------- */
  /* sin variante, la clave es la de siempre (las bolsas guardadas siguen valiendo) */
  /* FS04 · instrucción opcional por línea («sin cebolla»): una línea, 200 caracteres como
     máximo, sin caracteres de control. Dos líneas iguales con notas distintas son dos líneas.
     Sin nota la clave no cambia. La nota no va a analítica ni al proyecto: vive en la bolsa. */
  const NOTE_MAX=200;
  const lineNote=v=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,NOTE_MAX).trim();
  const noteTag=n=>{let h=2166136261;for(const ch of n){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
  const lineKey=(dishId,extras=[],variant='',note='')=>{
    const k=[variant?`${dishId}@${variant}`:dishId,...[...new Set(extras)].sort()].join('|');
    const n=lineNote(note);return n?`${k}#${noteTag(n)}`:k;
  };
  function add(bag,{dishId,qty=1,extras=[],variant='',note=''}){
    const list=Array.isArray(bag)?clone(bag):[];
    const q=Math.max(1,Math.floor(num(qty,1)));
    const ex=[...new Set(extras)].sort();
    const v=text(variant);
    const n=lineNote(note);
    const key=lineKey(dishId,ex,v,n);
    const hit=list.find(l=>l.key===key);
    if(hit)hit.qty+=q;else list.push({key,dishId,extras:ex,qty:q,...(v?{variant:v}:{}),...(n?{note:n}:{})});
    return list;
  }
  function setQty(bag,key,qty){
    const q=Math.floor(num(qty,0));
    return (bag||[]).map(l=>l.key===key?{...l,qty:q}:l).filter(l=>l.qty>0);
  }
  const remove=(bag,key)=>(bag||[]).filter(l=>l.key!==key);
  /* cambia la nota de una línea; si coincide con otra línea igual, se juntan */
  function setNote(bag,key,note){
    const list=Array.isArray(bag)?clone(bag):[];
    const i=list.findIndex(l=>l.key===key);
    if(i<0)return list;
    const l=list[i],n=lineNote(note);
    const nk=lineKey(l.dishId,l.extras||[],l.variant||'',n);
    const next={...l,key:nk};if(n)next.note=n;else delete next.note;
    const j=list.findIndex((x,k)=>k!==i&&x.key===nk);
    if(j>=0){list[j]={...list[j],qty:list[j].qty+l.qty};list.splice(i,1)}else list[i]=next;
    return list;
  }
  /* ¿se puede añadir esta combinación? Variante obligatoria sin elegir, extra agotado,
     plato a consultar o apagado: se dice por qué y no se añade */
  function canAdd(cat,{dishId,variant='',extras=[],requireVariant=false},cfg){
    const d=cat.get(dishId);
    if(!d)return {ok:false,reason:'missing'};
    if(!d.orderable)return {ok:false,reason:d.reason||'unavailable'};
    const vs=d.variants||[];
    if(vs.length&&requireVariant&&!vs.some(v=>v.id===variant))return {ok:false,reason:'variant-required'};
    const off=new Set((cfg&&cfg.labels?cfg:normalize(cfg)).unavailable);
    const valid=new Set((d.extras||[]).map(x=>x.id));
    const bad=[...new Set(extras)].find(id=>!valid.has(id)||off.has(id));
    if(bad)return {ok:false,reason:'extra-unavailable',extra:bad};
    if(unitPrice(cat,dishId,extras,variantOf(cat,dishId,variant))===null)return {ok:false,reason:'ask'};
    return {ok:true,reason:''};
  }

  /* lo que ya no está en la carta (o ya no se puede pedir) sale de la bolsa */
  function sanitize(bag,cat){
    const list=Array.isArray(bag)?bag:[];
    const kept=list.filter(typed).map(l=>{const a=lineType(l.type);return a&&typeof a.sanitize==='function'?a.sanitize(l,cat):l}).filter(l=>l&&num(l.qty,0)>0);
    return sanitizeDishes(list.filter(l=>!typed(l)),cat).concat(kept);
  }
  function sanitizeDishes(bag,cat){
    return (Array.isArray(bag)?bag:[]).filter(l=>l&&cat.get(l.dishId)?.orderable&&num(l.qty,0)>0).map(l=>{
      const valid=new Set(extrasFor(cat,l.dishId).map(x=>x.id));
      const extras=[...new Set(l.extras||[])].filter(id=>valid.has(id)).sort();
      const variant=variantOf(cat,l.dishId,text(l.variant));
      const note=lineNote(l.note);
      return {key:lineKey(l.dishId,extras,variant,note),dishId:l.dishId,extras,qty:Math.floor(num(l.qty,1)),...(variant?{variant}:{}),...(note?{note}:{})};
    }).reduce((acc,l)=>{const hit=acc.find(a=>a.key===l.key);if(hit)hit.qty+=l.qty;else acc.push(l);return acc},[]);
  }

  function unitPrice(cat,dishId,extras=[],variant=''){
    const d=cat.get(dishId);
    if(!d)return null;
    const vs=d.variants||[];
    const base=vs.length?vs.find(v=>v.id===variantOf(cat,dishId,variant)).price:d.price;
    if(base===null)return null;
    const ex=extrasFor(cat,dishId);
    return round2(base+extras.reduce((s,id)=>s+(ex.find(x=>x.id===id)?.price||0),0));
  }

  function fill(tpl,vars){return String(tpl).replace(/\{(\w+)\}/g,(m,k)=>vars[k]??m)}

  function totals(bag,cat,cfg){
    const c=cfg&&cfg.labels?cfg:normalize(cfg);
    const lines=sanitize(bag,cat).map(l=>{
      if(typed(l)){
        const a=lineType(l.type),p=a?a.price(l,cat,c):null;
        if(!p||p.unit===null||p.unit===undefined)return null;   /* sin adaptador o sin precio: se guarda, no se cobra */
        return {...l,name:p.name,image:p.image||'',extraLabels:p.labels||[],variantLabel:'',unit:round2(p.unit),total:round2(p.unit*l.qty),
          ...(p.saving?{saving:round2(p.saving*l.qty)}:{})};
      }
      const d=cat.get(l.dishId),ex=extrasFor(cat,l.dishId);
      const unit=unitPrice(cat,l.dishId,l.extras,l.variant);
      const variantLabel=l.variant?(d.variants||[]).find(v=>v.id===l.variant)?.label||'':'';
      return {...l,name:d.name,image:d.image,extraLabels:l.extras.map(id=>ex.find(x=>x.id===id)?.label).filter(Boolean),
        variantLabel,unit,total:round2(unit*l.qty)};
    }).filter(Boolean);
    const subtotal=round2(lines.reduce((s,l)=>s+l.total,0));
    const count=lines.reduce((s,l)=>s+l.qty,0);
    const g=c.goal;
    const rest=round2(Math.max(0,g.amount-subtotal));
    const reached=g.enabled&&g.amount>0&&subtotal>=g.amount;
    const goal={enabled:g.enabled&&g.amount>0,amount:g.amount,rest,reached,
      progress:g.amount>0?Math.min(1,subtotal/g.amount):0,
      text:g.enabled&&g.amount>0?fill(reached?g.reached:g.pending,{rest:format(rest,c),reward:g.reward,amount:format(g.amount,c)}):''};
    return {lines,count,subtotal,goal};
  }

  /* ---------- salida ---------- */
  /* FS07 · `adjust` (opcional): {lines:[[etiqueta,céntimos]], totalLabel, totalMinor, note} → desglose tras el subtotal */
  function orderText(t,cfg,{name='',note='',ref='',adjust=null}={}){
    const c=cfg&&cfg.labels?cfg:normalize(cfg);
    const out=[c.output.whatsapp.intro,''];
    t.lines.forEach(l=>{
      out.push(`${l.qty} × ${l.name}${l.variantLabel?` (${l.variantLabel})`:''} — ${format(l.total,c)}`);
      if(l.extraLabels.length)out.push(`   + ${l.extraLabels.join(', ')}`);
      if(l.note)out.push(`   · ${l.note}`);
    });
    out.push('',`${c.labels.total}: ${format(t.subtotal,c)}`);
    if(adjust&&Array.isArray(adjust.lines)){
      adjust.lines.forEach(([label,minor])=>out.push(`${text(label)}: ${format(minor/100,c)}`));
      if(adjust.totalLabel)out.push(`${text(adjust.totalLabel)}: ${format(adjust.totalMinor/100,c)}`);
      if(text(adjust.note))out.push(text(adjust.note));
    }
    if(t.goal.reached)out.push(t.goal.text);
    if(text(name))out.push(`${c.labels.name.replace(/\s*\(.*\)$/,'')}: ${text(name)}`);
    if(text(note))out.push(`${c.labels.note.replace(/\s*\(.*\)$/,'')}: ${text(note)}`);
    if(text(ref))out.push(`Ref.: ${text(ref)}`);
    return out.join('\n');
  }
  const phoneDigits=v=>text(v).replace(/[^0-9]/g,'');
  const validPhone=v=>/^\d{8,15}$/.test(phoneDigits(v));
  function whatsappUrl(phone,message){
    if(!validPhone(phone))return '';
    return `https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(message)}`;
  }
  function validLink(url){
    try{const u=new URL(text(url));return u.protocol==='https:'?u.href:''}catch{return ''}
  }
  /* referencia corta y legible para el pedido de prueba */
  const reference=(now=Date.now())=>`P-${(now%1679616).toString(36).toUpperCase().padStart(4,'0')}`;

  /* lista guardada → extras crudos de un plato, y la lista con ese plato sustituido */
  const rawDishExtras=(src,id)=>(Array.isArray(src)?src.find(e=>e?.dishId===id)?.extras:src?.[id])||[];
  function withDishExtras(src,id,extras){
    const list=Array.isArray(src)?src.filter(e=>e?.dishId!==id):Object.entries(src&&typeof src==='object'?src:{}).filter(([k])=>k!==id).map(([dishId,ex])=>({dishId,extras:ex}));
    return [...list,{dishId:id,extras}];
  }
  /* lo mismo para las variantes: una lista vacía quita el plato de la lista */
  const rawDishVariants=(src,id)=>(Array.isArray(src)?src.find(e=>e?.dishId===id)?.options:src?.[id])||[];
  function withDishVariants(src,id,options){
    const list=Array.isArray(src)?src.filter(e=>e?.dishId!==id):Object.entries(src&&typeof src==='object'?src:{}).filter(([k])=>k!==id).map(([dishId,o])=>({dishId,options:o}));
    return Array.isArray(options)&&options.length?[...list,{dishId:id,options}]:list;
  }

  const api=Object.freeze({rawDishExtras,withDishExtras,rawDishVariants,withDishVariants,variantsFor,variantOf,DEFAULTS,MODES,parsePrice,format,normalize,catalog,extrasFor,lineKey,add,setQty,remove,NOTE_MAX,lineNote,setNote,canAdd,registerLineType,lineType,consumes,
    sanitize,unitPrice,totals,orderText,phoneDigits,validPhone,whatsappUrl,validLink,reference,fill,
    dayKey,inBag,batchLeft,batchInfo,clampBag,addSold,withBatchUnits,withUnavailable,
    DRINK_PREFIX,SERVINGS,drinkId,isDrink,drinks});
  if(typeof window!=='undefined')window.RestaurantOrderModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
