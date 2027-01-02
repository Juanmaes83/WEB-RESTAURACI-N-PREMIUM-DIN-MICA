/* Ensayo del lote D: contesta como el servidor, en el navegador y con datos FICTICIOS. Usa el mismo cálculo (commerce/fiesta.mjs).
   ?estado=cerrado|caducado|corte (se cierra mientras lo lees)|sin-red · ?dia=20 (adelanta el calendario) · ?precio=nuevo (el local cambió la carta) */
import {normalizeParty,partyFrom,partyQuote,standing} from './commerce/fiesta.mjs';
import {PARTY_MENU} from './celebraciones-datos.mjs';
export const DEMO_CODE='AURORA50',DEMO_BOOK='00000000-0000-4000-8000-00000000d1d1';
const B='assets/biblioteca/',PH={f1:B+'momentos-oficio/terraza-olivo.webp',f2:B+'momentos-oficio/paella-entera.webp',f3:'assets/momentos/cenital-tarta.webp',f4:B+'bebidas-champagne/cubitera.webp',f5:B+'momentos-oficio/sala-noche.webp',f6:B+'momentos-antojo/hogaza-masa-madre.webp',f7:'assets/momentos/sala-ancha.webp',f8:B+'carnes/rabo-toro.webp'};
export const BOOK={title:'Las bodas de oro de Carmen y Julián',date:'14 de junio de 2026',place:'La terraza',house:'Casa Aurora',brand:'#5b2230',guests:true,
  photos:{f1:{alt:'La terraza al anochecer, con el olivo encendido'},f2:{alt:'La paella recién hecha'},f3:{alt:'La tarta, con frambuesas'},f4:{alt:'El cava en la cubitera'},f5:{alt:'El salón preparado'},f6:{alt:'El pan de la casa'},f7:{alt:'El comedor desde la puerta'},f9:{alt:'Una foto que el local quitó'}},
  pages:[{photos:['f1'],caption:'La terraza, antes de que llegarais'},{photos:['f2','f5'],caption:'Arroz para sesenta'},{photos:['f6'],caption:'El pan que repitió Julián'},{photos:['f3'],caption:'Y quedó un trozo'},{photos:['f4','f7'],caption:''},{photos:['f9'],caption:''}],
  dedications:[{text:'Cincuenta años y todavía os reís de lo mismo. A ver si nos contáis el truco.',author:'Marta',firma:'96,214 128,120 150,84 168,132 190,206 214,122 236,86 256,150 270,214|318,176 292,196 304,222 336,206 342,178 348,218 366,214|390,222 392,180 404,192 424,176|452,120 452,212 474,220|434,162 480,152|520,176 496,194 506,220 536,206 544,178 550,216 580,206|88,262 220,246 380,256 600,238'},{text:'Gracias por juntarnos a todos otra vez. La próxima, sin esperar a otras bodas.',author:'Los primos de Soria'},
    {text:'Abuela, abuelo: he preguntado en la mesa qué recordaba cada uno de vosotros. El tío Andrés, el seiscientos cargado hasta el techo camino de la playa. Mamá, las siestas con la radio bajita. Lucía dice que lo mejor es que siempre hay croquetas aunque no sea fiesta.\nYo me quedo con las tardes en la cocina, subido a la banqueta, removiendo la bechamel con los dos brazos mientras el abuelo decía que faltaba sal sin haberla probado.\nOjalá otros cincuenta. Y si no, los que vengan, pero todos aquí, en la misma mesa y hablando a la vez.',author:'Nico'}]};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),fail=(status,reason,x={})=>({status,ok:false,reason,...x});
async function photo64(src){const b=await (await fetch(src)).blob(),d=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});return {mime:b.type||'image/webp',data:d.slice(d.indexOf(',')+1)}}
export function demoApi(q=new URLSearchParams(location.search)){
  const how=q.get('estado');let tries=0,until=0,opened=0;
  const party=partyFrom({modules:{fiesta:{enabled:true,rooms:[{name:'El comedor',max:40,look:'comedor'},{name:'El salón',max:90,look:'salon'},{name:'El jardín del olivo',max:200,look:'jardin'}],days:15,min:10,contact:'fiestas@casa-aurora.example',...(q.has('propuestas')?{propuestas:true,extras:[{key:'barra',name:'Barra libre, tres horas',minor:1850,per:'persona'},{key:'dj',name:'DJ de la casa',minor:45000,per:'total'},{key:'flores',name:'Flores en cada mesa',minor:32000,per:'total'}]}:{})},configurator:{enabled:true,templates:PARTY_MENU}}});
  const today=party&&q.get('precio')==='nuevo'?{...party,menus:party.menus.map(m=>({...m,baseMinor:m.baseMinor+300}))}:party,now=()=>Date.now()+(Number(q.get('dia'))||0)*864e5,saved=()=>{try{return JSON.parse(sessionStorage.getItem('fiesta-ensayo'))||{}}catch{return {}}};
  const ver=(all,id)=>{const s=all[id],de=Object.entries(all).filter(([,x])=>x.root===s.root).sort((a,c)=>c[1].version-a[1].version),si=de.find(([,x])=>x.acceptedAt);return si&&si[0]!==id?{other:si[0]}:!si&&de[0]?.[0]!==id?{newer:de[0][0]}:{}};
  return async(action,b={})=>{
    await wait(action==='libroFoto'?60:260);if(how==='sin-red')throw new TypeError('sin red');
    if(action==='libroAbrir'){
      if(Date.now()<until)return fail(429,'wait',{seconds:Math.ceil((until-Date.now())/1000)});
      if(String(b.code).toUpperCase().replace(/[^A-Z0-9]/g,'')!==DEMO_CODE||b.book!==DEMO_BOOK){if(++tries>4){tries=0;until=Date.now()+9e5}return fail(403,'code')}
      if(how==='cerrado')return fail(410,'closed');if(how==='caducado')return fail(410,'expired');opened=Date.now();return {status:200,ok:true,book:BOOK,photos:Object.keys(PH),pass:'demo'.padEnd(32,'0')};
    }
    if(action==='libroFoto'){if(how==='corte'&&Date.now()-opened>4000)return fail(403,'pass');if(b.photo==null)return {status:200,ok:true};const src=PH[b.photo];return src?{status:200,ok:true,...await photo64(src)}:fail(404,'photo')}
    if(action==='libroDedicar')return how==='sin-dedicar'?fail(503,'net'):b.consent===true&&b.text&&b.author?{status:201,ok:true}:fail(422,'form');
    if(action==='fiestaCarta')return {status:200,ok:true,party:today,brand:{name:'Casa Aurora',color:'#5b2230'},ejemplo:true};
    if(action==='fiestaCalcular'){const r=partyQuote(today,b);return r.ok?{status:200,...r}:fail(422,r.reason,r)}
    if(action==='fiestaGuardar'){const r=partyQuote(today,b);if(!r.ok)return fail(422,r.reason,r);const id='f_'+crypto.randomUUID().replace(/-/g,''),expiresAt=new Date(now()+today.days*864e5).toISOString(),all=saved(),de=all[b.from],plus=q.has('propuestas')?{root:de?.root||id,version:de?Math.max(...Object.values(all).filter(x=>x.root===de.root).map(x=>x.version))+1:1}:{};sessionStorage.setItem('fiesta-ensayo',JSON.stringify({...all,[id]:{quote:r.quote,expiresAt,...plus}}));return {status:201,ok:true,id,quote:r.quote,expiresAt,state:'current',...plus}}
    if(action==='fiestaVer'){const s=saved()[b.id];return s?{status:200,ok:true,id:b.id,...s,...standing(s,today,now()),...(q.has('propuestas')?ver(saved(),b.id):{})}:fail(404,'quote')}
    /* B33 · el mismo camino que el servidor, con &propuestas */
    if(action==='fiestaAceptar'&&q.has('propuestas')){if(how==='sin-aceptar')throw new TypeError('sin red');const all=saved(),s=all[b.id],v=s&&ver(all,b.id);if(!s)return fail(404,'quote');if(!s.acceptedAt){const st=standing(s,today,now()).state,no=v.other?'accepted':v.newer?'newer':st!=='current'?st:b.total!==s.quote.totalMinor?'changed':null;if(no)return fail(409,no);s.acceptedAt=new Date(now()).toISOString();sessionStorage.setItem('fiesta-ensayo',JSON.stringify(all))}return {status:200,ok:true,id:b.id,...s,...standing(s,today,now())}}
    return fail(404,'action');
  };
}
export {normalizeParty};
