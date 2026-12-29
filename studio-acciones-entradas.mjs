import {lecturaComentarios} from './studio-acciones-fuentes.mjs';
import {leerCSV,condiciones,evaluarEntradas} from './commerce/acciones-reglas.mjs';

const idiomas={
  'Participantes':'Participants','Importar CSV autorizado':'Import authorised CSV',
  'Una red por archivo. Para continuar un lote, repite el mismo archivo y las mismas reglas.':'One network per file. To resume, repeat the same file and rules.',
  'La primera importación fija las reglas de esa red. Comprueba las bases antes de enviar.':'The first import locks the rules for this network. Check the terms before submitting.',
  'Palabra completa':'Whole word','Menciones distintas':'Distinct mentions','Admitir respuestas':'Allow replies',
  'Excluir ID de autor, separados por comas':'Exclude author IDs, comma separated','No':'No','Sí':'Yes',
  'Archivo CSV':'CSV file','Importar':'Import','Revisar participantes':'Review participants',
  'Lotes pendientes':'Incomplete batches','Revisión al día':'Review up to date','Resolución bloqueada':'Resolution blocked',
  'valida':'Valid','duplicada':'Duplicate','revision':'Needs review','rechazada':'Rejected','requisito':'Requirement not met',
  'fuera_plazo':'Outside entry period','Motivo obligatorio':'Reason required','Guardar decisión':'Save decision',
  'Decisión':'Decision','Historial reciente':'Recent history','Anterior':'Previous','Siguiente':'Next',
  'Sin entradas':'No entries','Actualizando…':'Updating…','Recargar lista':'Reload list',
  'Comprueba el CSV, las fechas y las reglas.':'Check the CSV, dates and rules.',
  'No se pudo guardar. Revisa permisos, reglas y versión. Recarga antes de repetir.':'Unable to save. Check permissions, rules and version. Reload before retrying.',
  'Identidad sin verificar. No se puede validar.':'Unverified identity. Cannot approve.',
  'Solo datos autorizados. Máximo 5000 filas y 5 MB.':'Authorised data only. Maximum 5000 rows and 5 MB.',
  'Sin cambios':'No change','formulario':'Form','importar':'Import','recalcular':'Recalculation','nueva':'New'
};
export function participantes(I,request,a,cerrada=false,fuentesOn=false){
  const estados={valida:'Válida',duplicada:'Duplicada',revision:'En revisión',rechazada:'Rechazada',
    requisito:'No cumple',fuera_plazo:'Fuera de plazo',nueva:'Nueva',formulario:'Formulario',importar:'Importación',recalcular:'Recálculo'};
  I.add(Object.fromEntries(Object.entries(idiomas).map(([k,v])=>[estados[k]||k,v])));
  const el=(tag,props={})=>Object.assign(document.createElement(tag),props);
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:estados[key]||key,textContent:I.t(estados[key]||key)});
  const btn=(name,onclick)=>tr('button',name,{onclick,type:'button'});
  const field=(root,key,input)=>{
    const label=el('label');label.append(tr('span',key),input);root.append(label);return input;
  };
  const main=el('section',{className:'ar-list'}),list=el('div',{className:'ar-list'});
  const notice=el('p',{role:'status',tabIndex:-1}),body=el('fieldset',{hidden:true});
  const ref={accionId:a.id,revision:a.revision};
  const upload=el('details'),inputs=el('div',{className:'ar-list'});
  upload.append(tr('summary','Importar CSV autorizado'),inputs);
  inputs.append(tr('p','Una red por archivo. Para continuar un lote, repite el mismo archivo y las mismas reglas.'),
    tr('p','La primera importación fija las reglas de esa red. Comprueba las bases antes de enviar.'),
    tr('p','Solo datos autorizados. Máximo 5000 filas y 5 MB.'),
    el('code',{textContent:'source,postId,commentId,authorId,occurredAt,text,alias,reply'}));
  const file=field(inputs,'Archivo CSV',el('input',{type:'file',accept:'.csv'}));
  const word=field(inputs,'Palabra completa',el('input',{maxLength:60}));
  const min=field(inputs,'Menciones distintas',el('input',{type:'number',min:0,max:10,value:'0'}));
  const replies=field(inputs,'Admitir respuestas',el('select'));
  replies.append(tr('option','No',{value:'0'}),tr('option','Sí',{value:'1'}));
  const exclude=field(inputs,'Excluir ID de autor, separados por comas',el('input'));
  const load=btn('Revisar participantes',()=>run());
  inputs.append(btn('Importar',()=>run(importar)));
  main.append(load,notice,body);const lectura=!cerrada&&fuentesOn&&!['cuestionario','ruleta','rasca'].includes(a.juego?.modo)&&
    lecturaComentarios({I,a,pedir:(op,datos)=>request(op,op==='leer'?{...ref,datos}:{accionId:a.id}),alTerminar:()=>run()});
  body.append(...(lectura?[lectura]:[]),...(cerrada?[]:[upload]),list);
  async function send(op,datos){
    if(!main.isConnected)throw Error('http');
    const r=await request(op,{...ref,datos});
    if(!r.ok)throw Error('http');
    return r;
  }
  async function importar(){
    const f=file.files[0];
    if(!f||f.size>5000000)throw Error('csv');
    const reglas=condiciones({palabra:word.value.trim(),menciones:Number(min.value),respuestas:replies.value==='1',
      excluir:exclude.value.split(',').map(x=>x.trim()).filter(Boolean)});
    const rows=leerCSV(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()));
    if(rows.some(r=>r.source!==rows[0].source))throw Error('csv');
    const encode=x=>new TextEncoder().encode(JSON.stringify(x));
    const hash=await crypto.subtle.digest('SHA-256',encode([ref,reglas,rows]));
    const lote=Array.from(new Uint8Array(hash).slice(0,16),x=>x.toString(16).padStart(2,'0')).join('')
      .replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');
    const pages=[];
    for(let offset=0;offset<rows.length;){
      const page={lote,reglas,offset,total:rows.length,filas:rows.slice(offset,offset+100)};
      while(page.filas.length&&encode(page).length>30000)page.filas.pop();
      evaluarEntradas(page.filas,a,reglas);
      pages.push(page);offset+=page.filas.length;
    }
    for(const page of pages)await send('importar',page);
    upload.open=false;file.value='';
  }
  async function run(task,offset=0){
    if(load.disabled||!main.isConnected)return;
    load.disabled=body.disabled=true;
    notice.replaceChildren(tr('span','Actualizando…'));
    try{
      if(task)await task();
      const r=await send('entradas',{offset});
      load.langKey='Recargar lista';load.textContent=I.t(load.langKey);
      body.hidden=false;
      notice.replaceChildren(tr('strong',r.revisadas?'Revisión al día':'Resolución bloqueada'));
      const counts=el('p');
      counts.append(tr('span','Lotes pendientes'),' · '+r.pendientes);
      let total=0;
      for(const [k,v] of Object.entries(r.resumen)){counts.append('  /  ',tr('span',k),' · '+v);total+=v}
      list.replaceChildren(counts);
      if(!total)list.append(tr('p','Sin entradas'));
      for(const x of r.items){
        const card=el('article',{className:'ar-list'});
        card.style.cssText='padding:14px;border:1px solid #c6bda9;border-radius:12px;background:#fffdf6';
        const title=el('p');
        title.append(tr('strong',x.estado),' · ',x.original?x.fuente:tr('span','formulario'),' · ',new Date(x.fecha).toLocaleString(I.lang()));
        card.append(title);
        if(x.original)card.append(el('small',{textContent:[x.original.alias,x.original.authorId,x.original.postId,x.original.commentId].filter(Boolean).join(' · ')}));
        card.append(el('p',{textContent:x.respuesta}));
        if(x.historial){
          const history=el('details');history.append(tr('summary','Historial reciente'));
          for(const h of x.historial){
            const line=el('p');
            line.append(new Date(h.fecha).toLocaleString(I.lang())+' · '+h.actor+' · ',tr('span',h.anterior),' → ',tr('span',h.estado),' · ',['importar','recalcular'].includes(h.motivo)?tr('span',h.motivo):h.motivo);
            history.append(line);
          }
          card.append(history);
        }
        list.append(card);
        if(cerrada)continue;
        const state=field(card,'Decisión',el('select'));
        state.append(tr('option','Sin cambios',{value:''}));
        const unknown=x.original&&!x.original.authorId;
        if(unknown)card.append(tr('p','Identidad sin verificar. No se puede validar.'));
        for(const k of ['revision','rechazada','valida'])if(k!==x.estado&&!(k==='valida'&&(unknown||['duplicada','fuera_plazo','requisito'].includes(x.estado))))
          state.append(tr('option',k,{value:k}));
        const note=field(card,'Motivo obligatorio',el('input',{maxLength:300}));
        card.append(btn('Guardar decisión',()=>{
          if(!state.value)return state.focus();
          if(!note.value.trim())return note.focus();
          run(()=>send('moderar',{id:x.id,version:x.version,estado:state.value,motivo:note.value}),offset);
        }));
      }
      if(offset)list.append(btn('Anterior',()=>run(null,offset-10)));
      if(offset+10<total)list.append(btn('Siguiente',()=>run(null,offset+10)));
    }catch(e){
      notice.replaceChildren(tr('span',e.message==='http'?'No se pudo guardar. Revisa permisos, reglas y versión. Recarga antes de repetir.':'Comprueba el CSV, las fechas y las reglas.'));
    }finally{body.disabled=load.disabled=false;notice.focus()}
  }
  return main;
}
