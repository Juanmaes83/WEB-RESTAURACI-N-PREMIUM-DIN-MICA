import {escena,node} from '../comun/escena.mjs';
import {point,draft} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options={}){
 const book=draft(),dish=carta(options.menu,0).find(d=>d.id===options.dishId);
 let message='',preview=false;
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
     button(main,t('Editar','Edit'),()=>{preview=false;draw()});
     if(dish)result([dish]);
     return;
   }
   const input=node(main,'textarea');
   input.placeholder=t('Escribe aquí tu mensaje','Type your message');
   input.setAttribute('aria-label',input.placeholder);
   input.maxLength=180;input.value=message;
   const update=()=>{show.disabled=!message.trim()&&!book.strokes.length;undo.disabled=!book.strokes.length};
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
   const undo=button(main,t('Deshacer','Undo'),()=>{active=null;book.undo();paint();update()});
   button(main,t('Borrar','Clear'),()=>{active=null;book.clear();message=input.value='';paint();update()});
   const show=button(main,t('Vista previa','Preview'),()=>{preview=true;draw()},'primary');
   update();
   node(main,'p',t('Solo en esta pantalla. No se guarda ni se envía.','Only on this screen. Nothing is saved or sent.'));
 });
 return ()=>{message='';book.clear();close()};
}
