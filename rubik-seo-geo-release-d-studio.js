/* RUBIK SEO/GEO — Release D Studio surface.
   Enhances the existing SEO/GEO Studio; it never creates another panel/store. */
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const core=()=>window.RubikSEOGeoCore;
  const api=()=>window.RestaurantStudioConfig;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  let card;
  function ensureStyle(){if(document.querySelector('link[data-seo-release-d-style]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='styles-seo-geo-release-d.css';l.dataset.seoReleaseDStyle='1';document.head.append(l);}
  function snapshot(){return api()?.snapshot?.()||{};}
  function projection(){const c=snapshot();return core()?.preview?.(c)||null;}
  function setAdapter(id){const c=snapshot();c.seo={...(c.seo||{}),adapterId:id};const next=core().reconcile(c,new Date().toISOString());api().set('seo',next);setTimeout(render,80);}
  function render(){if(!card||!core()||!api())return;const p=projection();if(!p)return;const meta=p.adapter,select=$('[data-seo-d-adapter]',card),active=$('[data-seo-d-active]',card),schema=$('[data-seo-d-schema]',card),title=$('[data-seo-d-title]',card),desc=$('[data-seo-d-description]',card),source=$('[data-seo-d-source]',card),chips=$('[data-seo-d-adapters]',card);if(select&&select.value!==meta.id)select.value=meta.id;if(active)active.textContent=`${meta.label} · ${meta.id}`;if(schema)schema.textContent=meta.schemaType;if(title)title.textContent=p.home?.seo?.title?.value||'—';if(desc)desc.textContent=p.home?.seo?.description?.value||'—';if(source)source.textContent=[p.source?.name,p.source?.city,p.source?.category].filter(Boolean).join(' · ')||'Sin fuente suficiente';if(chips){chips.replaceChildren();for(const a of core().adapters()){const chip=el('span','seo-d-chip',`${a.label} · ${a.schemaType}`);chip.dataset.active=String(a.id===meta.id);chips.append(chip);}}}
  function build(){if(card||!core()||!api())return;const panel=$('.seo-panel');if(!panel)return;ensureStyle();card=el('details','seo-card seo-release-d');card.dataset.seoReleaseD='';card.open=new URLSearchParams(location.search).get('review')==='seo-geo-d';const summary=el('summary','', 'Release D · Core + adaptadores Rubik');card.append(summary,el('p','seo-help','Un único SEO/GEO Core para múltiples verticales. Cada producto sólo aporta un adapter que proyecta su Project State existente; no hay segundo Studio, Store, CMS ni Media Library.'));
    const grid=el('div','seo-d-grid'),left=el('div','seo-d-card'),right=el('div','seo-d-card');
    left.append(el('strong','','Adapter activo'));
    const active=el('p','');active.dataset.seoDActive='';left.append(active);
    const label=el('label','seo-field','Vertical SEO/GEO');const select=el('select');select.dataset.seoDAdapter='';for(const a of core().adapters()){const o=el('option','',a.label);o.value=a.id;select.append(o);}select.addEventListener('change',()=>setAdapter(select.value));label.append(select);left.append(label);
    const kpis=el('div','seo-d-kpis');const shared=el('span','seo-d-chip','Core compartido A+B+C');const schema=el('span','seo-d-chip');schema.dataset.seoDSchema='';kpis.append(shared,schema);left.append(kpis,el('p','seo-d-warning','En este producto el adapter por defecto sigue siendo Restauración. El selector existe para validar la portabilidad; en cada vertical Rubik el host fija su adapter canónico y reutiliza el mismo Core.'));
    right.append(el('strong','','Proyección actual'));const proj=el('div','seo-d-projection');const s1=el('p');s1.append(el('small','','FUENTE · '),Object.assign(el('span'),{dataset:{}}));const source=el('span');source.dataset.seoDSource='';s1.replaceChildren(el('small','','FUENTE · '),source);const s2=el('p');const title=el('span');title.dataset.seoDTitle='';s2.replaceChildren(el('small','','TITLE · '),title);const s3=el('p');const desc=el('span');desc.dataset.seoDDescription='';s3.replaceChildren(el('small','','META · '),desc);proj.append(s1,s2,s3);right.append(proj);
    grid.append(left,right);card.append(grid,el('strong','','Adapters registrados'));const chips=el('div','seo-d-adapters');chips.dataset.seoDAdapters='';card.append(chips);
    const overview=$('.seo-overview',panel);if(overview)overview.after(card);else panel.prepend(card);render();
  }
  function reviewOpen(){if(new URLSearchParams(location.search).get('review')!=='seo-geo-d')return;const attempt=()=>{const open=$('.studio-open'),nav=$('.studio-nav [data-panel="seo-geo"]');if(!open||!nav)return setTimeout(attempt,120);if(!document.body.classList.contains('studio-open'))open.click();setTimeout(()=>{nav.click();setTimeout(()=>{build();if(card){card.open=true;card.scrollIntoView({block:'start'});}},160);},120);};setTimeout(attempt,350);}
  const obs=new MutationObserver(()=>{build();});obs.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('restaurant:config-applied',()=>setTimeout(render,30));
  document.addEventListener('DOMContentLoaded',()=>{build();reviewOpen();});
  if(document.readyState!=='loading'){build();reviewOpen();}
})();
