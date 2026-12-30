// AR16 · Traer comentarios de una cuenta autorizada, página a página. Se puede parar y continuar sin perder lo leído.
import {condiciones} from './commerce/acciones-reglas.mjs';
const idiomas={
  'Traer comentarios de una cuenta':'Fetch comments from an account','Buscando cuentas…':'Looking for accounts…',
  'No hay ninguna cuenta autorizada para este local. Mantén la inscripción de la página si está en las bases, o importa un CSV autorizado.':'There is no authorised account for this venue. Keep the page entry form if the terms include it, or import an authorised CSV.',
  'Publicación':'Post','Traer comentarios':'Fetch comments','Continuar la lectura':'Continue reading','Leyendo comentarios…':'Reading comments…',
  'La primera lectura fija las reglas de esta red. Comprueba las bases antes de empezar.':'The first read locks the rules for this network. Check the terms before starting.',
  'Seguir la cuenta, dar me gusta, compartir o publicar una historia no se puede comprobar aquí. No lo uses para descartar a nadie.':'Following the account, liking, sharing or posting a story cannot be verified here. Do not use it to rule anyone out.',
  'Lectura completa':'Read complete','Lectura a medias':'Partial read','Comentarios guardados':'Comments saved','Repetidos':'Repeated','Editados después':'Edited later','Leído hasta':'Read up to',
  'Antes de cerrar, vuelve a traer los comentarios para llegar al final del plazo.':'Before closing, fetch the comments again to reach the end of the entry period.',
  'La red pide esperar hasta':'The network asks to wait until','La red ha retirado el permiso. Lo guardado se conserva.':'The network withdrew permission. What was saved is kept.',
  'La red no responde. Lo guardado se conserva.':'The network is not responding. What was saved is kept.','La red ha enviado datos que no se entienden. Lo guardado se conserva.':'The network sent data that could not be read. What was saved is kept.',
  'La publicación supera los 5000 comentarios que admite el ensayo.':'The post exceeds the 5000 comments this trial supports.',
  'La lectura no ha terminado y la lista no se puede cerrar.':'The read is not finished, so the list cannot be closed.',
  'Esta cuenta no permite leer comentarios.':'This account does not allow reading comments.','Las reglas no coinciden con la primera lectura de esta red.':'The rules do not match the first read of this network.',
  'La red no permite comprobar una de estas condiciones.':'The network cannot verify one of these conditions.','El plazo todavía no ha empezado.':'The entry period has not started yet.',
  'Esta forma de participar no admite comentarios.':'This way of entering does not accept comments.','No se pudo leer. Lo guardado se conserva. Vuelve a intentarlo.':'Could not read. What was saved is kept. Try again.'
};
const fallos={permiso:'La red ha retirado el permiso. Lo guardado se conserva.',red:'La red no responde. Lo guardado se conserva.',formato:'La red ha enviado datos que no se entienden. Lo guardado se conserva.',tope:'La publicación supera los 5000 comentarios que admite el ensayo.'};
const errores={cuenta:'Esta cuenta no permite leer comentarios.',permiso:'Esta cuenta no permite leer comentarios.',reglas:'Las reglas no coinciden con la primera lectura de esta red.',condicion:'La red no permite comprobar una de estas condiciones.',
  plazo:'El plazo todavía no ha empezado.',metodo:'Esta forma de participar no admite comentarios.'};
export function lecturaComentarios({I,pedir,a,alTerminar}){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const campo=(key,input)=>el('label',{},tr('span',key),input);
  const fecha=v=>new Date(v).toLocaleString(I.lang(),{timeZone:a.zona,dateStyle:'short',timeStyle:'short'});
  const cuerpo=el('div',{className:'ar-list'}),aviso=el('p',{role:'status',tabIndex:-1});
  const main=el('details',{className:'ar-fuentes'},tr('summary','Traer comentarios de una cuenta'),cuerpo,aviso);
  let datos=null,ocupado=false;
  const di=(...hijos)=>aviso.replaceChildren(...hijos);
  async function cargar(){
    di(tr('span','Buscando cuentas…'));
    const r=await pedir('fuentes');
    if(!main.isConnected)return;
    di();
    if(!r.ok)return di(tr('span','No se pudo leer. Lo guardado se conserva. Vuelve a intentarlo.'));
    datos=r;pinta();
  }
  function pinta(){
    const opciones=datos.proveedores.flatMap(p=>p.cuentas.filter(c=>c.permiso).flatMap(c=>c.publicaciones.map(x=>({proveedor:p.id,cuenta:c.id,publicacion:x.id,nombre:c.nombre+' · '+x.nombre}))));
    if(!opciones.length)return cuerpo.replaceChildren(tr('p','No hay ninguna cuenta autorizada para este local. Mantén la inscripción de la página si está en las bases, o importa un CSV autorizado.'));
    const elegir=el('select',{name:'publicacion'},...opciones.map((o,i)=>new Option(o.nombre,i)));
    const palabra=el('input',{name:'palabra',maxLength:60}),menciones=el('input',{name:'menciones',type:'number',min:0,max:10,value:'0'}),
      respuestas=el('select',{name:'respuestas'},tr('option','No',{value:'0'}),tr('option','Sí',{value:'1'})),excluir=el('input',{name:'excluir'});
    const estado=el('div',{className:'ar-list'}),boton=el('button',{type:'button'});
    const suya=()=>{const o=opciones[elegir.value];return datos.lecturas.filter(l=>l.proveedor===o.proveedor&&l.cuenta===o.cuenta&&l.publicacion===o.publicacion)};
    function muestra(){
      const suyas=suya(),ultima=suyas.at(-1),fijas=datos.lecturas.find(l=>l.proveedor===opciones[elegir.value].proveedor)?.reglas;
      const nombre=ultima&&!ultima.completa?'Continuar la lectura':'Traer comentarios';
      boton.langKey=nombre;boton.textContent=I.t(nombre);
      boton.disabled=ocupado||!!(ultima?.completa&&ultima.final);
      if(fijas){palabra.value=fijas.palabra;menciones.value=fijas.menciones;respuestas.value=fijas.respuestas?'1':'0';excluir.value=fijas.excluir.join(', ')}
      for(const x of [palabra,menciones,respuestas,excluir])x.disabled=ocupado||!!fijas;
      elegir.disabled=ocupado;
      estado.replaceChildren();
      if(!ultima)return;
      const suma=k=>suyas.reduce((n,l)=>n+l[k],0),dl=el('dl',{className:'ar-lectura'});
      for(const [k,v] of [['Comentarios guardados',suma('leidas')],['Repetidos',suma('repetidas')],...(suma('cambiadas')?[['Editados después',suma('cambiadas')]]:[]),['Leído hasta',fecha(ultima.corte)]])dl.append(el('div',{},tr('dt',k),el('dd',{textContent:v})));
      estado.append(tr('strong',ultima.completa?'Lectura completa':'Lectura a medias'),dl);
      if(!ultima.completa){
        if(ultima.espera)estado.append(el('p',{},tr('span','La red pide esperar hasta'),' '+new Date(ultima.espera).toLocaleTimeString(I.lang(),{timeZone:a.zona})));
        else if(ultima.fallo&&fallos[ultima.fallo])estado.append(tr('p',fallos[ultima.fallo]));
        estado.append(tr('p','La lectura no ha terminado y la lista no se puede cerrar.'));
      }else if(!ultima.final)estado.append(tr('p','Antes de cerrar, vuelve a traer los comentarios para llegar al final del plazo.'));
    }
    async function leer(){
      let reglas;
      try{reglas=condiciones({palabra:palabra.value.trim(),menciones:Number(menciones.value),respuestas:respuestas.value==='1',excluir:excluir.value.split(',').map(x=>x.trim()).filter(Boolean)})}
      catch{return palabra.focus()}
      const {nombre,...ref}=opciones[elegir.value];
      ocupado=true;di(tr('span','Leyendo comentarios…'));muestra();
      let r,ultima;
      // Cada vuelta guarda una página. Si se cierra la pestaña, la siguiente lectura sigue donde quedó.
      do{
        r=await pedir('leer',{...ref,reglas});
        if(!main.isConnected)return;
        if(!r.ok)break;
        datos.lecturas=r.lecturas;ultima=suya().at(-1);
        muestra();
      }while(!ultima.completa&&!ultima.fallo&&!ultima.espera);
      ocupado=false;di();muestra();
      if(!r.ok)di(tr('span',errores[r.reason]||'No se pudo leer. Lo guardado se conserva. Vuelve a intentarlo.'));
      else await alTerminar();
      if(main.isConnected){main.open=true;(r.ok?estado:aviso).focus()}
    }
    estado.tabIndex=-1;
    elegir.onchange=muestra;boton.onclick=leer;
    cuerpo.replaceChildren(el('style',{textContent:'#studio .fs-acciones .ar-lectura{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0}#studio .fs-acciones .ar-lectura div{background:#f3eee2;border-radius:10px;padding:10px 12px}#studio .fs-acciones .ar-lectura dt{font-size:14px;color:#544d42}#studio .fs-acciones .ar-lectura dd{margin:0;font:650 18px/1.3 system-ui;color:#211e18}'}),
      tr('p','La primera lectura fija las reglas de esta red. Comprueba las bases antes de empezar.'),campo('Publicación',elegir),
      campo('Palabra completa',palabra),campo('Menciones distintas',menciones),campo('Admitir respuestas',respuestas),campo('Excluir ID de autor, separados por comas',excluir),
      tr('p','Seguir la cuenta, dar me gusta, compartir o publicar una historia no se puede comprobar aquí. No lo uses para descartar a nadie.'),boton,estado);
    muestra();
  }
  main.ontoggle=()=>{if(main.open&&!datos)cargar()};
  return main;
}
