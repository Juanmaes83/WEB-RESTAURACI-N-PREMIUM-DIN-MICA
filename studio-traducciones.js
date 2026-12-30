/* Traducción pendiente (C13, 30/12/2026) · en el Studio, qué textos se han cambiado en español y siguen con el inglés de antes, con el de la plantilla o sin él.
   · Junto a cada inglés se guarda una huella del español al que traducía (`traducciones.en`). Si el español cambia, deja de coincidir: está pendiente.
   · Nunca borra ni traduce nada: lo escribe el restaurante, o dice que el de ahora le vale. Un texto sin inglés se ve en español.
   · Guarda con RestaurantStudioConfig (autoguardado incluido). DORMIDO: TRADUCCIONES_TEST. Ver docs/TRADUCCION-PENDIENTE.md */
(function(root,make){const M=make();if(typeof module==='object'&&module.exports)module.exports=M;else if(!root.RestaurantTraducciones){root.RestaurantTraducciones=M;M.monta(root)}})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const TEXTOS=[['hero','Portada',{kicker:'Línea pequeña de arriba',line1:'Título, primera línea',line2:'Título, segunda línea',body:'Texto',cta:'Botón'}],
    ['philosophy','Filosofía',{title:'Título',body1:'Primer texto',body2:'Segundo texto'}],['origin','Origen',{title:'Título',body:'Texto',caption:'Pie de foto'}],
    ['atmosphere','La sala',{title:'Título',body:'Texto',caption:'Pie de foto',cta:'Botón'}],['chef','La cocina',{title:'Título',quote:'Frase'}],
    ['visit','Visita',{kicker:'Línea pequeña de arriba',title:'Título',cta:'Botón',service:'Horario'}]];
  const PLATO={name:'Nombre',meta:'Procedencia',short:'Descripción corta',story:'Historia',elaboration:'Elaboración',ingredients:'Ingredientes',allergens:'Alérgenos',origin:'Origen',technique:'Técnica',pairing:'Maridaje',note:'Nota del chef'};
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},txt=v=>typeof v==='string'?v.trim():'';
  /* FNV-1a de 32 bits: basta para saber si un texto es el mismo, y no guarda el texto otra vez */
  const huella=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
  /* cada texto con sus dos idiomas, como los elige la web: la copia en español y, si no hay, el texto del proyecto */
  function lista(c){
    const i=obj(c?.i18n),es=obj(i.es),en=obj(i.en),out=[];
    for(const [s,donde,campos] of TEXTOS)for(const [k,que] of Object.entries(campos))out.push({ruta:`${s}.${k}`,donde,que,es:txt(obj(es[s])[k])||txt(obj(c?.[s])[k]),en:txt(obj(en[s])[k])});
    for(const d of Array.isArray(c?.dishes)?c.dishes:[]){if(!d?.id||d.enabled===false)continue;const e=obj(obj(es.dishes)[d.id]),n=obj(obj(en.dishes)[d.id]);
      for(const [k,que] of Object.entries(PLATO))out.push({ruta:`dishes.${d.id}.${k}`,plato:txt(e.name)||txt(d.name),que,es:txt(e[k])||txt(d[k]),en:txt(n[k])})}
    return out;
  }
  /* por qué está pendiente: 'cambio' (el español ya no es el que se tradujo), 'plantilla' (el inglés es el de la muestra) o 'falta' (no hay). '' si está bien */
  function motivo(x,sellos,muestra){
    if(!/\p{L}/u.test(x.es))return '';const sello=obj(sellos)[x.ruta];
    if(sello===huella(x.es))return '';
    if(!x.en)return 'falta';if(x.en===x.es)return '';if(sello)return 'cambio';
    const m=muestra?.get(x.ruta);return m&&m.en&&m.en===x.en&&m.es!==x.es?'plantilla':'';
  }
  const mapa=c=>new Map(lista(c).map(x=>[x.ruta,x]));
  const pendientes=(c,plantilla)=>{const m=mapa(plantilla),s=obj(obj(c?.traducciones).en);return lista(c).map(x=>({...x,motivo:motivo(x,s,m)})).filter(x=>x.motivo)};
  /* a qué español corresponde cada inglés visto en esta sesión. Por texto inglés: así deshacer lo deja como estaba */
  function memoria(c){
    let marcas={};const vistos=new Map(),antes=new Map(),clave=x=>x.ruta+'\n'+x.en;
    const mira=c=>{const sellos=obj(obj(c?.traducciones).en),nuevos={};
      for(const x of lista(c)){const s=sellos[x.ruta],h=huella(x.es);
        if(x.en){const k=clave(x);if(!vistos.has(k))vistos.set(k,s&&s!==marcas[x.ruta]?s:h);const o=vistos.get(k);if(o!==h?s!==o:s&&s!==o)nuevos[x.ruta]=o}
        else if(antes.get(x.ruta)&&s===h)nuevos[x.ruta]='';           /* se ha vaciado el inglés: vuelve a faltar */
        }
      antes.clear();for(const x of lista(c))antes.set(x.ruta,x.en);marcas={...sellos,...nuevos};return nuevos};
    return {mira,vale:x=>{if(x.en)vistos.set(clave(x),huella(x.es))},empieza:()=>mira(c)};
  }

  function monta(root){
    const doc=root.document,I=root.RestaurantIdiomas,C=()=>root.RestaurantStudioConfig;if(!doc||!I)return;const t=I.t;
    I.add({'Por traducir':'To translate','Tu web se lee en español y en inglés. Aquí sale lo que has cambiado en español y aún no tiene su inglés al día.':'Your website is read in Spanish and in English. Here is what you have changed in Spanish that does not have up-to-date English yet.',
      'Todo lo que has escrito tiene su inglés.':'Everything you have written has its English.','{n} textos pendientes':'{n} texts to do','1 texto pendiente':'1 text to do',
      'Has cambiado el español. El inglés es el de antes.':'You have changed the Spanish. The English is the old one.','El inglés es el de la muestra, no el tuyo.':'The English is from the sample, not yours.','No tiene inglés. Se ve en español.':'It has no English. It is shown in Spanish.',
      'En español':'In Spanish','En inglés':'In English','Guardar el inglés':'Save the English','Este inglés me vale':'This English is fine','Dejarlo en español':'Leave it in Spanish','Ver más ({n})':'See more ({n})','Escribe primero el inglés.':'Write the English first.','Guardado.':'Saved.',
      'El inglés de este texto está pendiente.':'The English for this text is pending.','El inglés de este plato está pendiente.':'The English for this dish is pending.','Traducir ahora':'Translate now',
      'Los alérgenos importan: revísalos con alguien que sepa inglés.':'Allergens matter: check them with someone who knows English.',
      'Portada':'Front page','Filosofía':'Philosophy','Origen':'Origin','La sala':'The room','La cocina':'The kitchen','Visita':'Visit','Línea pequeña de arriba':'Small line above','Título, primera línea':'Title, first line','Título, segunda línea':'Title, second line','Texto':'Text','Botón':'Button','Título':'Title','Primer texto':'First text','Segundo texto':'Second text','Pie de foto':'Photo caption','Frase':'Quote','Horario':'Opening hours',
      'Nombre':'Name','Procedencia':'Provenance','Descripción corta':'Short description','Historia':'Story','Elaboración':'Preparation','Ingredientes':'Ingredients','Alérgenos':'Allergens','Técnica':'Technique','Maridaje':'Pairing','Nota del chef':"Chef's note"});
    const el=(q,c,x)=>{const n=doc.createElement(q);if(c)n.className=c;if(x!=null)n.textContent=x;return n},boton=(x,f,c='')=>{const b=el('button','trp-btn '+c,x);b.type='button';b.addEventListener('click',f);return b};
    const MOTIVO={cambio:'Has cambiado el español. El inglés es el de antes.',plantilla:'El inglés es el de la muestra, no el tuyo.',falta:'No tiene inglés. Se ve en español.'};
    const css=el('style');css.textContent=`#studio :is(.trp,.trp-aviso){font:16px/1.45 system-ui;color:#17140f;letter-spacing:0;text-transform:none}#studio .trp{margin:0 0 28px;padding:18px;border:1px solid #17140f;background:#fff}#studio .trp h4{font:600 19px/1.2 system-ui;margin:0 0 6px}#studio .trp p{margin:0 0 10px;font:16px/1.45 system-ui;max-width:62ch;color:inherit}
#studio .trp ul{list-style:none;margin:12px 0 0;padding:0}#studio .trp li{padding:16px 0;border-top:1px solid rgba(23,20,15,.25)}#studio .trp strong{display:block;font:600 16px/1.3 system-ui}#studio .trp blockquote{margin:0 0 10px;padding:0 0 0 12px;border-left:3px solid #17140f;font:16px/1.45 system-ui;overflow-wrap:anywhere;white-space:pre-line}
#studio .trp label{display:block;margin:0 0 10px;font:600 16px/1.3 system-ui;letter-spacing:0;text-transform:none;color:inherit}#studio .trp textarea{display:block;box-sizing:border-box;width:100%;min-height:64px;margin:4px 0 0;padding:10px;border:1px solid #17140f;border-radius:0;background:#fff;color:#17140f;font:16px/1.4 system-ui;resize:vertical}
#studio .trp-fila{display:flex;flex-wrap:wrap;gap:8px}#studio .trp-btn{min-height:44px;padding:8px 14px;border:1px solid #17140f;border-radius:0;background:#fff;color:#17140f;font:600 16px/1.2 system-ui;letter-spacing:0;text-transform:none;cursor:pointer}#studio .trp-btn.si{background:#17140f;color:#fff}#studio :is(.trp-btn,.trp textarea,.trp h4):focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
#studio .trp-aviso{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;grid-column:1/-1;margin:8px 0 14px;padding:10px 12px;border-left:3px solid #17140f;background:#fff}`;doc.head.append(css);
    const borradores=new Map();let mem=null,firma='',cuantos=5,anteriores=new Set(),caja=null,aviso=null,dicho=null;
    const muestra=()=>root.RestaurantDefaults,quien=x=>`${x.plato||t(x.donde)} · ${t(x.que)}`;
    const sella=o=>{const s={...obj(obj(C().get('traducciones')).en)};for(const [k,v] of Object.entries(o))if(v)s[k]=v;else delete s[k];return s};
    const escribe=(x,en)=>{const y={...x,en};mem.vale(y);C().patch({...(en!==x.en?{['i18n.en.'+x.ruta]:en}:{}),'traducciones.en':sella({[x.ruta]:huella(x.es)})},{immediate:true,history:en!==x.en})};
    function hecho(i){borradores.delete(i);pinta(true);dicho.textContent=t('Guardado.');(caja.querySelector('li textarea')||caja.querySelector('h4')).focus({preventScroll:true})}
    function fila(x,n){
      const li=el('li'),p=el('p','',t(MOTIVO[x.motivo])),q=el('blockquote','',x.es),l=el('label','',t('En inglés')),a=el('textarea');q.lang='es';a.lang='en';a.id='trp-'+n;a.value=borradores.get(x.ruta)??(x.motivo==='falta'?'':x.en);a.rows=x.es.length>90?4:2;li.dataset.ruta=x.ruta;
      a.setAttribute('aria-label',`${t('En inglés')} · ${quien(x)}`);a.addEventListener('input',()=>borradores.set(x.ruta,a.value));l.append(a);
      const guarda=boton(t('Guardar el inglés'),()=>{const v=a.value.trim();if(!v){dicho.textContent=t('Escribe primero el inglés.');a.focus();return}escribe(x,v);hecho(x.ruta)},'si');
      li.append(el('strong','',quien(x)),p,q,l);if(x.ruta.endsWith('.allergens'))li.append(el('p','',t('Los alérgenos importan: revísalos con alguien que sepa inglés.')));
      const f=el('div','trp-fila');f.append(guarda,boton(t(x.motivo==='falta'?'Dejarlo en español':'Este inglés me vale'),()=>{escribe(x,x.en);hecho(x.ruta)}));li.append(f);return li;
    }
    function pinta(fuerza){
      const panel=doc.querySelector('#studio .studio-panel[data-panel="class6"]');if(!panel||!C())return;
      const ps=pendientes(C().snapshot(),muestra()),f=JSON.stringify([I.lang(),cuantos,ps]);if(!fuerza&&f===firma&&caja?.isConnected)return ps;firma=f;
      if(!caja){caja=el('section','trp');caja.setAttribute('aria-labelledby','trp-t');dicho=el('p');dicho.setAttribute('role','status')}
      if(!caja.isConnected){const intro=panel.querySelector('.panel-intro');intro?intro.after(caja):panel.prepend(caja)}
      const h=el('h4','',t('Por traducir')),ul=el('ul');h.id='trp-t';h.tabIndex=-1;dicho.textContent='';
      const foco=doc.activeElement?.closest?.('.trp li')?.dataset.ruta,sel=foco&&doc.activeElement.selectionStart;
      ps.slice(0,cuantos).forEach((x,n)=>ul.append(fila(x,n)));
      caja.replaceChildren(h,el('p','',t('Tu web se lee en español y en inglés. Aquí sale lo que has cambiado en español y aún no tiene su inglés al día.')),el('p','trp-n',ps.length?ps.length===1?t('1 texto pendiente'):t('{n} textos pendientes',{n:ps.length}):t('Todo lo que has escrito tiene su inglés.')),dicho,...(ps.length?[ul]:[]),
        ...(ps.length>cuantos?[boton(t('Ver más ({n})',{n:ps.length-cuantos}),()=>{const de=cuantos;cuantos+=10;pinta(true);caja.querySelectorAll('li textarea')[de]?.focus()})]:[]));
      if(foco){const a=[...caja.querySelectorAll('li')].find(l=>l.dataset.ruta===foco)?.querySelector('textarea');if(a){a.focus({preventScroll:true});if(Number.isInteger(sel))a.setSelectionRange(sel,sel)}}
      return ps;
    }
    const va=()=>{const b=doc.querySelector('#studio .studio-nav [data-panel="class6"]');b?.click();pinta(true);const h=caja?.querySelector('h4');h?.scrollIntoView({block:'start'});h?.focus({preventScroll:true})};
    /* al cambiar un texto en otra sección, se dice ahí mismo y sin mover el foco */
    function avisa(ps){
      const ahora=new Set(ps.map(x=>x.ruta)),nuevos=ps.filter(x=>!anteriores.has(x.ruta));anteriores=ahora;
      if(aviso&&!aviso.rutas.some(r=>ahora.has(r))){aviso.remove();aviso=null}
      const a=doc.activeElement,panel=a?.closest?.('#studio .studio-panel');if(!nuevos.length||!panel||panel.dataset.panel==='class6')return;
      aviso?.remove();aviso=el('div','trp-aviso');aviso.rutas=nuevos.map(x=>x.ruta);const s=el('span','',t(nuevos[0].plato?'El inglés de este plato está pendiente.':'El inglés de este texto está pendiente.'));s.setAttribute('role','status');
      aviso.append(s,boton(t('Traducir ahora'),va));(a.closest('label')||a).after(aviso);
    }
    function mira(){
      if(!C())return;const o=mem.mira(C().snapshot());
      if(Object.keys(o).length){C().patch({'traducciones.en':sella(o)},{history:false});return}     /* vuelve a entrar aquí, ya sellado */
      const ps=pinta()||[];avisa(ps);
    }
    const cargado=()=>C()&&!/^Cargando/.test(doc.getElementById('studio-status')?.textContent||'');
    (function empieza(n){if(!cargado()){if(n<200)root.setTimeout(empieza,50,n+1);return}
      mem=memoria(C().snapshot());mem.empieza();anteriores=new Set((pinta(true)||[]).map(x=>x.ruta));
      doc.addEventListener('restaurant:config-applied',mira);I.onChange(()=>{aviso?.remove();aviso=null;pinta(true)});doc.documentElement.dataset.traducciones='listo'})(0);
  }
  return {huella,lista,pendientes,memoria,monta};
});
