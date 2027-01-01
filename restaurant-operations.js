/* FICHA 37 — APERTURA, CIERRE Y AVERÍAS

   Panel privado del Studio («Turnos»). Nunca aparece en la web pública.
   - Tareas de apertura y cierre, cada una con su RESPONSABLE (un puesto, p. ej. «Encargado
     de sala») y, si se pide, EVIDENCIA (una nota de lo comprobado).
   - Un cierre incompleto dice qué tarea falta y de quién es.
   - Incidencias de mantenimiento con responsable y PLAZO. Las vencidas generan aviso en el
     panel; al resolverlas, el aviso se detiene.

   Datos (Project State, `modules.operations`):
     tasks[]      {id, shift:'apertura'|'cierre', label, owner, evidence}
     runs{}       { 'AAAA-MM-DD:cierre': { taskId: {at, note} } }
     incidents[]  {id, title, area, owner, due:'AAAA-MM-DD', status:'abierta'|'resuelta', createdAt, resolvedAt}
   Pensado para PUESTOS, no para nombres de personas: así no se guardan datos personales.
   Los permisos por persona llegarán con los roles de la ficha 02 aplicados en un entorno autorizado.
*/
(() => {
  'use strict';
  const KEY='modules.operations';
  const SHIFTS=['apertura','cierre'];
  const str=(v,m=120)=>String(v??'').trim().slice(0,m);
  const day=d=>new Date(d).toISOString().slice(0,10);

  /* ---------- puro ---------- */
  const DEFAULT_TASKS=[
    {id:'ap-camara',shift:'apertura',label:'Temperatura de cámaras anotada',owner:'Jefe de cocina',evidence:true},
    {id:'ap-sala',shift:'apertura',label:'Sala y baños revisados',owner:'Encargado de sala',evidence:false},
    {id:'ci-fuegos',shift:'cierre',label:'Fuegos y gas cerrados',owner:'Jefe de cocina',evidence:true},
    {id:'ci-caja',shift:'cierre',label:'Caja cuadrada',owner:'Encargado de sala',evidence:true},
    {id:'ci-alarma',shift:'cierre',label:'Alarma conectada',owner:'Encargado de sala',evidence:false}];
  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const tasks=(Array.isArray(r.tasks)&&r.tasks.length?r.tasks:DEFAULT_TASKS).map((t,i)=>({
      id:str(t.id,40)||`t${i}`,shift:SHIFTS.includes(t.shift)?t.shift:'cierre',label:str(t.label,120),owner:str(t.owner,60)||'Sin responsable',evidence:t.evidence===true})).filter(t=>t.label);
    const incidents=(Array.isArray(r.incidents)?r.incidents:[]).map((x,i)=>({
      id:str(x.id,40)||`inc${i}`,title:str(x.title,120),area:str(x.area,60),owner:str(x.owner,60)||'Sin responsable',
      due:/^\d{4}-\d{2}-\d{2}$/.test(x.due)?x.due:'',status:x.status==='resuelta'?'resuelta':'abierta',createdAt:str(x.createdAt,20),resolvedAt:str(x.resolvedAt,20)})).filter(x=>x.title);
    return {tasks,runs:r.runs&&typeof r.runs==='object'?r.runs:{},incidents};
  }
  const runKey=(date,shift)=>`${date}:${shift}`;
  /* una tarea está hecha si está marcada y, cuando pide evidencia, tiene nota */
  const isDone=(task,entry)=>!!entry&&(!task.evidence||!!str(entry.note));
  function shiftStatus(cfg,date,shift){
    const run=cfg.runs[runKey(date,shift)]||{};
    const tasks=cfg.tasks.filter(t=>t.shift===shift);
    const missing=tasks.filter(t=>!isDone(t,run[t.id])).map(t=>({id:t.id,label:t.label,owner:t.owner,
      reason:run[t.id]&&t.evidence?'falta la evidencia':'sin hacer'}));
    return {total:tasks.length,done:tasks.length-missing.length,complete:missing.length===0,missing};
  }
  const overdue=(cfg,today)=>cfg.incidents.filter(x=>x.status==='abierta'&&x.due&&x.due<today);
  function alerts(cfg,today,{closeOf=null}={}){
    const out=overdue(cfg,today).map(x=>({kind:'incidencia',id:x.id,text:`Incidencia vencida: ${x.title} (${x.owner}, plazo ${x.due})`}));
    if(closeOf){const s=shiftStatus(cfg,closeOf,'cierre');for(const m of s.missing)out.push({kind:'cierre',id:m.id,text:`Cierre del ${closeOf} incompleto: «${m.label}» — ${m.owner} (${m.reason})`})}
    return out;
  }
  function mark(cfg,date,shift,taskId,note,at){
    const k=runKey(date,shift),run={...(cfg.runs[k]||{})};
    run[taskId]={at:at||new Date().toISOString().slice(0,16),note:str(note,200)};
    return {...cfg,runs:{...cfg.runs,[k]:run}};
  }
  function unmark(cfg,date,shift,taskId){
    const k=runKey(date,shift),run={...(cfg.runs[k]||{})};delete run[taskId];
    return {...cfg,runs:{...cfg.runs,[k]:run}};
  }
  const resolve=(cfg,id,at)=>({...cfg,incidents:cfg.incidents.map(x=>x.id===id?{...x,status:'resuelta',resolvedAt:at||new Date().toISOString().slice(0,16)}:x)});
  function addIncident(cfg,{title,area,owner,due},now){
    const id=`inc-${(now?new Date(now):new Date()).getTime().toString(36)}`;
    return {...cfg,incidents:[...cfg.incidents,{id,title:str(title,120),area:str(area,60),owner:str(owner,60)||'Sin responsable',due,status:'abierta',createdAt:(now?new Date(now):new Date()).toISOString().slice(0,16),resolvedAt:''}]};
  }
  /* los registros de turnos se recortan a los últimos 60 días */
  function prune(cfg,today){
    const lim=day(new Date(today).getTime()-60*864e5);
    return {...cfg,runs:Object.fromEntries(Object.entries(cfg.runs).filter(([k])=>k.slice(0,10)>=lim))};
  }
  const api={normalize,shiftStatus,overdue,alerts,mark,unmark,resolve,addIncident,prune,isDone,DEFAULT_TASKS};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window==='undefined'||typeof document==='undefined')return;
  if(window.RestaurantOperations)return;

  /* ---------- Studio ---------- */
  const get=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const set=(p,v)=>window.RestaurantStudioConfig?.set?.(p,v);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  /* «hoy» en la hora de España (no UTC): a las 00:30 en Madrid ya es el día siguiente */
  const today=()=>window.__operationsToday||new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date());
  const fmtDay=d=>d?d.slice(8,10)+'/'+d.slice(5,7):'';
  /* copia de trabajo: dos cambios seguidos no se pisan aunque la configuración se aplique después */
  let working=null;
  /* F24: lo marcado al cerrar el turno (también desde el móvil) cuenta aquí como hecho: {día:{tarea:nota}} */
  let cierres={},limpia=false;
  const conf=()=>{const c=working||normalize(get(KEY));for(const [d,m] of Object.entries(cierres))for(const [id,note] of Object.entries(m))if(!c.runs[runKey(d,'cierre')]?.[id])c.runs={...c.runs,[runKey(d,'cierre')]:{...c.runs[runKey(d,'cierre')],[id]:{at:d,note}}};return c};
  const save=c=>{working=prune(c,today());set(KEY,working)};
  let panel=null,navButton=null,shift='apertura',viewDate=null;   /* viewDate: completar el cierre de ayer desde el aviso */
  function render(){
    if(!panel)return;
    const c=conf(),t=today(),d=viewDate&&viewDate<t?viewDate:t;
    const intro=el('div','panel-intro');
    intro.append(el('p','eyebrow','FICHA 37 · OPERACIONES'),el('h3','','Turnos: apertura, cierre y averías'),
      el('p','','Privado del equipo: no se publica en la web. Responsables por puesto, sin nombres de personas.'));
    const yesterday=day(new Date(t).getTime()-864e5);
    const al=alerts(c,t,{closeOf:yesterday});
    const alertBox=el('div','op-alerts');alertBox.dataset.opAlerts='';alertBox.setAttribute('role','status');
    if(al.length){alertBox.append(el('h4','',`Avisos (${al.length})`));const ul=el('ul');al.forEach(a=>{const li=el('li','',a.text.replace('del '+yesterday,'de ayer ('+fmtDay(yesterday)+')'));li.dataset.opAlert=a.kind;ul.append(li)});alertBox.append(ul);
      if(al.some(a=>a.kind==='cierre')&&d!==yesterday){const go=el('button','','Completar el cierre de ayer');go.type='button';go.dataset.opYesterday='';
        go.onclick=()=>{viewDate=yesterday;shift='cierre';render()};alertBox.append(go)}}
    else alertBox.append(el('p','','Sin avisos pendientes.'));

    const tabs=el('div','op-tabs');
    if(d!==t){const back=el('button','','Volver a hoy');back.type='button';back.dataset.opToday='';back.onclick=()=>{viewDate=null;render()};tabs.append(back)}
    SHIFTS.forEach(s=>{const b=el('button',s===shift?'active':'',s==='apertura'?'Apertura':'Cierre');b.type='button';b.dataset.opShift=s;b.setAttribute('aria-pressed',String(s===shift));b.onclick=()=>{shift=s;render()};tabs.append(b)});
    const st=shiftStatus(c,d,shift);
    const head=el('p','op-summary',`${shift==='apertura'?'Apertura':'Cierre'} de ${d===t?'hoy':'ayer'} (${fmtDay(d)}): ${st.done}/${st.total}`);head.dataset.opSummary='';
    const list=el('ul','op-tasks');
    const run=c.runs[`${d}:${shift}`]||{};
    for(const task of c.tasks.filter(x=>x.shift===shift)){
      const li=el('li','op-task'+(isDone(task,run[task.id])?' is-done':''));li.dataset.opTask=task.id;
      const cb=el('input');cb.type='checkbox';cb.checked=!!run[task.id];cb.id='op-'+task.id;cb.dataset.opCheck=task.id;
      const lab=el('label','',`${task.label}`);lab.htmlFor=cb.id;
      const who=el('small','',` · ${task.owner}${task.evidence?' · pide evidencia':''}`);
      const top=el('div','op-task-top');top.append(cb,lab,who);li.append(top);
      let note=null;
      if(task.evidence){note=el('input');note.type='text';note.maxLength=200;note.placeholder='Evidencia: qué se comprobó'+(/c[áa]mara|temperatura/i.test(task.label)?' (p. ej. «cámara 2: 3 °C»)':/caja/i.test(task.label)?' (p. ej. «cuadra con el cierre Z»)':' (breve)');note.value=run[task.id]?.note||'';note.dataset.opNote=task.id;
        note.onchange=()=>{if(cb.checked)save(mark(conf(),d,shift,task.id,note.value))};li.append(note)}
      cb.onchange=()=>save(cb.checked?mark(conf(),d,shift,task.id,note?.value||''):unmark(conf(),d,shift,task.id));
      list.append(li);
    }
    const missing=el('div','op-missing');missing.dataset.opMissing='';
    if(!st.complete){missing.append(el('h4','',shift==='cierre'?'Cierre incompleto':'Apertura incompleta'));const ul=el('ul');st.missing.forEach(m=>ul.append(el('li','',`${m.label} — ${m.owner} (${m.reason})`)));missing.append(ul)}

    const inc=el('div','op-incidents');inc.append(el('h4','','Averías e incidencias'));
    const form=el('form','op-inc-form');form.dataset.opIncForm='';
    const fi=(ph,name,type='text')=>{const i=el('input');i.type=type;i.name=name;i.placeholder=ph;i.required=name!=='area';i.dataset.opInc=name;return i};
    const title=fi('Qué falla (p. ej. «Lavavajillas pierde agua»)','title'),area=fi('Zona','area'),owner=fi('Responsable (puesto)','owner'),due=fi('Plazo','due','date');
    const add=el('button','','Registrar incidencia');add.type='submit';
    form.append(title,area,owner,due,add);
    form.onsubmit=e=>{e.preventDefault();if(!title.value.trim()||!due.value)return;limpia=true;save(addIncident(conf(),{title:title.value,area:area.value,owner:owner.value,due:due.value}))};
    const ul=el('ul','op-inc-list');
    for(const x of c.incidents.filter(x=>x.status==='abierta').sort((a,b)=>a.due.localeCompare(b.due))){
      const li=el('li',x.due<t?'is-overdue':'');li.dataset.opIncident=x.id;
      li.append(el('span','',`${x.title}${x.area?' · '+x.area:''} — ${x.owner}, plazo ${x.due}${x.due<t?' (vencida)':''}`));
      const r=el('button','','Marcar resuelta');r.type='button';r.dataset.opResolve=x.id;r.onclick=()=>save(resolve(conf(),x.id));li.append(r);ul.append(li);
    }
    const solved=c.incidents.filter(x=>x.status==='resuelta').length;
    inc.append(form,ul,el('p','studio-help',`${solved} resueltas en el historial.`));
    const css=el('style');css.textContent=`.op-panel .op-alerts{background:#fff3e8;border:1px solid #c9772f;border-radius:10px;padding:10px 14px;margin:0 0 14px;color:#3b2412}
.op-panel .op-alerts li{margin:4px 0}.op-panel .op-tabs{display:flex;gap:8px;margin:0 0 10px}.op-panel .op-tabs button.active{background:#242b22;color:#fffaf0}
.op-panel .op-tasks{list-style:none;padding:0;margin:0;display:grid;gap:8px}.op-panel .op-task{border:1px solid #bdb8ac;border-radius:10px;padding:8px 10px}
.op-panel .op-task.is-done{background:#eef5e6}.op-panel .op-task-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#studio .op-panel .op-task label{font:14px system-ui;letter-spacing:normal;text-transform:none;color:#242b22;display:inline}
.op-panel .op-task input[type=text],.op-panel .op-inc-form input{width:100%;font:inherit;margin-top:6px}
.op-panel .op-missing{color:#9b2c1a;margin:10px 0}.op-panel .op-inc-form{display:grid;gap:6px;margin:8px 0}
.op-panel .op-inc-list{padding-left:18px}.op-panel .op-inc-list li{margin:6px 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.op-panel .is-overdue span{color:#9b2c1a;font-weight:600}`;
    /* la nota de una tarea o una avería a medio escribir no se pierde al cambiar de pestaña o al repintar; al registrarla, sí se vacía */
    for(const i of form.querySelectorAll('[data-op-inc]')){const v=panel.querySelector(`[data-op-inc="${i.name}"]`)?.value;if(v&&!limpia)i.value=v}limpia=false;
    for(const i of list.querySelectorAll('[data-op-note]')){i.dataset.de=`${d}:${shift}`;i.dataset.era=i.value;const a=panel.querySelector(`[data-op-note="${CSS.escape(i.dataset.opNote)}"]`);if(a&&a.dataset.de===i.dataset.de&&a.value!==a.dataset.era)i.value=a.value}
    panel.replaceChildren(intro,alertBox,tabs,head,list,missing,inc,css);
  }
  function install(){
    const nav=document.querySelector('#studio .studio-nav');
    if(!nav||navButton)return !!navButton;
    navButton=el('button','','Turnos');navButton.type='button';navButton.dataset.panel='operations';
    nav.insertBefore(navButton,nav.querySelector('[data-panel="project"]')||null);
    navButton.addEventListener('click',()=>{
      if(!panel){panel=el('section','studio-panel op-panel');panel.dataset.panel='operations';panel.hidden=true;document.querySelector('#studio-scroll')?.append(panel)}
      nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===navButton));
      document.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==panel);
      render();
    });
    document.documentElement.dataset.operationsStudio='ready';
    return true;
  }
  let pending=0;
  document.addEventListener('restaurant:config-applied',()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{
    working=null;
    const a=document.activeElement;if(panel&&!panel.hidden&&!(a&&panel.contains(a)&&a.matches('input[type=text],input[type=date]')))render()})});
  const timer=setInterval(()=>{if(install())clearInterval(timer)},150);setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantOperations=Object.freeze({...api,open(){install();navButton?.click()},render,cierres(x){cierres=x||{};if(panel&&!panel.hidden)render()}});
})();
