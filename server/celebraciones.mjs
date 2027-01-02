/* Celebraciones · lote D (28/12/2026). Dormido salvo CELEBRACIONES_TEST=1 y nunca en Producción.
   D1 · El Libro de tu Celebración (candidata supabase/candidates/restaurant_celebrations.sql):
     POST /api/quotes {restaurantId, action:'libroAbrir', book, code}        → el libro y un pase de 2 horas
     POST /api/quotes {restaurantId, action:'libroFoto', book, pass, photo}  → una foto. Sin photo: solo si el pase sigue valiendo
     POST /api/quotes {restaurantId, action:'libroDedicar', book, pass, text, author, firma, consent} → deja una dedicatoria a la espera del dueño (candidata restaurant_celebration_notes.sql)
     El enlace solo no abre nada. El código y el pase nunca se guardan: solo su huella. Cerrar el libro corta los pases en el acto.
   D2 · Tu fiesta, antes de pagarla (candidata restaurant_party_quotes.sql):
     {action:'fiestaCarta'} → salas y menús publicados · {action:'fiestaCalcular', …} → importe de ahora, sin guardar
     {action:'fiestaGuardar', …} → presupuesto con caducidad · {action:'fiestaVer', id} → el guardado y si sigue vigente
   B33 · Propuestas (candidata restaurant_party_proposals.sql; apagadas mientras el dueño no marque su casilla, modules.fiesta.propuestas): fiestaGuardar con `from` guarda otra versión · {action:'fiestaAceptar', id, total} → un sí, sin cobrar ni reservar
   C33 · La invitación en un enlace (candidata restaurant_invitations.sql, reglas en commerce/invitacion.mjs):
     {action:'invitacionVer', invitation, key?} → la invitación y la respuesta propia · {action:'invitacionResponder', invitation, key, name, coming, extra, diet, consent, picks}
     {action:'invitacionBorrar', invitation, key} → borra la respuesta propia. Quién más viene no sale nunca por aquí; de la llave solo se guarda su huella.
   C34 · E2 y E3 (candidata restaurant_invitation_day.sql, reglas en commerce/evento.mjs):
     {action:'eventoVer', invitation, role:'organizer'|'door'|'kitchen', key} → el evento para quien organiza (sin alergias, con el presupuesto unido), para la puerta o para cocina (platos y alergias)
     {action:'eventoAcceso', invitation, key, to:'camera'|'voice'} → el pase de esa familia para la cámara o las voces (C49, fase 4)
     {action:'eventoLlegada', invitation, key, marks} → apunta quién ha llegado y devuelve la lista al día
     El importe lo calcula siempre M13 con la carta publicada. No reserva mesas, no cobra y no guarda datos del cliente. */
import {moduleOn} from './encendido.mjs';
import {acceso} from './pase-evento.mjs';
import {createRequire} from 'node:module';
import {createHash,randomBytes} from 'node:crypto';
import {partyFrom,partyQuote,standing} from '../commerce/fiesta.mjs';
import {contentFrom,firmaFrom,replyFrom} from '../commerce/invitacion.mjs';
import {soloFecha,soloMesas} from '../commerce/invitacion-guia.mjs';
import {tablesFrom} from '../commerce/evento-mesas.mjs';
import {QUOTE,boardFrom,marksFrom} from '../commerce/evento.mjs';
import {webPublica} from '../commerce/web-evento.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js');
export const celebracionesEnabled=(e=process.env,id)=>moduleOn('CELEBRACIONES_TEST',id,e);
export const ACTIONS=['hora','eventoAcceso','libroAbrir','libroFoto','libroDedicar','fiestaCarta','fiestaCalcular','fiestaGuardar','fiestaVer','fiestaAceptar','invitacionVer','invitacionResponder','invitacionBorrar','eventoVer','eventoLlegada'];
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,PASS=/^[A-Za-z0-9_-]{32}$/,SLOT=/^[a-z0-9]{1,12}$/,hash=s=>createHash('sha256').update(s).digest('hex');
const fail=(status,reason,extra={})=>({status,ok:false,reason,...extra});
export function libroService({rpc,newPass=()=>randomBytes(24).toString('base64url')}){
  const WHY={code:403,wait:429,closed:410,expired:410};
  return {
    async open(restaurantId,{book,code}){
      const c=String(code??'').slice(0,60);if(!UUID.test(String(book||''))||!/[a-z0-9]/i.test(c))return fail(403,'code');
      const pass=newPass(),r=await rpc('restaurant_celebration_open',{p_restaurant:restaurantId,p_id:book,p_code:c,p_pass_hash:hash(pass)});
      if(!r||r.error)return fail(WHY[r?.error]||403,r?.error||'code',r?.seconds?{seconds:r.seconds}:{});
      return {status:200,ok:true,book:r.content,photos:r.photos,pass};
    },
    async photo(restaurantId,{book,pass,photo}){
      if(!UUID.test(String(book||''))||!PASS.test(String(pass||''))||(photo!=null&&!SLOT.test(String(photo))))return fail(403,'pass');
      const r=await rpc('restaurant_celebration_photo',{p_restaurant:restaurantId,p_id:book,p_pass_hash:hash(pass),p_slot:photo??null});
      if(!r||r.error)return fail(r?.error==='photo'?404:403,r?.error||'pass');
      return photo==null?{status:200,ok:true}:{status:200,ok:true,mime:r.mime,data:r.data};
    },
    async leave(restaurantId,{book,pass,text,author,firma,consent}){
      if(!UUID.test(String(book||''))||!PASS.test(String(pass||'')))return fail(403,'pass');if(consent!==true)return fail(422,'consent');
      const words=typeof text==='string'?text.replace(/\r/g,'').replace(/[^\S\n]+/g,' ').replace(/\n{3,}/g,'\n\n').trim():'',who=typeof author==='string'?author.replace(/\s+/g,' ').trim():'',line=firmaFrom(firma);
      if(!words||words.length>600||!who||who.length>60||/[\0-\x09\x0b-\x1f]/.test(words+who)||(firma&&!line))return fail(422,'form');
      const r=await rpc('restaurant_celebration_note_leave',{p_restaurant:restaurantId,p_id:book,p_pass_hash:hash(pass),p_body:words,p_author:who,p_firma:line,p_consent:true});
      return r?.left?{status:201,ok:true}:fail({pass:403,off:403,many:429,form:422}[r?.error]||503,r?.error||'net');
    }
  };
}
/* la mesa solo va si el dueño ha querido enseñarla */
const mio=m=>{if(!m)return null;const {tables,...x}=m,l=tablesFrom(tables,1+(x.extra||0));return l.length?{...x,tables:l}:x};
/* C49 · la web viva: solo si el módulo está encendido en ese local y el dueño la ha publicado. «Solo familias» lo decide la base, encendida o no */
export function invitacionService({rpc,web=()=>false,medios=()=>({}),now=()=>Date.now()}){
  const gone=()=>fail(404,'invitation'),bad=b=>!UUID.test(String(b.invitation||'')),key=b=>typeof b.key==="string"&&/^[A-Za-z0-9_-]{43}$/.test(b.key)?"p"+hash(b.key):PASS.test(String(b.key||''))?hash(b.key):null;
  /* fase 4 · la cámara y las voces, solo si están elegidas y encendidas. Si su base falla, la web sale sin ellas */
  const media=async(id,b,w)=>{const m=medios(id),pone=k=>m[k]===true&&Array.isArray(w.blocks)&&w.blocks.includes(k);if(!pone('camera')&&!pone('voice'))return null;const k=key(b);
    try{const x=await rpc('restaurant_event_web_media',{p_restaurant:id,p_id:b.invitation,p_unit_key:k?.[0]==='p'?k:null});return x?{...x,camera:pone('camera'),voz:pone('voice')}:null}catch{return null}};
  return {
    async get(id,b){if(bad(b))return gone();const r=await rpc('restaurant_invitation_get',{p_restaurant:id,p_id:b.invitation,p_key_hash:key(b)});if(!r)return gone();if(r.family)return {status:200,ok:true,family:true};
      const invitation=soloMesas(soloFecha(contentFrom(r.content)),r.mine?.tables),mine=mio(r.mine),on=r.web&&web(id),w=on?webPublica(r.web,r.event,now(),{content:invitation,mine,open:r.open===true,media:await media(id,b,r.web)}):null;
      return {status:200,ok:true,...(w?{web:w}:{}),...(r.unit?{unit:r.unit,...(r.seats?{seats:r.seats}:{})}:{}),...(r.personal?{personal:true}:{}),invitation,event:r.event,closes:r.closes,open:r.open===true,mine}},
    async reply(id,b){if(bad(b))return gone();const k=key(b),r=replyFrom(b);if(!k)return fail(422,'form',{field:'key'});if(!r.ok)return fail(422,'form',{field:r.field});const {name,coming,extra,diet,consent,picks,guests=[],needs='',ride='',song=''}=r.reply;
      /* con «Reserva la fecha» todavía no se contesta: lo que se ve no dice dónde ni a qué hora */
      const antes=await rpc('restaurant_invitation_get',{p_restaurant:id,p_id:b.invitation,p_key_hash:k});if(!antes)return gone();if(antes.content?.avance===true)return fail(409,'soon');
      const s=await rpc('restaurant_invitation_reply',{p_restaurant:id,p_id:b.invitation,p_key_hash:k,p_name:name,p_coming:coming,p_extra:extra,p_diet:diet,p_consent:consent,p_picks:picks,p_guests:guests,p_more:{needs,ride,song}});if(!s)return gone();
      return s.error?fail({closed:410,full:409,seats:409,personal:409,many:429}[s.error]||422,s.error,s.seats?{seats:s.seats}:{}):{status:200,ok:true,mine:{name,coming,extra,diet,picks,guests,needs,ride,song}}},
    async forget(id,b){const k=key(b);if(bad(b)||!k)return gone();await rpc('restaurant_invitation_forget',{p_restaurant:id,p_id:b.invitation,p_key_hash:k});return {status:200,ok:true}}
  };
}
/* quien organiza y la puerta, cada uno con su llave. Que no exista, sea de otro local o la llave no valga se contesta igual */
export function eventoService({rpc,quote=null}){
  const gone=()=>fail(403,'key'),no=b=>!UUID.test(String(b.invitation||''))||!PASS.test(String(b.key||''));
  const get=async(id,b)=>{const role=['organizer','door','kitchen'].includes(b.role)?b.role:'';if(!role||no(b))return gone();
    const r=await rpc('restaurant_invitation_board',{p_restaurant:id,p_id:b.invitation,p_role:role,p_key_hash:hash(b.key)});if(!r)return gone();if(r.error)return fail(410,r.error);
    const out={status:200,ok:true,role,...boardFrom(r,role)};if(role!=='organizer')return out;
    /* si el presupuesto ya no está, o su tabla no existe, el evento se ve igual */
    if(QUOTE.test(r.links?.quote||'')&&quote)try{const q=await quote(id,{id:r.links.quote});if(q?.ok)out.quote={id:q.id,people:q.quote.people,room:q.quote.room,style:q.quote.style,menuName:q.quote.menuName,totalMinor:q.quote.totalMinor,today:q.today,state:q.state,expiresAt:q.expiresAt}}catch{}
    if(UUID.test(r.links?.book||''))out.book=r.links.book;return out};
  return {get,
    async arrive(id,b){const marks=marksFrom(b.marks);if(no(b))return gone();if(!marks)return fail(422,'form');
      const r=await rpc('restaurant_invitation_arrive',{p_restaurant:id,p_id:b.invitation,p_key_hash:hash(b.key),p_marks:marks});if(!r)return gone();
      return r.error?fail({early:409,expired:410,many:429}[r.error]||422,r.error):get(id,{...b,role:'door'})}
  };
}
const QID=/^f_[A-Za-z0-9_-]{16,40}$/;
export function fiestaService({rpc,ejemplo=()=>false,now=()=>Date.now(),newId=()=>'f_'+randomBytes(18).toString('base64url')}){
  const party=async id=>{const c=await rpc('quotes_context',{p_restaurant:id,p_now:null});if(!c?.publication)return null;const config=projectModel.toRuntime(c.publication.snapshot).config||{};return {config,party:partyFrom(config)}};
  const brand=c=>({name:String(c.brand?.name||'').slice(0,80),color:/^#[0-9a-f]{6}$/i.test(c.brand?.accent||'')?c.brand.accent:null});
  return {
    async card(id){const p=await party(id);if(!p?.party)return fail(404,'fiesta');return {status:200,ok:true,party:p.party,brand:brand(p.config),...(ejemplo(id)?{ejemplo:true}:{})}},
    async price(id,body){const p=await party(id);if(!p?.party)return fail(404,'fiesta');const {ok,...r}=partyQuote(p.party,body);return ok?{status:200,ok:true,...r}:fail(422,r.reason,r)},
    async save(id,body){
      const p=await party(id);if(!p?.party)return fail(404,'fiesta');const r=partyQuote(p.party,body);if(!r.ok)return fail(422,r.reason,r);
      const qid=newId(),expiresAt=new Date(now()+p.party.days*864e5).toISOString(),from=p.party.propuestas&&body.from!=null?String(body.from):null;if(from!=null&&!QID.test(from))return fail(404,'quote');
      const s=await rpc(from?'restaurant_party_proposal_save':'restaurant_party_quote_save',{p_restaurant:id,p_id:qid,p_quote:r.quote,p_expires:expiresAt,...(from?{p_from:from}:{})});
      if(!s||s.error)return fail({many:429,accepted:409,versions:409}[s?.error]||404,s?.error||'fiesta');return {status:201,ok:true,id:qid,quote:r.quote,expiresAt,state:'current',...(p.party.propuestas?{version:s.version||1}:{})};
    },
    async get(id,body){
      if(!QID.test(String(body.id||'')))return fail(404,'quote');const s=await rpc('restaurant_party_quote_get',{p_restaurant:id,p_id:body.id});if(!s)return fail(404,'quote');
      /* si el dueño apaga las propuestas, lo ya aceptado se sigue viendo. Sin la candidata puesta, esto no dice nada */
      const p=await party(id),v=await rpc('restaurant_party_proposal_state',{p_restaurant:id,p_id:body.id}).catch(()=>null);
      return {status:200,ok:true,id:body.id,quote:s.quote,expiresAt:s.expiresAt,...standing(s,p?.party||null,now()),...(v?{version:v.version,...(v.acceptedId===body.id?{acceptedAt:v.acceptedAt}:v.acceptedId?{other:v.acceptedId}:v.last>v.version?{newer:v.lastId}:{})}:{})};
    },
    /* solo se acepta lo que sigue en pie hoy, con el importe que la persona tiene delante. No cobra, no reserva y no avisa a nadie */
    async accept(id,body){
      const p=await party(id);if(!p?.party?.propuestas)return fail(404,'action');const s=await this.get(id,body);if(!s.ok)return s;if(s.acceptedAt)return s;if(s.other)return fail(409,'accepted');if(s.newer)return fail(409,'newer');if(s.state!=='current')return fail(409,s.state);if(body.total!==s.quote.totalMinor)return fail(409,'changed');
      const r=await rpc('restaurant_party_proposal_accept',{p_restaurant:id,p_id:body.id,p_total:body.total});if(!r||r.error)return fail(r?.error==='quote'?404:409,r?.error||'quote');return {...s,acceptedAt:r.acceptedAt};
    }
  };
}
export async function celebraciones({rpc,env=process.env,now},id,body){
  const L=libroService({rpc}),F=fiestaService({rpc,ejemplo:x=>['WEB_EVENTO_TEST','CAMARA_FIESTA_TEST','VOZ_FIESTA_TEST'].every(k=>moduleOn(k,x,env))}),V=invitacionService({rpc,web:x=>moduleOn('WEB_EVENTO_TEST',x,env),medios:x=>({camera:moduleOn('CAMARA_FIESTA_TEST',x,env),voice:moduleOn('VOZ_FIESTA_TEST',x,env)}),...(now?{now}:{})}),E=eventoService({rpc,quote:(r,b)=>F.get(r,b)});
  /* B65 · qué hora es aquí, sin tocar la base: la tele y los móviles ponen su reloj con esta */
  switch(body.action){case 'hora':return {status:200,ok:true,at:(now||Date.now)()};case 'eventoAcceso':{const m={camera:'CAMARA_FIESTA_TEST',voice:'VOZ_FIESTA_TEST'}[body.to];return m&&moduleOn('WEB_EVENTO_TEST',id,env)&&moduleOn(m,id,env)?acceso({rpc},id,body):fail(403,'pass')}case 'eventoVer':return E.get(id,body);case 'eventoLlegada':return E.arrive(id,body);case 'invitacionVer':return V.get(id,body);case 'invitacionResponder':return V.reply(id,body);case 'invitacionBorrar':return V.forget(id,body);case 'libroAbrir':return L.open(id,body);case 'libroFoto':return L.photo(id,body);case 'libroDedicar':return L.leave(id,body);case 'fiestaCarta':return F.card(id);case 'fiestaCalcular':return F.price(id,body);case 'fiestaGuardar':return F.save(id,body);case 'fiestaVer':return F.get(id,body);case 'fiestaAceptar':return F.accept(id,body)}
}
