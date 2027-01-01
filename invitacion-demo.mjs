/* Ensayo de la invitación: contesta como el servidor, en el navegador y con datos FICTICIOS. ?estado=cerrada|llena|sin-red|no-existe|ajena · ?avance (reserva la fecha) · ?guia (qué ponerse, cómo llegar y textos en inglés) · ?preguntas (menores, cuidados, autobús y canción) · ?familia=4 (enlace de familia con sus plazas) · ?mesa (la mesa ya se enseña) · ?web&momento=reserva|invitacion|llegada|fiesta|noche|recuerdos (la web viva, C49) */
import {contentFrom,replyFrom} from './commerce/invitacion.mjs';
import {huella,soloFecha} from './commerce/invitacion-guia.mjs';
export const DEMO_ID='00000000-0000-4000-8000-00000000d3d3';
import {horaDe,momentoDe,webDe} from './commerce/web-evento.mjs';
import {horario} from './commerce/programa-evento.mjs';
const day=n=>{const d=new Date(Date.now()+n*864e5);return d.toISOString().slice(0,10)},K='invitacion-ensayo';
export function demoApi(q=new URLSearchParams(location.search)){
  if(q.has('web'))return webViva(q);
  const how=q.get('estado'),fail=(status,reason,x={})=>({status,ok:false,reason,...x}),read=()=>{try{return JSON.parse(sessionStorage.getItem(K))}catch{return null}};
  const conMesa=m=>m?.coming&&q.has('mesa')?{...m,tables:Array(1+m.extra).fill('Olivo')}:m;
  const guia=q.has('programa')?{zona:'Europe/Madrid',faq:'¿Dónde nos vemos? En el jardín del olivo.',actos:[
    {id:'a',dia:0,inicio:'13:30',fin:'14:00',titulo:'Bienvenida',lugar:'Patio'},
    {id:'b',dia:0,inicio:'14:00',titulo:'Comida',lugar:'Jardín del olivo',nota:'Buscad vuestra tarjeta en la mesa.'},
    {id:'c',dia:0,inicio:'17:15',titulo:'Brindis',lugar:'Terraza',cambio:true}
  ]}:{};
  const mas=q.has('guia')?{ropa:{nivel:'coctel',paleta:['#7c8f5a','#c98f6b','#e6d3a8','#5b2230'],suelo:['cesped','fresco'],nota:'El blanco se lo dejamos a Nuria.'},guia:{llegar:'Desde la plaza, cinco minutos a pie por la calle del río. La puerta verde.',aparcar:'Al lado del molino, gratis.',autobus:'Sale a las 13:00 de la estación y vuelve a las 20:00.',ayuda:'Llama a Marta: sale a buscarte.',tel:'600 000 000'},
    en:Object.fromEntries([['title','Las bodas de plata de Nuria y Tomás','Nuria and Tomás’s silver wedding'],['note','Veinticinco años y las mismas ganas de comer bien. Venid sin regalo: traed una foto antigua.','Twenty-five years and just as hungry. No presents: bring an old photo.'],['menu','Arroz al centro, pescado del día y tarta de la casa.','Rice to share, fish of the day and our own cake.'],['ropa','El blanco se lo dejamos a Nuria.','Leave the white to Nuria.'],['guia.llegar','Desde la plaza, cinco minutos a pie por la calle del río. La puerta verde.','From the square, five minutes on foot along the river street. The green door.']].map(([k,es,en])=>[k,[huella(es),en]]))}:{};
  const invitation=soloFecha(contentFrom({...guia,...mas,...(q.has('avance')?{avance:true,ciudad:'Sevilla'}:{}),...(q.has('mesa')?{camino:[['Olivo','Pasa la fuente y sigue el camino de piedra. Es la segunda a la derecha, bajo el árbol grande.']]}:{}),ask:q.has('preguntas')?['menores','cuidados','transporte','cancion']:[],title:'Las bodas de plata de Nuria y Tomás',hosts:'Nuria y Tomás',time:'14:00',place:'Casa Aurora, en el jardín del olivo',note:'Veinticinco años y las mismas ganas de comer bien. Venid sin regalo: traed una foto antigua.',menu:'Arroz al centro, pescado del día y tarta de la casa.',look:'jardin',kind:'boda',style:q.get('estilo')||'jardin',open:q.get('abrir')||'caja',font:'playfair',carta:q.get('carta')||'gourmet',mano:true,choose:[{label:'Plato principal',options:[{label:'Paella de marisco',allergens:['crustaceos','moluscos','pescado'],photo:'assets/carta-pop/plato-paella.webp'},{label:'Carrillera al vino tinto',allergens:['sulfitos'],photo:'assets/biblioteca/carnes/carrillera-vino.webp'},{label:'Arroz de verduras'}]},{label:'Postre',options:[{label:'Tarta de queso',allergens:['gluten','huevos','lacteos'],photo:'assets/biblioteca/postres/tarta-queso.webp'},{label:'Fruta de temporada',allergens:[]}]}],house:'Casa Aurora',brand:'#5b2230'}));
  return async(action,b={})=>{
    await new Promise(r=>setTimeout(r,180));if(how==='sin-red')throw new TypeError('sin red');if(how==='no-existe')return fail(404,'invitation');
    if(action==='invitacionVer')return {status:200,ok:true,invitation,event:q.has('programa')||q.has('hoy')?day(0):day(40),closes:day(30),open:how!=='cerrada',mine:conMesa(read()),...(+q.get('familia')?{unit:'Familia Prado',seats:+q.get('familia')}:{}),...(how==='ajena'?{personal:true}:{})};
    if(action==='invitacionBorrar'){sessionStorage.removeItem(K);return {status:200,ok:true}}
    const r=replyFrom(b);if(!r.ok)return fail(422,'form',{field:r.field});if(how==='cerrada')return fail(410,'closed');if(how==='llena'&&r.reply.coming)return fail(409,'full');
    if(+q.get('familia')&&r.reply.coming&&1+r.reply.extra>+q.get('familia'))return fail(409,'seats',{seats:+q.get('familia')});if(how==='ajena')return fail(409,'personal');const {consent,...mine}=r.reply;sessionStorage.setItem(K,JSON.stringify(mine));return {status:200,ok:true,mine:conMesa(mine)};
  };
}

/* la web viva: la misma familia, la misma fiesta y la misma fecha en los seis momentos. Contesta lo que contestaría el servidor, con la hora que toca */
function webViva(q){
  /* B65 · ?brindis=25 (segundos) o una hora larga */
  const nace=Date.now(),b65=Number(q.get('brindis')),toca=b65>0?b65<1e6?nace+b65*1e3:b65:0;
  const con=new URLSearchParams(q);con.delete('web');for(const k of ['programa','guia'])con.set(k,'');if(!con.get('familia'))con.set('familia','4');con.set('mesa','');
  const base=demoApi(con),av=new URLSearchParams(con);av.set('avance','');const avance=demoApi(av),event=day(40);
  return async(action,b)=>{
    if(action==='hora')return {ok:true,at:Date.now()};if(action!=='invitacionVer')return base(action,b);
    const k=momentoDe(q),r=await(k==='reserva'?avance:base)(action,b);if(!r.ok)return r;
    const f=horario(r.invitation.actos?.length?r.invitation:(await base('invitacionVer')).invitation,event).filas,ini=f[0].desde,S={startsAt:new Date(ini).toISOString(),endsAt:new Date(ini+11.5*36e5).toISOString(),expiresAt:new Date(ini+20*864e5).toISOString()},now=horaDe(k,S,Date.now()),reveal=Date.parse(S.endsAt)+35*36e5;
    /* quien entra directamente en la fiesta sin haber contestado ve a la familia de muestra, ya confirmada */
    if(!r.mine&&now>=ini)r.mine={name:'Familia Prado',coming:true,extra:3,picks:[{'plato-principal':'paella-de-marisco',postre:'tarta-de-queso'},{'plato-principal':'carrillera-al-vino-tinto',postre:'tarta-de-queso'},{'plato-principal':'arroz-de-verduras'},{'plato-principal':'paella-de-marisco'}],guests:[{name:'Leo'},{name:'Inés'},{name:'Carmen'}],tables:Array(4).fill('Olivo')};
    const si=r.mine?.coming===true,mine=r.mine&&(k==='llegada'||k==='fiesta'?r.mine:(({tables,...m})=>m)(r.mine)),open=k==='invitacion'&&r.open;
    return {...r,event,closes:day(30),open,mine,reveal,fotos:13,web:{...(toca&&now>=ini&&now<Date.parse(S.endsAt)?{brindis:now+toca-Date.now()}:{}),...webDe(S,now,{avance:k==='reserva',mine,tiene:{save:true,rsvp:open,answer:true,program:true,guide:true,myTable:si,camera:true,voice:true,reveal:now<reveal,album:now>=reveal,book:true}})}};
  };
}
