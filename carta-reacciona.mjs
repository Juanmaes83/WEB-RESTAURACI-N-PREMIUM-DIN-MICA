/* La carta que reacciona (C31, 30/12/2026) · lo que se acaba deja de poderse pedir sin recargar, y la ficha ofrece otro plato.
   · Un solo sitio para los agotados: `modules.order.unavailable`, el de siempre. Aquí no hay otra lista.
   · La web abierta pregunta cada 45 s, y solo si se está mirando. Si algo cambia, cambia ese dato: no se vuelve a pintar la página.
   · El plato de recambio lo elige el local (`modules.order.sustitutos`: [{dishId,por}], por '' = ninguno). Si no ha elegido, uno de la misma categoría.
     Si el plato no tiene categoría escrita no se propone nada: no se adivina.
   · Precio y alérgenos, los de la carta. Si no hay alérgenos escritos, se dice que se pregunte.
   DORMIDO (CARTA_REACCIONA_TEST). Ver docs/CARTA-QUE-REACCIONA.md */
const W=typeof window==='undefined'?null:window,D=W?.document;
const txt=v=>String(v??'').replace(/\s+/g,' ').trim(),fam=v=>txt(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export const CADA=45000,MINIMO=10000;

/* ───────── las reglas, sin página ───────── */
export function sustituto(id,{platos=[],elegidos=[],sePide=()=>true,precio=()=>null}={}){
  const vale=d=>d&&d.id!==id&&d.enabled!==false&&sePide(d.id),e=(Array.isArray(elegidos)?elegidos:[]).find(x=>x?.dishId===id);
  if(e){if(!e.por)return null;const d=platos.find(x=>x?.id===e.por);if(vale(d))return d}
  const este=platos.find(d=>d?.id===id),f=fam(este?.category);if(!f)return null;
  const p=precio(id),lejos=d=>{const q=precio(d.id);return p==null||q==null?Infinity:Math.abs(q-p)};
  return platos.filter(d=>vale(d)&&fam(d.category)===f).map((d,i)=>({d,i,l:lejos(d)})).sort((a,b)=>a.l===b.l?a.i-b.i:a.l-b.l)[0]?.d||null;
}
export const conSustituto=(lista,id,por)=>[...(Array.isArray(lista)?lista:[]).filter(x=>x?.dishId&&x.dishId!==id),...(por===null?[]:[{dishId:id,por}])];
export const limpia=v=>[...new Set((Array.isArray(v)?v:[]).filter(x=>typeof x==='string'&&x&&x.length<=160))].slice(0,600);

/* ───────── la web abierta ───────── */
const CSS=`.rea{box-sizing:border-box;margin:14px 0 0;padding:14px;border:1px solid currentColor;border-radius:14px;font:500 16px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:normal;text-transform:none;text-align:left}
[data-order-block]:has(>.rea)>.ord-reason{display:none}.rea *{box-sizing:border-box}.rea p{margin:0;font:inherit;color:inherit;opacity:1;max-width:none}.rea .rea-t{font-weight:650}.rea-f{display:flex;gap:12px;align-items:center;margin:10px 0}.rea-f img{flex:none;width:72px;height:72px;object-fit:cover;border-radius:10px}.rea-f>div{min-width:0;overflow-wrap:anywhere}
.rea .rea-n{font-weight:650;font-size:18px}.rea-b{display:flex;flex-wrap:wrap;gap:8px}.rea button,.rea-av button{font:650 16px/1.2 system-ui,sans-serif;letter-spacing:normal;text-transform:none;min-height:48px;padding:10px 16px;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;cursor:pointer}
.rea-av{position:fixed;z-index:2147483000;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));max-width:520px;margin:0 auto;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 16px;border-radius:14px;background:#fffdf7;color:#171612;border:1px solid #171612;font:500 16px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}.rea-av[hidden]{display:none}.rea-av p{flex:1 1 200px;margin:0;overflow-wrap:anywhere;color:inherit}
.rea button:focus-visible,.rea-av button:focus-visible{outline:3px solid currentColor;outline-offset:3px}`;
export function arranca(){
  const I=W.RestaurantIdiomas,t=(s,v)=>I.t(s,v),C=()=>W.RestaurantStudioConfig,O=()=>W.RestaurantOrder;
  I.add({'Se ha acabado por hoy. ¿Y este?':'Sold out for today. How about this one?','Añadir':'Add','Ver el plato':'See the dish','Alérgenos: {a}':'Allergens: {a}','Alérgenos: pregúntanos':'Allergens: please ask us','Añadido a tu pedido.':'Added to your order.','{a} se acaba de agotar. Ya no está en tu pedido.':'{a} has just sold out. It is no longer in your order.','{a} se acaban de agotar. Ya no están en tu pedido.':'{a} have just sold out. They are no longer in your order.','Entendido':'Got it','y':'and'});
  if(!D.getElementById('rea-css'))D.head.append(Object.assign(D.createElement('style'),{id:'rea-css',textContent:CSS}));
  const h=(tag,cls,s)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(s)n.textContent=s;return n},boton=(s,k,f)=>{const b=h('button','',t(s));b.type='button';b.dataset.rea=k;b.onclick=f;return b};
  const platos=()=>C()?.get?.('dishes')||[],dicho=(d,k)=>txt(C()?.get?.('i18n')?.[I.lang()]?.dishes?.[d.id]?.[k])||txt(d[k]);
  const M=W.RestaurantOrderModel,cfg=()=>M.normalize(C()?.get?.('modules.order')||{}),catalogo=()=>M.catalog(platos(),cfg(),[]);
  const otro=id=>{const cat=catalogo();return sustituto(id,{platos:platos(),elegidos:C()?.get?.('modules.order.sustitutos'),sePide:x=>O()?.orderable?.(x)===true&&O()?.batch?.(x)?.soldOut!==true,precio:x=>cat.get(x)?.price??null})};

  /* la ficha del plato agotado. Si el pedido vacía su bloque y nada ha cambiado, vuelve la misma caja, con su aviso */
  const cajas=new WeakMap();
  function ficha(){
    for(const b of D.querySelectorAll('[data-order-block]')){
      const id=b.dataset.dish,no=!b.hidden&&(b.querySelector('[data-order-reason=unavailable]')||b.dataset.orderSoldOut==='1'),d=no?otro(id):null,ya=b.querySelector('.rea'),x=d&&catalogo().get(d.id),marca=d?JSON.stringify([id,d.id,I.lang(),dicho(d,'name'),dicho(d,'allergens'),x?.image,x?.price,x?.variants,cfg().currency]):'',de=cajas.get(b);
      if(ya&&de?.marca===marca)continue;ya?.remove();if(!d)continue;if(de?.marca===marca){b.append(de.caja);continue}
      const caja=h('div','rea'),fila=h('div','rea-f'),dato=h('div'),al=dicho(d,'allergens'),dice=h('p','rea-di');caja.dataset.por=d.id;dice.setAttribute('role','status');
      if(x?.image){const i=h('img');i.alt='';i.src=x.image;fila.append(i)}
      dato.append(h('p','rea-n',dicho(d,'name')),h('p','',x?.variants?.length?x.variants.map(v=>`${v.label} ${M.format(v.price,cfg())}`).join(' · '):M.format(x.price,cfg())),h('p','',al?t('Alérgenos: {a}',{a:al}):t('Alérgenos: pregúntanos')));fila.append(dato);
      const bs=h('div','rea-b');
      /* con tamaños que elegir se manda a la ficha: aquí no se elige por el cliente */
      if(!x?.variants?.length)bs.append(boton('Añadir','anadir',()=>{if(O().add(d.id))dice.textContent=t('Añadido a tu pedido.')}));
      bs.append(boton('Ver el plato','ver',()=>{W.RestaurantProductDetail?.close?.();setTimeout(()=>W.RestaurantProductDetail?.open?.(d.id),350)}));
      caja.append(h('p','rea-t',t('Se ha acabado por hoy. ¿Y este?')),fila,bs,dice);cajas.set(b,{marca,caja});b.append(caja);
    }
  }
  let pide=0;const ya=()=>{try{ficha()}catch(e){console.error('[reacciona]',e)}},pronto=()=>{if(!pide)pide=setTimeout(()=>{pide=0;ya()},16)};
  new MutationObserver(l=>{if(l.some(m=>{const e=m.target;return e.closest?.('[data-order-block]')||[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches('[data-order-block]')||n.querySelector('[data-order-block]')))}))ya()}).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-order-sold-out']});
  D.addEventListener('restaurant:config-applied',pronto);W.addEventListener('restaurant:batch-change',pronto);W.addEventListener('restaurant:order-ready',pronto);I.onChange(pronto);pronto();

  /* lo que estaba en el pedido y se acaba, se dice: nadie descubre en la puerta que falta un plato */
  let aviso=null;
  function avisa(nombres){
    if(!aviso){aviso=h('div','rea-av');aviso.append(h('p'),boton('Entendido','vale',()=>{aviso.hidden=true}));aviso.firstChild.setAttribute('role','status');D.body.append(aviso)}
    aviso.hidden=false;aviso.lastChild.textContent=t('Entendido');const s=nombres.length>1?nombres.slice(0,-1).join(', ')+' '+t('y')+' '+nombres.at(-1):nombres[0];
    aviso.firstChild.textContent='';setTimeout(()=>{aviso.firstChild.textContent=t(nombres.length>1?'{a} se acaban de agotar. Ya no están en tu pedido.':'{a} se acaba de agotar. Ya no está en tu pedido.',{a:s})},30);
  }
  function aplica(lista){
    const o=C()?.get?.('modules.order');if(!o||typeof o!=='object')return false;
    const nueva=limpia(lista),antes=limpia(o.unavailable);if(nueva.length===antes.length&&nueva.every(x=>antes.includes(x)))return false;
    const fuera=new Set(nueva.filter(x=>!antes.includes(x))),caen=[...new Set((O()?.state?.().lines||[]).filter(l=>fuera.has(l.dishId)).map(l=>l.dishId))],cat=M.catalog(platos(),cfg(),M.drinks(C().get('modules.cellar')));
    /* se cambia el dato en su sitio y se avisa con la señal de siempre. Con set() la web se pintaría entera y la portada parpadearía */
    o.unavailable=nueva;D.dispatchEvent(new CustomEvent('restaurant:config-applied'));
    if(caen.length)avisa(caen.map(id=>{const d=platos().find(x=>x.id===id);return d?dicho(d,'name'):cat.get(id)?.name||id}));
    return true;
  }
  /* ───────── preguntar, con cuidado: solo a la vista, una a la vez, y más despacio si falla ───────── */
  let reloj=0,ultima=Date.now(),fallos=0,yendo=false,fin=false;
  const sitio=()=>{try{return new URLSearchParams(location.search).get('restaurantSite')||''}catch{return ''}};
  async function pregunta(){
    clearTimeout(reloj);if(fin||yendo)return;if(D.hidden){return}
    yendo=true;ultima=Date.now();
    try{const r=await fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:D.documentElement.dataset.restaurantId||sitio(),action:'agotados'})});
      if(r.status===404||r.status===422){fin=true;return}
      const d=r.ok?await r.json():null;if(d?.ok!==true||!Array.isArray(d.agotados))throw new Error('agotados');fallos=0;aplica(d.agotados);
    }catch{fallos++}finally{yendo=false;if(!fin)reloj=/* un tropiezo suelto se repite pronto: si no, un plato agotado seguiría a la venta minuto y medio más */setTimeout(pregunta,fallos===1?MINIMO:CADA*Math.min(8,2**Math.max(0,fallos-1)))}
  }
  function vigila(){
    if(vigila.ya)return;vigila.ya=true;reloj=setTimeout(pregunta,CADA);
    D.addEventListener('visibilitychange',()=>{clearTimeout(reloj);if(D.hidden)return;if(Date.now()-ultima>=MINIMO)pregunta();else reloj=setTimeout(pregunta,CADA)});
  }
  return {aplica,vigila,pregunta,otro};
}
if(D){const r=arranca();W.RestaurantReacciona=Object.freeze(r);if(D.documentElement.dataset.reacciona==='on'&&D.documentElement.dataset.restaurantId)r.vigila();D.documentElement.dataset.cartaReacciona='lista'}
