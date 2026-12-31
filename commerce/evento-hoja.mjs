/* Bodas B45, B47 y B48 · leer una hoja de invitados o de mesas: pegada, en CSV o en Excel, o escrita a mano. Reglas puras: ni guarda ni avisa.
   Lo dudoso no se adivina: dos personas con el mismo nombre se devuelven para que alguien elija. Ver docs/INVITACIONES.md */
import {MAX_TABLES,SHAPES,addTable,editTable,sit} from './evento-mesas.mjs';
export const MAX_FILAS=400,MAX_PLAZAS=13;
export const llano=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const limpia=(v,n=60)=>String(v??'').replace(/[\0-\x1f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
/* una hoja de cálculo pegada llega con tabuladores; un CSV, con comas o puntos y coma. Se respetan las comillas */
export function filas(txt){
  const s=String(txt??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n'),una=s.split('\n').find(l=>l.trim())||'',fuera=una.replace(/"(?:[^"]|"")*"/g,''),sep=['\t',';',','].map(c=>[c,fuera.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const out=[];let f=[],c='',q=false;const celda=()=>{f.push(limpia(c,200));c=''},fila=()=>{celda();if(f.some(Boolean))out.push(f.slice(0,20));f=[]};
  for(let i=0;i<s.length&&out.length<=MAX_FILAS;i++){const x=s[i];if(q){if(x==='"'){if(s[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"'&&!c.trim()){q=true;c=''}else if(x===sep)celda();else if(x==='\n')fila();else c+=x}
  fila();return out;
}
/* ---- Excel: un .xlsx es un zip con XML dentro. Se lee la primera hoja, sin librerías y sin ejecutar fórmulas ---- */
const TOPE=8e6;
async function dentro(u8,nombre){
  const d=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);let e=u8.length-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('hoja');
  let p=d.getUint32(e+16,true);for(let n=d.getUint16(e+10,true);n--;){
    if(d.getUint32(p,true)!==0x02014b50)throw Error('hoja');const modo=d.getUint16(p+10,true),tam=d.getUint32(p+20,true),real=d.getUint32(p+24,true),l=d.getUint16(p+28,true),x=d.getUint16(p+30,true),k=d.getUint16(p+32,true),en=d.getUint32(p+42,true),name=new TextDecoder().decode(u8.subarray(p+46,p+46+l));
    if(nombre(name)){if(real>TOPE)throw Error('grande');const a=en+30+d.getUint16(en+26,true)+d.getUint16(en+28,true),b=u8.subarray(a,a+tam);if(!modo)return new TextDecoder().decode(b);if(modo!==8)throw Error('hoja');
      /* se cuenta lo que sale: un archivo pequeño puede decir que ocupa poco y ser enorme */
      const r=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),t=new TextDecoder();let s='',c=0;for(;;){const {done,value}=await r.read();if(done)return s+t.decode();c+=value.length;if(c>TOPE){r.cancel();throw Error('grande')}s+=t.decode(value,{stream:true})}}
    p+=46+l+x+k}
  return null;
}
const plano=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{try{return String.fromCodePoint(n[0]==='x'||n[0]==='X'?parseInt(n.slice(1),16):Number(n))}catch{return ''}}).replace(/&amp;/g,'&'),textos=x=>plano([...x.replace(/<rPh[\s\S]*?<\/rPh>/g,'').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m=>m[1]).join(''));
export async function excel(buf){
  const u8=new Uint8Array(buf);if(u8.length>4e6)throw Error('grande');const hoja=await dentro(u8,n=>/^xl\/worksheets\/sheet1\.xml$/.test(n))??await dentro(u8,n=>/^xl\/worksheets\/[^/]+\.xml$/.test(n));if(!hoja)throw Error('hoja');
  const com=[...(await dentro(u8,n=>n==='xl/sharedStrings.xml')||'').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>textos(m[1])),out=[];
  for(const r of hoja.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)){const f=[];for(const c of r[1].matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){const col=[...(/r="([A-Z]+)/.exec(c[1])?.[1]||'')].reduce((n,x)=>n*26+x.charCodeAt(0)-64,0)-1,i=col<0?f.length:col;if(i>19)continue;const tipo=/t="(\w+)"/.exec(c[1])?.[1],v=/<v>([\s\S]*?)<\/v>/.exec(c[2]||'')?.[1]??'';f[i]=limpia(tipo==='s'?com[Number(v)]:tipo==='inlineStr'?textos(c[2]||''):plano(v),200)}
    const l=Array.from(f,x=>x||'');if(l.some(Boolean))out.push(l);if(out.length>MAX_FILAS)break}
  return out;
}
/* ---- qué es cada columna ---- */
const CAB={familia:/^(familia|grupo|unidad|family|group|household|party)\b/,nombre:/^(nombre|invitad|persona|apellido|name|guest)/,plazas:/^(plazas|n[ºo°.]|numero|personas|cuantos|total|places|seats|people|count)/,mesa:/^(n\S* de )?(mesas?|tables?)( n\S*)?$/,sillas:/^(sillas|asientos|capacidad|plazas|chairs|seats|capacity)/,forma:/^(forma|tipo|shape)/};
export function columnas(f,quiere=['familia','nombre','plazas']){
  const m={},c=(f[0]||[]).map(llano);for(const k of quiere){const i=c.findIndex((x,j)=>CAB[k].test(x)&&!Object.values(m).includes(j));if(i>=0)m[k]=i}
  const cabecera=Object.keys(m).length>0;if(!cabecera&&quiere.includes('nombre')){m.nombre=0;const n=f.slice(0,20);for(let i=1;i<(f[0]||[]).length;i++)if(n.every(r=>!r[i]||/^\d{1,3}$/.test(r[i]))&&n.some(r=>r[i])){m.plazas=i;break}}
  return {cabecera,...m};
}
/* filas → un enlace por familia, con sus plazas. Si hay columna de familia, sus filas se juntan; si no, cada fila es una */
export function invitados(f,col,ya=[]){
  const hay=new Set(ya.map(llano)),v=(r,k)=>col[k]==null?'':limpia(r[col[k]]),g=new Map(),out=[];
  for(const r of f.slice(col.cabecera?1:0,MAX_FILAS+(col.cabecera?1:0))){const fam=v(r,'familia'),nom=v(r,'nombre'),n=v(r,'plazas'),label=fam||nom;if(!label)continue;
    const x=fam&&g.get(llano(fam));if(x){if(nom)x.gente.push(nom);x.filas++;if(n)x.nums.push(n);continue}const y={label,gente:nom?[nom]:[],filas:1,nums:n?[n]:[],junta:!!fam};if(fam)g.set(llano(fam),y);out.push(y)}
  const veces=new Map();for(const x of out)veces.set(llano(x.label),(veces.get(llano(x.label))||0)+1);
  return out.map(({label,gente,filas,nums,junta})=>{const mal=nums.some(n=>!/^\d{1,3}$/.test(n)),num=[...new Set(nums.map(Number))],seats=mal?null:num.length===1?num[0]:num.length?num.reduce((a,b)=>a+b,0):junta?filas:null,k=llano(label);
    return {label,seats,gente,estado:hay.has(k)?'ya':veces.get(k)>1?'doble':mal||(seats!=null&&(seats<1||seats>MAX_PLAZAS))?'plazas':'bien'}});
}
/* ---- las mesas, desde una hoja o desde un texto ---- */
const largas=/\b(larga|rectangular|imperial|long)\b/,num=s=>{const m=/(\d{1,3})/.exec(s||'');return m?Number(m[1]):null};
export function mesasDe(txt,gente,hoja=null){
  const f=hoja||filas(txt),col=columnas(f,['mesa','sillas','forma','nombre']),T=[],pon=(name,seats,shape,quien)=>{name=limpia(name,40);if(!name)return;let m=T.find(x=>llano(x.name)===llano(name));if(!m){if(T.length>=MAX_TABLES)return;T.push(m={name,seats:null,shape:'',quien:[]})}if(seats)m.seats=seats;if(shape)m.shape=shape;for(const q of quien)if(limpia(q))m.quien.push({txt:limpia(q)})};
  if(col.mesa!=null&&(f.length>1||hoja))for(const r of f.slice(1))pon(/^\d+$/.test(r[col.mesa]||'')?'Mesa '+r[col.mesa]:r[col.mesa],col.sillas!=null?num(r[col.sillas]):null,col.forma!=null&&r[col.forma]?(largas.test(llano(r[col.forma]))?'long':'round'):'',col.nombre!=null?[r[col.nombre]]:[]);
  else for(const l of (hoja?hoja.map(r=>r.filter(Boolean).join(', ')):String(txt??'').split('\n')).slice(0,MAX_FILAS)){const i=l.indexOf(':'),cab=i<0?l:l.slice(0,i),nota=/\(([^)]*)\)/.exec(cab)?.[1]||'';pon(cab.replace(/\([^)]*\)/g,''),num(nota),largas.test(llano(nota))?'long':'',i<0?[]:l.slice(i+1).split(/[,;]|\s+y\s+(?=\p{Lu})/u))}
  /* cada nombre, con su persona. Igual y único: se sienta. Parecido o repetido: se pregunta */
  const usa=new Set(),con=gente.filter(x=>x.name).map(x=>({...x,k:llano(x.name)}));
  for(const m of T)for(const q of m.quien){const k=llano(q.txt),igual=con.filter(x=>x.k===k),P=k.split(' '),como=igual.length?igual:con.filter(x=>P.every(w=>x.k.split(' ').includes(w)));q.opciones=como.slice(0,8).map(x=>x.key);q.key=igual.length===1&&!usa.has(igual[0].key)?igual[0].key:'';if(q.key)usa.add(q.key);q.falta=q.key?'':!como.length?'nadie':igual.length===1?'dos':'elige'}
  for(const m of T){m.shape||=((m.seats||m.quien.length)>SHAPES.round?'long':'');const tope=SHAPES[m.shape||'round'];m.pide=m.seats;if(m.seats)m.seats=Math.min(tope,m.seats)}
  return T;
}
/* llevarlo al plano: una mesa que ya existe con ese nombre se aprovecha; nadie se repite; quien no cabe se devuelve */
export function aplica(p,T){
  const fuera=[];let q=p;for(const m of T){const seats=m.seats||Math.max(8,m.quien.length);let y=q.tables.find(x=>llano(x.name)===llano(m.name));
    if(y)q=editTable(q,y.id,{...(m.shape?{shape:m.shape}:{}),...(m.seats?{seats:m.seats}:{})});else{const n=addTable(q,m.name,m.shape||'round',seats);if(!n){fuera.push(...m.quien.map(x=>x.txt));continue}q=n;y=q.tables.at(-1)}
    for(const x of m.quien){if(!x.key)continue;const s=sit(q,[x.key],y.id);if(s)q=s;else fuera.push(x.txt)}}
  return {p:q,fuera};
}
