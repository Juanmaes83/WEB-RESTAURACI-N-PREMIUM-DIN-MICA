import {camposPublicos,fuentes,rutaFicha} from './commerce/acciones-ficha.mjs';

export function prepararFicha({I,a,f,donde=f,editable,label,el,button,projectId,visitas,message}){
  I.add({
    'Página para tus clientes':'Page for your customers','Quién la ve':'Who sees it','Nadie todavía':'Nobody yet','Todos, en cuanto la actives':'Everyone, as soon as you activate it',
    'La página enseña el título, el premio o el descuento, cómo funciona y las bases. No pongas datos de personas.':
      'The page shows the title, the prize or discount, how it works and the terms. Do not include personal details.',
    'Quién lo organiza':'Who runs it','Quién puede participar: edad, lugar y requisitos':'Who can enter: age, place and requirements',
    'Qué haces con sus datos':'What you do with their data','Cómo contactar contigo, sin poner un correo':'How to reach you, without an email address',
    'Cómo se decide y se avisa, o cómo se aplica el descuento':'How it is decided and announced, or how the discount applies',
    'Cómo se recoge':'How to collect it','Origen del enlace':'Link source','Enlace a las bases':'Terms link',
    'Copiar enlace':'Copy link','Enlace copiado.':'Link copied.','Selecciona y copia el enlace.':'Select and copy the link.',
    'Visitas por enlace':'Visits by link','Todavía no hay visitas.':'No visits yet.',
    'Cada apertura cuenta, incluso si se reenvía el enlace.':'Every visit counts, including forwarded links.',
    'Invitación':'Invitation','Respuesta a un comentario':'Comment reply','Sin identificar':'Unknown','Mesa':'Table','Anuncio':'Announcement','Recordatorio':'Reminder','Resultado':'Result'
  });
  const title={organizador:'Quién lo organiza',requisitos:'Quién puede participar: edad, lugar y requisitos',privacidad:'Qué haces con sus datos',
    contacto:'Cómo contactar contigo, sin poner un correo',resolucion:'Cómo se decide y se avisa, o cómo se aplica el descuento',
    reclamacion:'Cómo se recoge'};
  function campo(parent,text,control){
    const l=el('label');l.append(label('span',text),control);parent.append(l);
  }
  const enabled=el('select',{name:'publicarFicha',disabled:!editable});
  enabled.append(label('option','Nadie todavía',{value:'no'}),label('option','Todos, en cuanto la actives',{value:'si'}));
  enabled.value=a.ficha?'si':'no';
  campo(donde,'Quién la ve',enabled);
  const fields=el('fieldset'),inputs={};
  fields.append(label('p','La página enseña el título, el premio o el descuento, cómo funciona y las bases. No pongas datos de personas.'));
  for(const [key,maxLength] of Object.entries(camposPublicos)){
    inputs[key]=el(maxLength>200?'textarea':'input',{name:key,maxLength,disabled:!editable,value:a.ficha?.[key]||''});
    campo(fields,title[key],inputs[key]);
  }
  const toggle=()=>{fields.hidden=fields.disabled=enabled.value!=='si'};
  enabled.onchange=toggle;toggle();donde.append(fields);
  const datos=()=>fields.hidden?{}:{ficha:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]))};
  if(editable||!a.ficha)return {datos};
  const source=el('select',{name:'origenEnlace'});
  const names={instagram:'Instagram',facebook:'Facebook',whatsapp:'WhatsApp',tiktok:'TikTok',google:'Google',youtube:'YouTube',web:'Web',mesa:'Mesa',
    desconocido:'Sin identificar',anuncio:'Anuncio',aviso:'Recordatorio',recordatorio:'Recordatorio',resultado:'Resultado',qr:'QR',invitacion:'Invitación',respuesta:'Respuesta a un comentario'};
  for(const k of fuentes)source.append(k==='mesa'?label('option','Mesa',{value:k}):new Option(names[k],k));
  source.value='web';
  const link=el('input',{readOnly:true,type:'url'});
  const url=content=>new URL(rutaFicha(projectId,a.slug,{source:source.value,content}),location.origin).href;
  function refresh(content='anuncio'){link.value=url(content)}
  if(['activa','programada','cerrada'].includes(a.estado)){
    campo(f,'Origen del enlace',source);
    campo(f,'Enlace a las bases',link);
    source.onchange=()=>refresh((f).querySelector('[name=finalidad]')?.value);
    refresh();
    f.append(button('Copiar enlace',async()=>{
      try{await navigator.clipboard.writeText(link.value);message('Enlace copiado.')}
      catch{message('Selecciona y copia el enlace.');link.focus();link.select()}
    }));
  }
  if(visitas){
    f.append(label('strong','Visitas por enlace'),label('p','Cada apertura cuenta, incluso si se reenvía el enlace.'));
    if(!visitas.length)f.append(label('p','Todavía no hay visitas.'));
    for(const row of visitas){
      const item=el('p');
      for(const k of [row.origen,row.contenido]){
        item.append(['mesa','desconocido','anuncio','aviso','recordatorio','resultado','invitacion','respuesta'].includes(k)?label('span',names[k]):names[k],' · ');
      }
      item.append(String(row.total));f.append(item);
    }
  }
  return {datos,url,refresh};
}
