/* Momentos · pizarra.html (27/12/2026): la pizarra de hoy desde el móvil del local.
   Sesión: la misma cuenta y la misma llave de sesión que el Studio (se borra al cerrar la pestaña). El servidor
   comprueba el rol en cada guardado; esta página no decide permisos. ?local=<id> abre un restaurante concreto. */
import {mountBoard,MESSAGES} from './pizarra-hoy.mjs';
const $=id=>document.getElementById(id),KEY='restaurant-preview-session',ID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const D=window.MomentosDatos,note=$('aviso'),login=$('entrar'),pick=$('elige'),place=$('pizarra'),wanted=new URLSearchParams(location.search).get('local')||'';
const say=t=>{note.textContent=t;note.hidden=!t};
const post=async(url,body,token)=>{const r=await fetch(url,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});return {status:r.status,...await r.json().catch(()=>({ok:false}))}};
let endpoint=null,session=null,renewing=null;
const keep=s=>{session=s;try{s?sessionStorage.setItem(KEY,JSON.stringify(s)):sessionStorage.removeItem(KEY)}catch{}};
async function auth(grant,body){
  const r=await fetch(`${endpoint.url}/auth/v1/token?grant_type=${grant}`,{method:'POST',headers:{apikey:endpoint.key,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Object.assign(new Error('auth'),{denied:r.status>=400&&r.status<500});const s=await r.json();if(!s.user?.id||s.user.is_anonymous)throw Object.assign(new Error('auth'),{denied:true});keep(s);
}
async function token(){
  if(!session)throw new Error('session');
  if(session.expires_at<=Date.now()/1000+60){renewing??=auth('refresh_token',{refresh_token:session.refresh_token}).finally(()=>{renewing=null});await renewing}
  return session.access_token;
}
const expired=()=>{keep(null);ask(MESSAGES.session);return {ok:false,reason:'session'}};
async function board(id,action,body={}){
  let t;try{t=await token()}catch(e){if(e.denied||e.message==='session')return expired();throw e}
  const r=await post('/api/kitchen',{restaurantId:id,action,...body},t);return r.status===401?expired():r;
}
/* al volver a entrar, lo que estaba escrito sigue debajo */
function ask(text){say(text);login.hidden=false;login.elements[login.elements.email.value?'password':'email'].focus()}
login.addEventListener('submit',async e=>{
  e.preventDefault();const b=login.querySelector('button'),f=login.elements;if(!login.reportValidity())return;b.disabled=true;b.textContent='Entrando…';
  try{await auth('password',{email:f.email.value.trim(),password:f.password.value});f.password.value='';login.hidden=true;say('');if(place.hidden)await locals()}
  catch(x){say(x.denied?'El correo o la contraseña no coinciden.':'No se ha podido entrar. Comprueba la conexión.')}
  finally{b.disabled=false;b.textContent='Entrar'}
});
async function locals(){
  say('Buscando tus locales…');let rows=[];
  try{const r=await fetch(`${endpoint.url}/rest/v1/restaurant_projects?select=id,name,momentos:snapshot->modules->momentos&order=updated_at.desc&limit=50`,{headers:{apikey:endpoint.key,Authorization:'Bearer '+await token()}});if(!r.ok)throw new Error('rows');rows=await r.json()}
  catch(e){if(e.denied)return ask(MESSAGES.session);say('No se han podido leer tus locales. Comprueba la conexión y recarga.');return}
  /* quien es encargado o editor entra con el enlace de su local: su nombre no se puede leer desde aquí, y no hace falta */
  const one=ID.test(wanted)?rows.find(r=>r.id===wanted)||{id:wanted,name:''}:rows.length===1?rows[0]:null;
  if(one)return open(one);
  if(!rows.length)return say('Esta cuenta no tiene ningún local. Pide a tu encargado el enlace de la pizarra.');
  say('¿Qué pizarra quieres cambiar?');pick.replaceChildren(...rows.map(r=>{const b=document.createElement('button');b.type='button';b.className='pz-add';b.textContent=r.name;b.addEventListener('click',()=>open(r));return b}));pick.hidden=false;
}
async function open(row){
  pick.hidden=true;say('');place.hidden=false;if(row.name)$('local').textContent=row.name;
  const m=row.momentos||{};
  await mountBoard(place,{normMenu:D.normMenu,diffMenu:D.diffMenu,base:m.pizarra?.menu||null,read:()=>board(row.id,'pizarra-leer'),save:b=>board(row.id,'pizarra-guardar',{...b,tz:m.schedule?.tz})}).ready;
  document.documentElement.dataset.pizarra='lista';
}
(async()=>{
  const on=await post('/api/quotes',{restaurantId:ID.test(wanted)?wanted:'00000000-0000-4000-8000-000000000000',action:'heroes-status'}).then(d=>d.ok===true&&d.enabled===true).catch(()=>false);
  if(!on){say('Ensayo interno: no disponible en este entorno.');document.documentElement.dataset.pizarra='dormida';return}
  try{const r=await fetch('/api/restaurant-preview-config',{cache:'no-store'});if(!r.ok)throw 0;endpoint=await r.json()}catch{say(MESSAGES.pizarra);return}
  try{session=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{}
  document.documentElement.dataset.pizarra='entrar';
  if(session)try{await token();return void await locals()}catch{keep(null)}
  ask('Entra con la cuenta de tu Studio.');
})();
