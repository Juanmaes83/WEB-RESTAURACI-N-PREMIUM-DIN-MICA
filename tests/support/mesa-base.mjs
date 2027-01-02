/* C9 · un local ficticio completo para pedir desde la mesa: base real en memoria (PGlite), rutas reales y un Stripe de mentira. Sin red. */
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './pg-sandbox.mjs';
import * as H from '../../server/commerce-http.mjs';
import {signForTest} from '../../server/stripe-rest.mjs';
const projectModel=createRequire(import.meta.url)('../../project-model.js');
export const R='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',MESA='a000000000000004',QUITADA='a000000000000009',AJENA='b000000000000001';
export const DUENO='aaaaaaaa-0000-4000-8000-000000000001',COCINA='aaaaaaaa-0000-4000-8000-000000000004',WHSEC='whsec_ficticio';
export const HOST='https://casa.example';
const dias=h=>Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,h]));
/* abierto siempre, y con encargos para mañana: si no, a las 23 h «hoy» se queda sin franjas y las pruebas fallan según la hora */
export const SIEMPRE=dias([['00:00','23:59'],['23:59','00:00']]);
export const config=(o={})=>({brand:{name:'Casa Ficticia'},dishes:[
    {id:'arroz',name:'Arroz del señoret',price:'18 €',category:'Arroces',short:'Con gamba y calamar limpios, para no mancharse',image:'assets/process-story/marea/arroz-a-banda.webp'},
    {id:'croquetas',name:'Croquetas de jamón',price:'9,50 €',category:'Para compartir',short:'Seis, recién fritas',image:'assets/synced-catalog/marea/croquetas.webp'},
    {id:'vino',name:'Copa de la casa',price:'4 €',category:'Beber',image:'assets/biblioteca/bebidas-vinos/copa-tinto.webp'},
    {id:'tarta',name:'Tarta de queso',price:'6 €',category:'Postres',short:'Cremosa'},
    {id:'fuera',name:'Chuletón',price:'52 €',category:'Para compartir'},
    {id:'tamanos',name:'Pulpo',price:'19 €',category:'Para compartir'}],
  i18n:{en:{dishes:{arroz:{name:'Seafood rice',short:'Prawn and squid, already peeled',category:'Rice'}}}},
  modules:{order:{enabled:true,output:{mode:'online'},unavailable:['fuera'],...o.order},
    ...(o.barra?{barra:{categories:o.barra}}:{}),
    storefront:{locations:o.locations||[{id:'centro',name:'Centro',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:1,preorderDays:1,hours:o.hours||SIEMPRE}],checkout:{}}}});

export async function abreBase(){
  const {db,rpc}=await pgSandbox();
  for(const f of ['restaurant_qr_codes','restaurant_table_calls'])await db.exec(await readFile(new URL(`../../supabase/candidates/${f}.sql`,import.meta.url),'utf8'));
  for(const [id,m] of [[DUENO,'dueno'],[COCINA,'cocina']])await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,m+'@example.invalid']);
  await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
  const snap=c=>JSON.stringify(projectModel.normalize({config:c}));
  for(const id of [R,R2]){await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,DUENO,snap(config())]);
    await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[id,snap(config())])}
  await db.query(`insert into public.restaurant_qr_codes(code,project_id,label,destination,retired_at) values ($1,$4,'Mesa 4','mesa',null),($2,$4,'Mesa vieja','mesa',now()),($3,$5,'Barra','mesa',null)`,[MESA,QUITADA,AJENA,R,R2]);
  await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'centro','kitchen')`,[R,COCINA]);
  const cuenta=async on=>{await db.query(`delete from public.connect_accounts where restaurant_id=$1`,[R]);if(on!==null)await rpc('connect_put',{p_restaurant:R,p_account:'acct_ficticia',p_enabled:on})};await cuenta(true);
  /* cada publicación es una versión nueva, como al pulsar «Publicar» */
  const publica=async(o,quita=false)=>{const v=(await db.query(`select max(draft_version)::int v from public.restaurant_preview_publications where project_id=$1`,[R])).rows[0].v;
    const c=config(o);if(o?.dishes)c.dishes=c.dishes.map(d=>({...d,...o.dishes[d.id]}));if(quita)c.dishes=c.dishes.filter(d=>d.id!==quita);
    await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,$2,$3::jsonb)`,[R,v+1,snap(c)])};
  const sesiones=[],stripe={async createCheckout(p,{account}){const s={id:'cs_'+(sesiones.length+1),url:`${HOST}/pago-ficticio?n=${sesiones.length}`,p,account};sesiones.push(s);return s},
    async retrieveCheckout(id){const s=sesiones.find(x=>x.id===id),l=s.p.line_items[0].price_data;return {id,payment_status:'paid',status:'complete',amount_total:l.unit_amount,currency:l.currency,metadata:s.p.metadata}}};
  H.setRpcFactory(()=>rpc);H.setStripeFactory(()=>stripe);H.setSignerFactory(()=>async()=>({}));
  H.setUserResolver(async h=>h==='Bearer dueno'?{id:DUENO,email:'dueno@example.invalid',aal:'aal2'}:h==='Bearer cocina'?{id:COCINA,email:'cocina@example.invalid',aal:'aal1'}:null);
  const avisos=[];H.setPush(()=>async(s,m)=>{avisos.push(m);return {ok:true}});H.setNotify(()=>({confirmation:async()=>({ok:true}),review:async()=>({ok:true})}));
  Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:'sk_test_ficticia',STRIPE_CONNECT_WEBHOOK_SECRET:WHSEC,PUBLIC_BASE_URL:HOST,TRACKING_SECRET:'secreto-ficticio-de-prueba',RESTAURANT_QR_TEST:'1',PEDIR_MESA_TEST:'1'});
  const llama=async(fn,body,{headers={},raw=null}={})=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k]=v},end(b){r.body=b||''}};
    await H[fn](Object.assign(Readable.from([Buffer.from(raw??JSON.stringify(body))]),{method:'POST',headers}),r);return {...JSON.parse(r.body),status:r.statusCode}};
  const q=(action,b={},o)=>llama('quotes',{restaurantId:R,action,...b},o);
  /* el banco dice que sí: el mismo aviso firmado que manda Stripe */
  const cobra=async(n=sesiones.length-1)=>{const s=sesiones[n],l=s.p.line_items[0].price_data,raw=JSON.stringify({id:'evt_'+n,type:'checkout.session.completed',account:s.account,data:{object:{id:s.id,object:'checkout.session',payment_status:'paid',status:'complete',amount_total:l.unit_amount,currency:l.currency,metadata:s.p.metadata}}});
    return llama('paymentEvents',null,{raw,headers:{'stripe-signature':signForTest(raw,WHSEC)}})};
  const cocina=(b,quien='cocina')=>llama('kitchen',{restaurantId:R,...b},{headers:{authorization:'Bearer '+quien}});
  return {db,rpc,llama,q,publica,cuenta,cobra,cocina,sesiones,avisos,H};
}
