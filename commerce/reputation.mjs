/* FS17 · Contacto y reputación — MODELO (puro, sin red).

   · Formulario de contacto: asunto, mensaje y consentimiento informado. En la tienda de ensayo
     NO se envía nada (commerce/contact-form.mjs). El envío real va en el servidor con validación,
     límite de solicitudes y entrega a un canal autorizado (fichas 46, 47 y 50; 05).
   · `deliver()` es el contrato del envío: si el canal falla, el resultado NUNCA es «enviado».
   · Reseñas: una reseña verificada se asocia a una visita o compra comprobable; las pendientes
     de moderación no cuentan en la media; un perfil sin compra no obtiene insignia.
   · Todo texto de clientes se trata como TEXTO literal (textContent), nunca como HTML ni órdenes.
   · Las respuestas se preparan con los borradores de la ficha 29 y las publica una persona. */

const text=v=>String(v??'').trim();
export const SUBJECTS=['reserva','pedido','alergenos','evento','otro'];
export const LIMITS={message:1000,name:80};

export function validateContact(v){
  const errors={};
  const subject=text(v?.subject),message=text(v?.message),name=text(v?.name),reply=text(v?.reply);
  if(!SUBJECTS.includes(subject))errors.subject='Elige un asunto.';
  if(message.length<10)errors.message='Escribe al menos 10 caracteres.';
  else if(message.length>LIMITS.message)errors.message=`Máximo ${LIMITS.message} caracteres.`;
  if(name.length>LIMITS.name)errors.name=`Máximo ${LIMITS.name} caracteres.`;
  if(reply&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply)&&!/^\+?\d[\d\s]{7,}$/.test(reply))errors.reply='Escribe un correo o un teléfono válidos, o déjalo vacío.';
  if(v?.consent!==true)errors.consent='Necesitamos tu permiso para tratar el mensaje.';
  return {ok:!Object.keys(errors).length,errors,value:{subject,message,name,reply}};
}

/* contrato del envío: channel(value) resuelve {id} o lanza. Límite por remitente y ventana. */
export function memoryContact({channel,now=()=>Date.now(),max=3,windowMs=10*60000}){
  const hits=new Map();
  return {
    async deliver(sender,form){
      const v=validateContact(form);if(!v.ok)return {state:'invalid',errors:v.errors};
      const list=(hits.get(sender)||[]).filter(t=>now()-t<windowMs);
      if(list.length>=max)return {state:'limited'};
      list.push(now());hits.set(sender,list);
      if(!channel)return {state:'not-connected'};
      try{const r=await channel(v.value);return r?.id?{state:'sent',id:r.id}:{state:'failed'}}
      catch{return {state:'failed'}}
    }
  };
}

/* reseñas: {id, rating 1–5, text, status:'pending'|'approved'|'rejected', proof?:{kind:'order'|'visit', ref}} */
export function reviewStats(reviews,{verifiedRefs=new Set()}={}){
  const approved=reviews.filter(r=>r.status==='approved'&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
  const avg=approved.length?Math.round(approved.reduce((s,r)=>s+r.rating,0)/approved.length*10)/10:null;
  return {average:avg,count:approved.length,pending:reviews.filter(r=>r.status==='pending').length,
    items:approved.map(r=>({id:r.id,rating:r.rating,text:text(r.text),verified:!!(r.proof&&verifiedRefs.has(`${r.proof.kind}:${r.proof.ref}`))}))};
}
