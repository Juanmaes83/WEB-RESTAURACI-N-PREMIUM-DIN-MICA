/* Celebraciones · lote D (28/12/2026). Dormido salvo CELEBRACIONES_TEST=1 y nunca en Producción.
   D1 · El Libro de tu Celebración (candidata supabase/candidates/restaurant_celebrations.sql):
     POST /api/quotes {restaurantId, action:'libroAbrir', book, code}        → el libro y un pase de 2 horas
     POST /api/quotes {restaurantId, action:'libroFoto', book, pass, photo}  → una foto. Sin photo: solo si el pase sigue valiendo
     El enlace solo no abre nada. El código y el pase nunca se guardan: solo su huella. Cerrar el libro corta los pases en el acto.
   D2 · Tu fiesta, antes de pagarla (candidata restaurant_party_quotes.sql):
     {action:'fiestaCarta'} → salas y menús publicados · {action:'fiestaCalcular', …} → importe de ahora, sin guardar
     {action:'fiestaGuardar', …} → presupuesto con caducidad · {action:'fiestaVer', id} → el guardado y si sigue vigente
     El importe lo calcula siempre M13 con la carta publicada. No reserva mesas, no cobra y no guarda datos del cliente. */
import {moduleOn} from './encendido.mjs';
import {createRequire} from 'node:module';
import {createHash,randomBytes} from 'node:crypto';
import {partyFrom,partyQuote,standing} from '../commerce/fiesta.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js');
export const celebracionesEnabled=(e=process.env,id)=>moduleOn('CELEBRACIONES_TEST',id,e);
export const ACTIONS=['libroAbrir','libroFoto','fiestaCarta','fiestaCalcular','fiestaGuardar','fiestaVer'];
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
    }
  };
}
export function fiestaService({rpc,now=()=>Date.now(),newId=()=>'f_'+randomBytes(18).toString('base64url')}){
  const party=async id=>{const c=await rpc('quotes_context',{p_restaurant:id,p_now:null});if(!c?.publication)return null;const config=projectModel.toRuntime(c.publication.snapshot).config||{};return {config,party:partyFrom(config)}};
  const brand=c=>({name:String(c.brand?.name||'').slice(0,80),color:/^#[0-9a-f]{6}$/i.test(c.brand?.accent||'')?c.brand.accent:null});
  return {
    async card(id){const p=await party(id);if(!p?.party)return fail(404,'fiesta');return {status:200,ok:true,party:p.party,brand:brand(p.config)}},
    async price(id,body){const p=await party(id);if(!p?.party)return fail(404,'fiesta');const {ok,...r}=partyQuote(p.party,body);return ok?{status:200,ok:true,...r}:fail(422,r.reason,r)},
    async save(id,body){
      const p=await party(id);if(!p?.party)return fail(404,'fiesta');const r=partyQuote(p.party,body);if(!r.ok)return fail(422,r.reason,r);
      const qid=newId(),expiresAt=new Date(now()+p.party.days*864e5).toISOString(),s=await rpc('restaurant_party_quote_save',{p_restaurant:id,p_id:qid,p_quote:r.quote,p_expires:expiresAt});
      if(!s||s.error)return fail(s?.error==='many'?429:404,s?.error||'fiesta');return {status:201,ok:true,id:qid,quote:r.quote,expiresAt,state:'current'};
    },
    async get(id,body){
      if(!/^f_[A-Za-z0-9_-]{16,40}$/.test(String(body.id||'')))return fail(404,'quote');const s=await rpc('restaurant_party_quote_get',{p_restaurant:id,p_id:body.id});if(!s)return fail(404,'quote');
      const p=await party(id);return {status:200,ok:true,id:body.id,quote:s.quote,expiresAt:s.expiresAt,...standing(s,p?.party||null,now())};
    }
  };
}
export async function celebraciones({rpc},id,body){
  const L=libroService({rpc}),F=fiestaService({rpc});
  switch(body.action){case 'libroAbrir':return L.open(id,body);case 'libroFoto':return L.photo(id,body);case 'fiestaCarta':return F.card(id);case 'fiestaCalcular':return F.price(id,body);case 'fiestaGuardar':return F.save(id,body);case 'fiestaVer':return F.get(id,body)}
}
