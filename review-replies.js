/* FICHA 29 — RESPUESTAS A RESEÑAS

   El responsable pega una reseña en el Studio y recibe un BORRADOR de respuesta en el
   tono del restaurante. Antes de usarla, el Studio señala qué revisar: hechos que el
   borrador no puede saber (fechas, importes, nombres de empleados), datos personales
   (teléfonos, correos, nombres propios de la reseña) y la firma.

   El sistema NUNCA publica: lo aprobado se copia al portapapeles para pegarlo en la
   plataforma; lo rechazado se queda en el Studio. Sin servicios externos (ficha 04): el
   borrador se arma en este navegador con plantillas y el tono que elige el local.

   Medición: minutos desde que se pega la reseña hasta que se aprueba la respuesta.

   Datos (Project State): `modules.reviews.tone`, `.signature` y `.log` (últimas 50
   decisiones SIN el texto de la reseña ni de la respuesta: solo valoración, decisión,
   minutos y fecha). El texto vive solo en la pestaña.
*/
(() => {
  'use strict';
  const KEY='modules.reviews';
  const TONES=Object.freeze({
    cercano:{hello:n=>n?`¡Hola, ${n}!`:'¡Hola!',thanks:'Muchas gracias por venir y por tomarte el tiempo de escribirnos.',
      sorry:'Sentimos de verdad que la visita no estuviera a la altura.',invite:'Nos encantará verte de nuevo pronto.',fix:'Lo hemos hablado con el equipo para que no se repita.',contact:'Si quieres contarnos más, escríbenos por el canal de contacto del restaurante.'},
    formal:{hello:n=>n?`Estimado/a ${n}:`:'Estimado/a cliente:',thanks:'Le agradecemos sinceramente su visita y su valoración.',
      sorry:'Lamentamos que su experiencia no cumpliera sus expectativas.',invite:'Será un placer recibirle de nuevo.',fix:'Hemos trasladado su comentario al equipo para corregirlo.',contact:'Si desea ampliar la información, puede contactar con el restaurante por sus canales habituales.'}
  });
  const TOPICS=Object.freeze([
    ['espera',/esper|tard|lent|demor|cola/i,{pos:'Nos alegra que el ritmo del servicio te acompañara.',neg:'Tomamos nota de la espera que comentas.'}],
    ['servicio',/camarer|servicio|atenci|trato|amabl|personal/i,{pos:'Trasladaremos tus palabras al equipo de sala.',neg:'Revisaremos con el equipo de sala lo que cuentas sobre la atención.'}],
    ['comida',/comida|plato|arroz|sabor|cocina|postre|carne|pescado|raci/i,{pos:'Nos hace mucha ilusión que disfrutaras de la cocina.',neg:'La cocina revisará lo que nos cuentas del plato.'}],
    ['precio',/precio|caro|cuenta|euros|€|barat/i,{pos:'Nos alegra que la relación con el precio te pareciera justa.',neg:'Entendemos tu comentario sobre el precio y lo tendremos en cuenta.'}],
    ['ambiente',/ambiente|ruido|music|terraza|local|decoraci|limpi/i,{pos:'Qué bien que el ambiente te hiciera sentir a gusto.',neg:'Tomamos nota de lo que comentas sobre el local.'}]
  ]);
  const PHONE=/(?:\+?\d[\d\s.-]{7,}\d)/g, EMAIL=/[\w.+-]+@[\w-]+\.[\w.-]+/g;

  /* Puro: qué datos personales trae un texto */
  function personal(text){
    const t=String(text||'');
    return {phones:t.match(PHONE)||[],emails:t.match(EMAIL)||[]};
  }
  /* Puro: el borrador. rating 1–5 (o null), name = nombre visible que el responsable decide usar o no */
  function draft(review,{rating=null,tone='cercano',signature='',name=''}={}){
    const T=TONES[tone]||TONES.cercano;
    const text=String(review||'').trim();
    if(!text)return {text:'',checks:[{kind:'vacía',msg:'Pega la reseña antes de preparar la respuesta.'}],sentiment:null};
    const neg=/no volver|horrible|fatal|mal[oa]?\b|decepci|pésim|nunca más|frí[oa]|sucio|grosero/i.test(text);
    const r=Number(rating);
    const sentiment=Number.isFinite(r)&&r>=1&&r<=5?(r>=4?'positiva':r<=2?'negativa':'mixta'):(neg?'negativa':'positiva');
    const topics=TOPICS.filter(([,re])=>re.test(text));
    const lines=[T.hello(name.trim()),'',T.thanks];
    if(sentiment==='negativa'||sentiment==='mixta'){
      lines.push(T.sorry);
      topics.slice(0,2).forEach(([,,m])=>lines.push(m.neg));
      lines.push(T.fix,T.contact);
    }else{
      topics.slice(0,2).forEach(([,,m])=>lines.push(m.pos));
      lines.push(T.invite);
    }
    const sign=String(signature||'').trim();
    lines.push('',sign||'[Firma del restaurante]');
    const out=lines.join('\n');
    return {text:out,sentiment,topics:topics.map(t=>t[0]),checks:review_checks(text,out,sign)};
  }
  /* Puro: lo que el responsable debe revisar antes de aprobar */
  function review_checks(review,reply,signature){
    const c=[];
    const p=personal(reply);
    if(p.phones.length||p.emails.length)c.push({kind:'datos',msg:'La respuesta contiene un teléfono o un correo: quítalo antes de publicar.',block:true});
    const rp=personal(review);
    if(rp.phones.length||rp.emails.length)c.push({kind:'datos',msg:'La reseña incluye datos de contacto: no los repitas en la respuesta.'});
    if(/\[Firma del restaurante\]/.test(reply)||!signature)c.push({kind:'firma',msg:'Falta la firma: configúrala en el Studio o escríbela.',block:true});
    if(/\d{1,2}[/-]\d{1,2}|\d+\s?(€|euros)|reembols|devoluci|invitamos|gratis|descuento/i.test(reply))c.push({kind:'hechos',msg:'La respuesta menciona fechas, importes o compensaciones: confírmalos con el encargado.',block:true});
    if(/\b(?:camarer[oa]|cociner[oa]|encargad[oa])\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/.test(review))c.push({kind:'hechos',msg:'La reseña nombra a alguien del equipo: no confirmes ni culpes sin hablar con esa persona.'});
    c.push({kind:'hechos',msg:'Comprueba que lo que dice la respuesta es cierto para esa visita.'});
    return c;
  }
  const blocking=checks=>checks.filter(c=>c.block);
  const minutes=(t0,t1)=>Math.max(0,Math.round((t1-t0)/6000)/10);

  /* ---------- Studio ---------- */
  const cfg=()=>window.RestaurantStudioConfig;
  const get=p=>cfg()?.get?.(p),set=(p,v)=>cfg()?.set?.(p,v);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  let panel=null,navButton=null,startedAt=0;

  function log(entry){
    const list=(Array.isArray(get(KEY+'.log'))?get(KEY+'.log'):[]).slice(-49);
    list.push(entry);set(KEY+'.log',list);
  }
  function stats(){
    const list=Array.isArray(get(KEY+'.log'))?get(KEY+'.log'):[];
    const ok=list.filter(e=>e.decision==='aprobada');
    const avg=ok.length?Math.round(ok.reduce((t,e)=>t+(Number(e.minutes)||0),0)/ok.length*10)/10:null;
    return {total:list.length,approved:ok.length,rejected:list.length-ok.length,avgMinutes:avg};
  }

  function build(){
    if(panel)return panel;
    panel=el('section','studio-panel rr-panel');panel.dataset.panel='reviews';panel.hidden=true;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','FICHA 29 · RESEÑAS'),el('h3','','Respuestas a reseñas'),
      el('p','','Pega una reseña y prepara un borrador en el tono del restaurante. Tú revisas y decides: el Studio nunca publica nada. Al aprobar, la respuesta se copia para pegarla en la plataforma.'));
    const f=(label,node)=>{const l=el('label','rr-field');l.append(el('span','',label),node);return l};
    const tone=el('select');tone.dataset.rrTone='';[['cercano','Cercano'],['formal','Formal']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;tone.append(o)});
    tone.value=get(KEY+'.tone')||'cercano';tone.onchange=()=>set(KEY+'.tone',tone.value);
    const sig=el('input');sig.type='text';sig.maxLength=80;sig.dataset.rrSignature='';sig.value=get(KEY+'.signature')||'';sig.placeholder='Ej.: Ana, del equipo de Lúmina';
    sig.onchange=()=>set(KEY+'.signature',sig.value.trim());
    const rating=el('select');rating.dataset.rrRating='';[['','Sin estrellas'],['5','★★★★★'],['4','★★★★'],['3','★★★'],['2','★★'],['1','★']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;rating.append(o)});
    const name=el('input');name.type='text';name.maxLength=40;name.dataset.rrName='';name.placeholder='Opcional: nombre visible del autor';
    const src=el('textarea');src.rows=5;src.dataset.rrReview='';src.placeholder='Pega aquí la reseña';
    src.addEventListener('input',()=>{if(!startedAt&&src.value.trim())startedAt=Date.now()});
    const out=el('textarea');out.rows=9;out.dataset.rrDraft='';out.placeholder='El borrador aparecerá aquí. Puedes editarlo.';
    const checks=el('ul','rr-checks');checks.dataset.rrChecks='';
    const status=el('p','studio-help');status.dataset.rrStatus='';status.setAttribute('aria-live','polite');
    const summary=el('p','studio-help');summary.dataset.rrStats='';
    const paint=()=>{
      const c=review_checks(src.value,out.value,sig.value.trim()||get(KEY+'.signature')||'');
      checks.replaceChildren(...c.map(x=>{const li=el('li',x.block?'rr-block':'',x.msg);li.dataset.rrCheck=x.kind;return li}));
      approve.disabled=!out.value.trim()||blocking(c).length>0;
      const s=stats();summary.textContent=s.total?`Decisiones: ${s.approved} aprobadas, ${s.rejected} rechazadas. Media de preparación: ${s.avgMinutes??'—'} min por respuesta aprobada.`:'';
    };
    const make=el('button','','Preparar borrador');make.type='button';make.dataset.rrMake='';
    make.onclick=()=>{
      const d=draft(src.value,{rating:rating.value||null,tone:tone.value,signature:sig.value.trim(),name:name.value});
      out.value=d.text;paint();status.textContent=d.text?`Borrador para una reseña ${d.sentiment}. Revísalo y edítalo antes de aprobar.`:d.checks[0].msg;
    };
    const approve=el('button','','Aprobar y copiar');approve.type='button';approve.dataset.rrApprove='';approve.disabled=true;
    approve.onclick=async()=>{
      const c=review_checks(src.value,out.value,sig.value.trim());
      if(blocking(c).length){paint();status.textContent='Resuelve los avisos marcados antes de aprobar.';return}
      try{await navigator.clipboard.writeText(out.value)}catch{}
      const m=startedAt?minutes(startedAt,Date.now()):null;
      log({at:new Date().toISOString().slice(0,16),decision:'aprobada',rating:Number(rating.value)||null,minutes:m});
      status.textContent=`Aprobada y copiada${m!==null?` (${m} min)`:''}. Pégala tú en la plataforma: el Studio no publica.`;
      startedAt=0;paint();
    };
    const reject=el('button','','Descartar borrador');reject.type='button';reject.dataset.rrReject='';
    reject.onclick=()=>{
      if(out.value.trim())log({at:new Date().toISOString().slice(0,16),decision:'rechazada',rating:Number(rating.value)||null,minutes:startedAt?minutes(startedAt,Date.now()):null});
      out.value='';startedAt=0;status.textContent='Borrador descartado. No ha salido del Studio.';paint();
    };
    out.addEventListener('input',paint);sig.addEventListener('input',paint);
    const st=el('style');st.textContent=`.rr-panel .rr-field{display:grid;gap:6px;margin:0 0 12px}.rr-panel textarea,.rr-panel input,.rr-panel select{width:100%;font:inherit}
.rr-panel .rr-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rr-panel .rr-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.rr-panel .rr-checks{margin:8px 0;padding-left:18px;display:grid;gap:4px;color:#2b2722;font-size:14px;line-height:1.4}.rr-panel .rr-checks li{color:#2b2722}.rr-panel .rr-checks li.rr-block{color:#9b2c1a;font-weight:600}
.rr-panel [data-rr-status],.rr-panel [data-rr-stats]{color:#2b2722}.rr-panel button:disabled{opacity:.45;cursor:not-allowed}
@media(max-width:640px){.rr-panel .rr-row{grid-template-columns:1fr}}`;
    const row=el('div','rr-row');row.append(f('Tono',tone),f('Firma',sig));
    const row2=el('div','rr-row');row2.append(f('Valoración',rating),f('Nombre en el saludo',name));
    const actions=el('div','rr-actions');actions.append(make,approve,reject);
    panel.append(intro,row,f('Reseña',src),row2,actions,f('Borrador (editable)',out),el('h4','','Antes de aprobar, revisa'),checks,status,summary,st);
    document.querySelector('#studio-scroll')?.append(panel);
    paint();
    return panel;
  }
  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Reseñas');navButton.type='button';navButton.dataset.panel='reviews';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      build();
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
    });
    document.documentElement.dataset.reviewsStudio='ready';
    return true;
  }

  const api={draft,personal,checks:review_checks,blocking,minutes,TONES};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined'&&typeof document!=='undefined'){
    const timer=setInterval(()=>{if(install())clearInterval(timer)},150);
    setTimeout(()=>clearInterval(timer),30000);
    window.RestaurantReviewReplies=Object.freeze({...api,open(){install();navButton?.click()},stats});
  }
})();
