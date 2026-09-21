/* Release E Studio extension. Uses the existing SEO · GEO → Intelligence surface. */
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const api=()=>window.RestaurantStudioConfig;
  const mod=()=>window.RubikSEOGeoReleaseE;
  const authority=()=>mod().normalizeState(api().get('seo.authority'));
  const persist=state=>api().set('seo.authority',state);
  const help=text=>el('small','seo-help',text);
  const read=(body,name)=>body.querySelector('[name="'+name+'"]')?.value||'';
  function field(body,label,name,options={}){
    const wrap=el('label','seo-field',label),input=el('input');
    input.name=name;input.type=options.type||'text';input.placeholder=options.placeholder||'';
    wrap.append(input);body.append(wrap);return input;
  }
  function select(body,label,name,options){
    const wrap=el('label','seo-field',label),input=el('select');
    input.name=name;
    for(const [value,labelText] of options){const option=el('option','',labelText);option.value=value;input.append(option);}
    wrap.append(input);body.append(wrap);return input;
  }
  function form(title,description,build,save){
    const details=el('details','release-e-form');
    details.append(el('summary','',title),help(description));
    const body=el('div','release-e-form-body');build(body);
    const actions=el('div','release-e-actions'),button=el('button','studio-secondary','Guardar evidencia');
    button.type='button';button.onclick=()=>{save(body);details.open=false;};
    actions.append(button);body.append(actions);details.append(body);return details;
  }
  function card(title,status,text){
    const card=el('article','release-e-card'),head=el('div','release-e-card-head');
    head.append(el('strong','',title),el('span','seo-status-badge',status));
    card.append(head,help(text));return card;
  }
  function presenceForm(){
    return form('Registrar presencia externa','Perfil, mapa o directorio verificado manualmente; no se realiza scraping.',
      body=>{
        field(body,'Proveedor','provider',{placeholder:'Google Business Profile'});
        field(body,'Vertical','vertical',{placeholder:'restaurant'});
        field(body,'URL del perfil','profileUrl',{type:'url'});
        select(body,'Estado','status',[['DISCOVERED','DISCOVERED'],['INDEXED','INDEXED'],['UNKNOWN','UNKNOWN']]);
        select(body,'Entity match','entityMatch',[['VERIFIED','VERIFIED'],['AMBIGUOUS','AMBIGUOUS'],['UNKNOWN','UNKNOWN']]);
        field(body,'Fuente','sourceUrl',{type:'url'});
      },
      body=>{
        const provider=read(body,'provider'),sourceUrl=read(body,'sourceUrl');
        persist(mod().record(authority(),'presence',{
          provider,vertical:read(body,'vertical'),profileUrl:read(body,'profileUrl'),
          status:read(body,'status'),entityMatch:read(body,'entityMatch'),
          provenance:{provider,sourceType:'PROFILE',sourceUrl,status:'MEASURED'}
        }));
      });
  }
  function mentionForm(){
    return form('Registrar mención o reputación','Se guarda la fuente y el tipo; el sentimiento permanece NOT_MEASURED.',
      body=>{
        select(body,'Tipo','kind',[['REVIEW','REVIEW'],['MENTION','MENTION'],['PRESS','PRESS'],['PROFILE','PROFILE'],['CITATION','CITATION']]);
        field(body,'Proveedor','provider',{placeholder:'Fuente real'});
        field(body,'Título','title');
        field(body,'URL fuente','sourceUrl',{type:'url'});
        select(body,'Estado','status',[['DISCOVERED','DISCOVERED'],['UNKNOWN','UNKNOWN']]);
      },
      body=>{
        const provider=read(body,'provider'),sourceUrl=read(body,'sourceUrl'),kind=read(body,'kind');
        persist(mod().record(authority(),'mention',{
          kind,provider,title:read(body,'title'),sourceUrl,status:read(body,'status'),
          provenance:{provider,sourceType:kind==='REVIEW'?'REVIEW':'MANUAL',sourceUrl,status:'MEASURED'}
        }));
      });
  }
  function citationForm(){
    return form('Registrar observación de citación AI','Una observación puntual no equivale a ranking universal ni a presencia permanente.',
      body=>{
        field(body,'Query','query',{placeholder:'consulta exacta'});
        field(body,'Proveedor','provider',{placeholder:'ChatGPT Search / Google AI'});
        field(body,'Modelo','model',{placeholder:'si se conoce'});
        field(body,'URL citada','sourceUrl',{type:'url'});
        select(body,'Sujeto','subject',[['own','Proyecto propio'],['competitor','Competidor']]);
        select(body,'Resultado','result',[['mentioned','Mencionado'],['cited','Citado'],['none','No observado']]);
      },
      body=>{
        const result=read(body,'result'),provider=read(body,'provider'),sourceUrl=read(body,'sourceUrl');
        persist(mod().record(authority(),'citation',{
          query:read(body,'query'),provider,model:read(body,'model'),sourceUrl,subject:read(body,'subject'),
          mentioned:result==='mentioned'||result==='cited',cited:result==='cited',
          status:result==='none'?'UNKNOWN':'MEASURED',
          provenance:{provider,sourceType:'AI_SEARCH',sourceUrl,status:'MEASURED'}
        }));
      });
  }
  function render(){
    const host=$('[data-seo-intelligence]');
    if(!host||!mod()||!api())return;
    host.querySelector('[data-release-e-panel]')?.remove();
    const state=authority(),panel=el('section','release-e-panel');panel.dataset.releaseEPanel='';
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
    `;
    panel.append(style,el('h4','','Release E · Authority, Citations & Indexation'));
    panel.append(help('Evidencia trazable dentro de la Intelligence existente. Sin conexión no se muestran métricas cero ni se infiere indexación.'));
    const integrations=api().get('seo.integrations')||{},crawler=api().get('seo.geo.crawlerAccess')||{};
    const grid=el('div','release-e-grid');
    grid.append(
      card('Search Console',integrations.searchConsole?.status||'NOT_CONNECTED','OAuth/backend server-side pendiente.'),
      card('Bing Webmaster',state.indexation.providers.bingWebmaster?.status||'NOT_CONNECTED','No se consulta sin conexión autorizada.'),
      card('IndexNow',state.indexation.providers.indexNow?.status||'NOT_CONNECTED','Una aceptación HTTP sólo significa PENDING, no indexado.'),
      card('Crawlers / robots',Object.keys(crawler).length?'MEASURED':'NOT_MEASURED','OAI-SearchBot y robots son señales de acceso, no garantía de citación.')
    );
    panel.append(grid);
    const summary=mod().summarize({seo:{authority:state}});
    panel.append(help('Presencia '+summary.presenceCount+' · menciones '+summary.mentionCount+' · observaciones AI '+summary.citationCount+' · evidencia medida '+summary.measuredEvidence));
    panel.append(presenceForm(),mentionForm(),citationForm());
    host.append(panel);
  }
  document.addEventListener('restaurant:config-applied',()=>queueMicrotask(render));
  document.addEventListener('rubik:seo-geo-request',()=>queueMicrotask(render));
  window.addEventListener('load',()=>setTimeout(render,0),{once:true});
})();