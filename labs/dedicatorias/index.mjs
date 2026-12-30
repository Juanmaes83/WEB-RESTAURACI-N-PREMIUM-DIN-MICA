import {escena,node} from '../comun/escena.mjs';
import {point,draft} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options={}){
 const book=draft(),dish=carta(options.menu,0).find(d=>d.id===options.dishId);
 let message='',preview=false;
 // Lo último que recibió el anfitrión: la misma dedicatoria no se manda dos veces.
 const enviado={clave:null},clave=()=>JSON.stringify([message,book.strokes]);
 const cleared=[];
 const canSave=options.allowDownload===true;
 const canBook=options.allowBook===true&&!!options.ref?.id&&typeof options.onAction==='function';
 const close=escena(host,options,'EX11',new URL('./style.css',import.meta.url),({main,draw,t,button,result})=>{
   node(main,'h1',preview?t('Para ti','For you'):t('Una dedicatoria','A dedication'));
   const canvas=node(main,'canvas');
   canvas.width=900;canvas.height=450;
   canvas.setAttribute('aria-label',t('Dibujo libre. También puedes escribir un mensaje.','Free drawing. You can also type a message.'));
   const pen=canvas.getContext('2d');
   pen.strokeStyle='#7d3044';pen.lineCap='round';pen.lineWidth=7;
   function segment([x,y],[u,v]){
     pen.beginPath();pen.moveTo(x*900,y*450);pen.lineTo(u*900,v*450);pen.stroke();
   }
   function paint(){
     pen.clearRect(0,0,900,450);
     for(const stroke of book.strokes)stroke.forEach((p,i)=>segment(stroke[i-1]||p,p));
   }
   paint();
   if(preview){
     node(main,'p',message,'message');
     sharing({main,canvas,message,button,t,options,canSave,canBook,enviado,clave:clave()});
     button(main,t('Editar','Edit'),()=>{preview=false;draw()});
     if(dish)result([dish]);
     return;
   }
   const input=node(main,'textarea');
   input.placeholder=t('Escribe aquí tu mensaje','Type your message');
   input.setAttribute('aria-label',input.placeholder);
   input.maxLength=180;input.value=message;
   const update=()=>{show.disabled=!message.trim()&&!book.strokes.length;undo.disabled=!book.strokes.length&&!cleared.length};
   input.oninput=()=>{message=input.value;update()};
   let active=null;
   const pos=e=>point(e.clientX,e.clientY,canvas.getBoundingClientRect());
   canvas.onpointerdown=e=>{
     if(active!==null||e.button!==0)return;
     active=e.pointerId;canvas.setPointerCapture(active);
     const p=pos(e);book.strokes.push([p]);segment(p,p);update();
   };
   canvas.onpointermove=e=>{
     if(active!==e.pointerId)return;
     const stroke=book.strokes.at(-1),p=pos(e);
     segment(stroke.at(-1),p);stroke.push(p);
   };
   canvas.onlostpointercapture=e=>{if(active===e.pointerId)active=null};
   const undo=button(main,t('Deshacer','Undo'),()=>{
     active=null;
     if(book.strokes.length)book.undo();
     else if(cleared.length){
       const previous=cleared.pop();
       book.strokes.push(...previous.strokes);
       message=input.value=previous.message;
     }
     paint();update();
   });
   button(main,t('Borrar','Clear'),()=>{
     active=null;
     if(message||book.strokes.length)cleared.push({message,strokes:book.strokes.slice()});
     book.clear();message=input.value='';paint();update();
   });
   const show=button(main,t('Vista previa','Preview'),()=>{preview=true;draw()},'primary');
   update();
   node(main,'p',canBook?t('En la vista previa puedes dar permiso para compartir la imagen con el libro.','In preview you can agree to share the image with the guestbook.'):
     canSave?t('Puedes guardar la imagen en tu dispositivo.','You can save the image on your device.'):t('Solo en esta pantalla. No se guarda ni se envía.','Only on this screen. Nothing is saved or sent.'));
 });
 return ()=>{message='';enviado.clave=null;cleared.length=0;book.clear();close()};
}

// El lienzo de exportación es independiente del editor y solo contiene datos locales.
function png(canvas,message,brand){
 const out=document.createElement('canvas');
 out.width=960;
 const ctx=out.getContext('2d');
 const font='36px serif';
 ctx.font=font;
 const lines=[];
 for(const paragraph of message.split('\n')){
   // Se corta por palabras. Solo una palabra más ancha que la hoja se parte por letras.
   let line='';
   for(const word of paragraph.split(/(?<=\s)/)){
     if(line&&ctx.measureText((line+word).trimEnd()).width>850){lines.push(line.trimEnd());line=''}
     for(const c of word){
       if(ctx.measureText((line+c).trimEnd()).width>850){lines.push(line);line=''}
       line+=c;
     }
   }
   lines.push(line);
 }
 out.height=640+lines.length*50;
 ctx.fillStyle='#ffedd5';ctx.fillRect(0,0,out.width,out.height);
 ctx.drawImage(canvas,30,30);
 ctx.fillStyle='#64243c';ctx.font=font;ctx.textAlign='center';
 lines.forEach((s,i)=>ctx.fillText(s,480,525+i*50,860));
 ctx.font='bold 30px sans-serif';ctx.fillText(brand||'',480,out.height-48,860);
 return new Promise((resolve,reject)=>out.toBlob(blob=>blob?resolve(blob):reject(Error('PNG')),'image/png'));
}

function sharing({main,canvas,message,button,t,options,canSave,canBook,enviado,clave}){
 const status=node(main,'p');status.role='status';
 if(canSave)button(main,t('Guardar imagen','Save image'),async()=>{
   try{
     const blob=await png(canvas,message,options.brand);
     if(!main.isConnected)return;
     const link=document.createElement('a');
     link.href=URL.createObjectURL(blob);link.download='dedicatoria.png';
     link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   }catch{status.textContent=t('No se pudo guardar la imagen.','Could not save image.')}
 });
 if(!canBook)return;
 const label=node(main,'label');
 const consent=node(label,'input');consent.type='checkbox';consent.checked=false;
 node(label,'span',t('Autorizo compartir esta imagen con el libro de celebraciones.','I agree to share this image with the celebration book.'));
 const send=button(main,t('Dejarla en el libro','Add to guestbook'),async()=>{
   if(!consent.checked||send.disabled)return;
   send.disabled=consent.disabled=true;
   status.textContent='';
   try{
     const image=await png(canvas,message,options.brand);
     if(!main.isConnected||!consent.checked)return;
     await options.onAction({experience:'EX11',action:'libro',ids:[],ref:options.ref,image});
     enviado.clave=clave;
     status.textContent=t('Solicitud recibida.','Request received.');
   }catch{
     status.textContent=t('No se pudo compartir. Puedes volver a intentarlo.','Could not share. Please try again.');
     send.disabled=consent.disabled=false;
   }
 },'primary');
 send.disabled=true;
 if(enviado.clave===clave){consent.disabled=true;status.textContent=t('Solicitud recibida.','Request received.')}
 consent.onchange=()=>{send.disabled=!consent.checked};
}
