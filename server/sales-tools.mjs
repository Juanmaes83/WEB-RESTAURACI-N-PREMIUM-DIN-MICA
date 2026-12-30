/* Herramientas comerciales de Studio (Lote C, 22/12/2026): hoja de visita y calculadora.
   POST /api/kitchen?herramientas=1  (misma función que la bandeja: no es una función nueva)
     {action:'list'}             → {tools:[{id,label}]}  solo para un profesional autorizado
     {action:'tool', tool:<id>}  → {source}              el módulo de la herramienta, para importarlo en Studio
   Puerta de servidor, cerrada por defecto:
     · sin sesión → 401; sesión anónima o usuario fuera de COMERCIAL_USERS → lista vacía y 404 al pedir una
       herramienta (no se revela que existen);
     · COMERCIAL_USERS vacío o sin definir → nadie (cerrado);
     · el código vive en private/, que vercel.json no sirve como archivo (redirige a /): sin sesión no se sirve
       ni la página ni su JavaScript. */
import {readFile} from 'node:fs/promises';
import {userResolver} from './commerce-http.mjs';

export const TOOLS=Object.freeze({
  hoja:{label:'Hoja de visita',file:'../private/hoja-visita.mjs'},
  calculadora:{label:'Calculadora',file:'../private/calculadora-valor.mjs'},
  /* C32 · dormida: no sale en la lista ni se entrega sin su interruptor, y nunca en Producción */
  informe:{label:'Cómo te encuentran',file:'../private/informe-local.mjs',flag:'INFORME_LOCAL_TEST'},
});

export const toolOn=(t,env=process.env)=>!t.flag||(env.VERCEL_ENV!=='production'&&env[t.flag]==='1');
export const allowedUsers=(env=process.env)=>new Set(String(env.COMERCIAL_USERS||'').split(',').map(s=>s.trim()).filter(Boolean));

function send(res,{status,...body}){
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store, private');
  res.setHeader('X-Robots-Tag','noindex');
  res.end(JSON.stringify(body));
}

async function readBody(req){
  if(req.body&&typeof req.body==='object')return req.body;
  let raw='';for await(const c of req){raw+=c;if(raw.length>4096)return null}
  try{return JSON.parse(raw||'{}')}catch{return null}
}

export async function salesTools(req,res,{resolveUser=userResolver,env=process.env,read=f=>readFile(new URL(f,import.meta.url),'utf8')}={}){
  if(req.method!=='POST')return send(res,{status:405,ok:false,reason:'method'});
  const user=await resolveUser(req.headers?.authorization).catch(()=>null);
  if(!user)return send(res,{status:401,ok:false,reason:'session'});
  const allowed=!!user.id&&!user.is_anonymous&&allowedUsers(env).has(user.id);
  const body=await readBody(req);
  if(!body||typeof body!=='object')return send(res,{status:400,ok:false,reason:'body'});
  if(body.action==='list')return send(res,{status:200,ok:true,tools:allowed?Object.entries(TOOLS).filter(([,t])=>toolOn(t,env)).map(([id,t])=>({id,label:t.label})):[]});
  if(allowed&&body.action==='tool'&&Object.hasOwn(TOOLS,body.tool)&&toolOn(TOOLS[body.tool],env)){
    try{return send(res,{status:200,ok:true,source:await read(TOOLS[body.tool].file)})}
    catch{return send(res,{status:503,ok:false,reason:'retry'})}
  }
  return send(res,{status:404,ok:false,reason:'not-found'});
}
