/* Release E Studio extension. Uses the existing SEO · GEO → Intelligence surface. */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const api=()=>window.RestaurantStudioConfig,mod=()=>window.RubikSEOGeoReleaseE;
 const clone=x=>JSON.parse(JSON.stringify(x||{}));
 function field(parent,label,name,{type='text',placeholder=''}={}){const w=el('label','seo-field',label),i=el('input');i.type=type;i.name=name;i.placeholder=placeholder;w.append(i);parent.append(w);return i;}
 function select(parent,label,name,options){const w=el('label','seo-field',label),i=el('select');i.name=name;for(const [v,t] of options){const o=el('option','',t);o.value=v;i.append(o);}w.append(i);parent.append(w);return i;}
 function note(text){return el('small','seo-help',text);}
 function authority(){return mod()?.normalizeState(api()?.get?.('seo.authority'))||mod()?.defaults?.();}
 function persist(next){api()?.set?.('seo.authority',next);}
 function card(title,status,text){const a=el('article','release-e-card'),h=el('div','release-e-card-head');h.append(el('strong','',title),el('span','seo-status-badge',status));a.append(h,note(text));return a;}
 function form(title,description,build,save){const d=el('details','release-e-form');d.open=false;d.append(el('summary','',title),note(description));const body=el('div','release-e-form-body');build(body);body.append(el('div','release-e-actions'));const btn=el('button','studio-secondary','Guardar evidencia');btn.type='button';btn.onclick=()=>{save(body);d.open=false;};body.lastChild.append(btn);d.append(body);return d;}
 function render(){
   const host=$('[data-seo-intelligence]');if(!host||!mod()||!api())return;
   host.querySelector('[data-release-e-panel]')?.remove();
   const state=authority(),box=el('section','release-e-panel');box.dataset.releaseEPanel='';
   const style=el('style');style.textContent=`
    [data-release-e-panel]{border-top:1px solid rgba(20,20,20,.16);margin-top:18px;padding-top:16px;display:grid;gap:12px}
    [data-release-e-panel] .release-e-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    [data-release-e-panel] .release-e-card{border:1px solid rgba(20,20,20,.14);padding:11px;display:grid;gap:7px;background:rgba(255,255,255,.28)}
    [data-release-e-panel] .release-e-card-head{display:flex;justify-content:space-between;gap:8px;align-items:center}
    [data-release-e-panel] .release-e-form{border:1px solid rgba(20,20,20,.14);padding:10px}
    [data-release-e-panel] .release-e-form summary{cursor:pointer;font-weight:600}
    [data-release-e-panel] .release-e-form-body{display:grid;gap:8px;margin-top:10px}
    [data-release-e-panel] .release-e-actions{display:flex;justify-content:flex-end}
    @media(max-width:620px){[data-release-e-panel] .release-e-grid{grid-template-columns:1fr}}
   `;box.append(style,el('h4','', 'Release E · Authority, Citations & Indexation'),note('Evidencia trazable dentro de la Intelligence existente. Sin conexión no se muestran métricas cero ni se infiere indexación.'));
   const integrations=api().get?.('seo.integrations')||{},crawler=api().get?.('seo.geo.crawlerAccess')||{};
   const grid=el('div','release-e-grid');
   grid.append(card('Search Console',integrations.searchConsole?.status||'NOT_CONNECTED','OAuth/backend server-side pendiente.'),card('Bing Webmaster',state.indexation.providers.bingWebmaster?.status||'NOT_CONNECTED','No se consulta sin conexión autorizada.'),card('IndexNow',state.indexation.providers.indexNow?.status||'NOT_CONNECTED','Una aceptación HTTP sólo significa PENDING, no indexado.'),card('Crawlers / robots',Object.keys(crawler).length?'MEASURED':'NOT_MEASURED','OAI-SearchBot y robots son señales de acceso, no garantía de citación.'));
   box.append(grid);
   const summary=mod().summarize({seo:{authority:state}});
   box.append(note(`Presencia ${summary.presenceCount} · menciones ${summary.mentionCount} · observaciones AI ${summary.citationCount} · evidencia medida ${summary.measuredEvidence}`));
   box.append(form('Registrar presencia externa','Perfil, mapa o directorio verificado manualmente; no se realiza scraping.',body=>{field(body,'Proveedor','provider',{placeholder:'Google Business Profile'});field(body,'Vertical','vertical',{placeholder:'restaurant'});field(body,'URL del perfil','profileUrl',{type:'url'});select(body,'Estado','status',[['DISCOVERED','DISCOVERED'],['INDEXED','INDEXED'],['UNKNOWN','UNKNOWN']]);select(body,'Entity match','entityMatch',[['VERIFIED','VERIFIED'],['AMBIGUOUS','AMBIGUOUS'],['UNKNOWN','UNKNOWN']});field(body,'Fuente','sourceUrl',{type:'url'});},body=>{const f=n=>body.querySelector(`[name="${n}"]`)?.value||'';const next=mod().record(authority(),'presence',{provider:f('provider'),vertical:f('vertical'),profileUrl:f('profileUrl'),status:f('status'),entityMatch:f('entityMatch'),provenance:{provider:f('provider'),sourceType:'PROFILE',sourceUrl:f('sourceUrl'),status:'MEASURED'}});persist(next);}),form('Registrar mención o reputación','Se guarda la fuente y el tipo; el sentimiento permanece NOT_MEASURED.',body=>{select(body,'Tipo','kind',[['REVIEW','REVIEW'],['MENTION','MENTION'],['PRESS','PRESS'],['PROFILE','PROFILE'],['CITATION','CITATION']]);field(body,'Proveedor','provider',{placeholder:'Fuente real'});field(body,'Título','title');field(body,'URL fuente','sourceUrl',{type:'url'});select(body,'Estado','status',[['DISCOVERED','DISCOVERED'],['UNKNOWN','UNKNOWN']]);},body=>{const f=n=>body.querySelector(`[name="${n}"]`)?.value||'';const next=mod().record(authority(),'mention',{kind:f('kind'),provider:f('provider'),title:f('title'),sourceUrl:f('sourceUrl'),status:f('status'),provenance:{provider:f('provider'),sourceType:f('kind')==='REVIEW'?'REVIEW':'MANUAL',sourceUrl:f('sourceUrl'),status:'MEASURED'}});persist(next);}),form('Registrar observación de citación AI','Una observación puntual no equivale a ranking universal ni a presencia permanente.',body=>{field(body,'Query','query',{placeholder:'consulta exacta'});field(body,'Proveedor','provider',{placeholder:'ChatGPT Search / Google AI'});field(body,'Modelo','model',{placeholder:'si se conoce'});field(body,'URL citada','sourceUrl',{type:'url'});select(body,'Sujeto','subject',[['own','Proyecto propio'],['competitor','Competidor']]);select(body,'Resultado','result',[['mentioned','Mencionado'],['cited','Citado'],['none','No observado']]);},body=>{const f=n=>body.querySelector(`[name="${n}"]`)?.value||'';const result=f('result'),next=mod().record(authority(),'citation',{query:f('query'),provider:f('provider'),model:f('model'),sourceUrl:f('sourceUrl'),subject:f('subject'),mentioned:result==='mentioned'||result==='cited',cited:result==='cited',status:result==='none'?'UNKNOWN':'MEASURED',provenance:{provider:f('provider'),sourceType:'AI_SEARCH',sourceUrl:f('sourceUrl'),status:'MEASURED'}});persist(next);}));
   host.append(box);
 }
 document.addEventListener('restaurant:config-applied',()=>queueMicrotask(render));
 document.addEventListener('rubik:seo-geo-request',()=>queueMicrotask(render));
 window.addEventListener('load',()=>setTimeout(render,0),{once:true});
})();