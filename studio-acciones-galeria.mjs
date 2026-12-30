// AR12 · Elegir concurso de fotos, revisar derechos, retirar y fijar la mención popular.
import {FOTO} from './commerce/acciones-imagen.mjs';
const idiomas={
  'Participar con':'Enter with','Un texto':'Text','Una foto':'A photo','Añadir voto popular':'Add public vote','Horas de votación':'Voting hours',
  'Empieza al cerrar la lista. Da una mención del público y no cambia el fallo del jurado ni los premios.':'Starts when the list closes. It gives a public mention and does not change the jury decision or prizes.',
  'Cada foto se revisa antes de mostrarse. Hace falta la página para tus clientes.':'Each photo is reviewed before it is shown. The public page is required.',
  'Fotos recibidas':'Photos received','Cargar fotos':'Load photos','Recargar fotos':'Reload photos','Todavía no hay fotos.':'No photos yet.',
  'Por revisar':'To review','Publicadas en la galería':'Shown in the gallery','En revisión':'Under review','Publicada':'Published','Retirada':'Withdrawn',
  'He comprobado que se puede publicar: autoría, personas que aparecen y contenido.':'I have checked it can be published: authorship, people shown and content.',
  'Qué has comprobado o por qué la retiras':'What you checked or why you withdraw it','Publicar en la galería':'Show in the gallery','Retirar y borrar':'Withdraw and delete',
  'Sí, retirar y borrar':'Yes, withdraw and delete','Volver':'Go back','La foto se borra y no se puede recuperar.':'The photo is deleted and cannot be recovered.',
  'La misma imagen aparece en otra candidatura.':'The same image appears in another entry.','Falta borrar el archivo. Repite la retirada.':'The file is still to be deleted. Withdraw again.',
  'Marca la comprobación y escribe qué has mirado.':'Tick the check and write what you checked.','Escribe el motivo.':'Write the reason.',
  'Anterior':'Previous','Siguiente':'Next','Trabajando…':'Working…','Hecho.':'Done.','Referencia':'Reference',
  'Voto popular':'Public vote','Votos recibidos':'Votes received','Abierto hasta':'Open until','Se abrirá al cerrar la lista.':'It opens when the list closes.',
  'Fijar la favorita del público':'Set the public favourite','Favorita del público':'Public favourite','Sin votos':'No votes',
  'Hay empate. Elige una y explica por qué.':'There is a tie. Choose one and explain why.','Elige':'Choose','Motivo de la decisión':'Reason for the decision',
  'No se pudo guardar. Recarga las fotos y repite.':'Could not save. Reload the photos and try again.','No tienes permiso para esta operación.':'You lack permission for this action.'
};
const estados={revision:'En revisión',publicada:'Publicada',retirada:'Retirada'};
const errores={derechos:'Marca la comprobación y escribe qué has mirado.',motivo:'Escribe el motivo.',desempate:'Hay empate. Elige una y explica por qué.',403:'No tienes permiso para esta operación.'};
const estilo=`
#studio .fs-acciones .ar-fotos{border:1px solid #c6bda9;border-radius:14px;background:#fffdf6;padding:18px}
#studio .fs-acciones .ar-fotos h3{margin:0;font:650 20px/1.25 system-ui;color:#211e18}
#studio .fs-acciones .ar-fotos h4{margin:0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-foto{border:1px solid #ddd4c2;border-radius:12px;background:#fff;overflow:hidden}
#studio .fs-acciones .ar-foto img{display:block;width:100%;height:auto;max-height:420px;object-fit:contain;background:#26231e}
#studio .fs-acciones .ar-foto>div{padding:0 14px 14px}
#studio .fs-acciones .ar-foto.ar-espera{border-color:#a3421a}
#studio .fs-acciones .ar-foto h4{overflow-wrap:anywhere}
#studio .fs-acciones label.ar-marca{display:flex;align-items:flex-start;gap:12px;min-height:44px;font-weight:400;cursor:pointer}
#studio .fs-acciones label.ar-marca input{flex:0 0 24px;width:24px;min-width:24px;height:24px;min-height:24px;margin:0;accent-color:#1f6b45}
#studio .fs-acciones .ar-aviso{color:#7a2c10;font-weight:600}
`;
function taller(I){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  return {el,tr,btn:(key,onclick,className='')=>tr('button',key,{onclick,type:'button',className}),campo:(key,input)=>el('label',{},tr('span',key),input)};
}
export function editorFotos({I,a,editable}){
  const {el,tr,campo}=taller(I);
  const formato=el('select',{name:'formato',disabled:!editable},tr('option','Un texto',{value:'texto'}),tr('option','Una foto',{value:'foto'}));
  formato.value=a.formato||'texto';
  const popular=el('input',{type:'checkbox',name:'popular',checked:!!a.popular,disabled:!editable});
  const horas=el('input',{type:'number',name:'horasPopular',min:1,max:FOTO.horas,step:1,value:a.popular?.horas||48,disabled:!editable});
  const casilla=campo('Horas de votación',horas),extra=el('div',{className:'ar-list'},tr('p','Cada foto se revisa antes de mostrarse. Hace falta la página para tus clientes.'),
    el('label',{className:'ar-marca'},popular,tr('span','Añadir voto popular')),tr('p','Empieza al cerrar la lista. Da una mención del público y no cambia el fallo del jurado ni los premios.'),casilla);
  const pinta=()=>{extra.hidden=formato.value!=='foto';casilla.hidden=!popular.checked};
  formato.onchange=popular.onchange=pinta;
  pinta();
  return {main:el('fieldset',{},el('style',{textContent:estilo}),campo('Participar con',formato),extra),
    datos:()=>formato.value==='foto'?{formato:'foto',...(popular.checked?{popular:{horas:horas.valueAsNumber}}:{})}:{}};
}
export function fotosStudio(I,request,a,cerrada){
  const {el,tr,btn,campo}=taller(I);
  const aviso=el('p',{role:'status',tabIndex:-1}),lista=el('div',{className:'ar-list'}),voto=el('div',{className:'ar-list'});
  const cargar=btn('Cargar fotos',()=>ver(0),'ar-main');
  const main=el('section',{className:'ar-list ar-fotos',tabIndex:-1},el('style',{textContent:estilo}),tr('h3','Fotos recibidas'),cargar,aviso,voto,lista);
  const ref={accionId:a.id,revision:a.revision},fecha=v=>new Date(v).toLocaleString(I.lang(),{timeZone:a.zona,dateStyle:'medium',timeStyle:'short'});
  let desde=0;
  const di=key=>aviso.replaceChildren(tr('span',key));
  async function pedir(op,datos){
    main.inert=true;
    di('Trabajando…');
    const r=await request(op,{...ref,datos});
    main.inert=false;
    return main.isConnected?r:null;
  }
  async function ver(offset,mensaje){
    const r=await pedir('obras',{offset});
    if(!r)return;
    if(!r.ok){di(errores[r.reason]||errores[r.status]||'No se pudo guardar. Recarga las fotos y repite.');return aviso.focus()}
    desde=offset;
    cargar.langKey='Recargar fotos';cargar.textContent=I.t(cargar.langKey);cargar.className='';
    aviso.replaceChildren(...(mensaje?[tr('strong',mensaje),' · ']:[]),tr('span','Por revisar'),' · '+r.pendientes);
    lista.replaceChildren(...r.items.map(tarjeta));
    if(!r.total)lista.append(tr('p','Todavía no hay fotos.'));
    if(offset)lista.append(btn('Anterior',()=>ver(offset-12)));
    if(offset+12<r.total)lista.append(btn('Siguiente',()=>ver(offset+12)));
    if(a.popular)popular(r);
    aviso.focus();
  }
  async function decidir(op,datos){
    const r=await pedir(op,datos);
    if(!r)return;
    if(r.ok)return ver(desde,r.archivo==='pendiente'?'Falta borrar el archivo. Repite la retirada.':'Hecho.');
    if(r.reason==='empate')return empate(r.empatadas);
    di(errores[r.reason]||errores[r.status]||'No se pudo guardar. Recarga las fotos y repite.');
    aviso.focus();
  }
  function tarjeta(o){
    const cuerpo=el('div',{className:'ar-list'},el('h4',{textContent:o.titulo}),el('p',{},tr('strong',estados[o.estado]),' · '+fecha(o.fecha)+' · ',tr('span','Referencia'),' '+o.referencia));
    const card=el('article',{className:'ar-list ar-foto'+(o.estado==='revision'?' ar-espera':'')});
    if(o.url)card.append(el('img',{src:o.url,alt:o.titulo,width:o.ancho,height:o.alto,decoding:'async',referrerPolicy:'no-referrer'}));
    card.append(cuerpo);
    if(o.repetida)cuerpo.append(tr('p','La misma imagen aparece en otra candidatura.',{className:'ar-aviso'}));
    if(o.sinBorrar)cuerpo.append(tr('p','Falta borrar el archivo. Repite la retirada.',{className:'ar-aviso'}));
    if(o.motivo)cuerpo.append(el('p',{textContent:o.motivo}));
    if(o.estado==='retirada'&&!o.sinBorrar)return card;
    const motivo=el('input',{maxLength:300,name:'motivoFoto'}),marca=el('input',{type:'checkbox',name:'derechos'}),zona=el('div',{className:'ar-list'});
    const acciones=()=>zona.replaceChildren(
      ...(o.estado==='revision'&&!cerrada?[btn('Publicar en la galería',()=>{
        if(!marca.checked||!motivo.value.trim()){di(errores.derechos);return aviso.focus()}
        decidir('obra',{id:o.id,decision:'publicar',derechos:true,motivo:motivo.value});
      },'ar-main')]:[]),
      btn('Retirar y borrar',()=>{
        if(!motivo.value.trim()){di(errores.motivo);return motivo.focus()}
        const volver=btn('Volver',acciones);
        zona.replaceChildren(tr('p','La foto se borra y no se puede recuperar.'),
          btn('Sí, retirar y borrar',()=>decidir('obra',{id:o.id,decision:'retirar',motivo:motivo.value}),'ar-main'),volver);
        volver.focus();
      }));
    if(o.estado==='revision'&&!cerrada)cuerpo.append(el('label',{className:'ar-marca'},marca,tr('span','He comprobado que se puede publicar: autoría, personas que aparecen y contenido.')));
    cuerpo.append(campo('Qué has comprobado o por qué la retiras',motivo),zona);
    acciones();
    return card;
  }
  function popular(r){
    voto.replaceChildren(tr('h4','Voto popular'));
    if(!r.hasta)return voto.append(tr('p','Se abrirá al cerrar la lista.'));
    voto.append(el('p',{},tr('span','Votos recibidos'),' · '+r.votos));
    if(r.resultado){
      const o=r.items.find(x=>x.id===r.resultado.obra);
      voto.append(el('p',{},tr('strong',r.resultado.obra?'Favorita del público':'Sin votos'),r.resultado.obra?' · '+(o?.titulo||r.resultado.obra.slice(0,8))+' · '+r.resultado.votos+' / '+r.resultado.total:''));
      if(r.resultado.motivo)voto.append(el('p',{textContent:r.resultado.motivo}));
    }else if(r.terminada)voto.append(btn('Fijar la favorita del público',()=>decidir('popular',{}),'ar-main'));
    else voto.append(el('p',{},tr('span','Abierto hasta'),' · '+fecha(r.hasta)));
  }
  function empate(obras){
    const elegida=el('select',{name:'favorita'},tr('option','Elige',{value:''})),motivo=el('input',{maxLength:300,name:'motivoPopular'});
    for(const o of obras)elegida.append(new Option(o.titulo+' · '+o.id.slice(0,4).toUpperCase(),o.id));
    voto.replaceChildren(tr('h4','Voto popular'),campo('Favorita del público',elegida),campo('Motivo de la decisión',motivo),
      btn('Fijar la favorita del público',()=>elegida.value&&motivo.value.trim()?decidir('popular',{id:elegida.value,motivo:motivo.value}):elegida.focus(),'ar-main'));
    di(errores.desempate);
    aviso.focus();
  }
  return main;
}
