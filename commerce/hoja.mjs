/* Lector de hojas de cálculo (29/12/2026): .xlsx y .csv → [{name, rows:[[texto,…]]}]. Propio, sin librerías y sin red: el archivo
   no sale del dispositivo. Lee VALORES (de una fórmula, su último resultado). No lee .xls antiguos ni archivos con contraseña: lo dice.
   Sirve en el navegador y en Node. Ver docs/TU-BODEGA-DESDE-EL-MOVIL.md */
export const MAX_FILE=5*1024*1024,MAX_OPEN=40*1024*1024,MAX_ROWS=3000,MAX_COLS=60;
const bad=why=>Object.assign(new Error(why),{why});
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"},unesc=s=>s.replace(/&(#x?[\da-f]+|\w+);/gi,(m,k)=>k[0]==='#'?String.fromCodePoint(Math.min(0x10ffff,k[1]==='x'||k[1]==='X'?parseInt(k.slice(2),16):+k.slice(1))||32):ENT[k]??m);

/* ── zip: el índice está al final. Solo se abre lo que hace falta, y con tope: un archivo pequeño puede esconder uno enorme ── */
function entries(buf){
  const v=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);let e=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-66000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw bad('formato');const n=v.getUint16(e+10,true),out=new Map();let p=v.getUint32(e+16,true);
  for(let i=0;i<n&&p+46<=buf.length;i++){if(v.getUint32(p,true)!==0x02014b50)break;const nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true);
    out.set(new TextDecoder().decode(buf.subarray(p+46,p+46+nl)),{flag:v.getUint16(p+8,true),how:v.getUint16(p+10,true),size:v.getUint32(p+20,true),at:v.getUint32(p+42,true)});p+=46+nl+xl+cl}
  return out;
}
async function inflate(buf,x,left){
  if(x.flag&1)throw bad('clave');const v=new DataView(buf.buffer,buf.byteOffset,buf.byteLength),from=x.at+30+v.getUint16(x.at+26,true)+v.getUint16(x.at+28,true),raw=buf.subarray(from,from+x.size);
  if(x.how===0){left.n-=raw.length;return new TextDecoder().decode(raw)}if(x.how!==8)throw bad('formato');if(typeof DecompressionStream!=='function')throw bad('navegador');
  const r=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),dec=new TextDecoder();let s='';
  for(;;){const {done,value}=await r.read();if(done)break;left.n-=value.length;if(left.n<0){await r.cancel().catch(()=>{});throw bad('grande')}s+=dec.decode(value,{stream:true})}
  return s+dec.decode();
}
const col=ref=>{let n=0;for(const c of ref)n=n*26+c.charCodeAt(0)-64;return n-1};
/* texto de <si> o <is>: puede ir partido en trozos con distinto formato; la guía fonética no es texto */
const rich=x=>[...x.replace(/<rPh\b[\s\S]*?<\/rPh>/g,'').matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)].map(m=>unesc(m[1]||'')).join('');
const tidy=s=>String(s??'').replace(/[\u0000-\u001f\u007f\u00a0\u202f]+/g,' ').replace(/ {2,}/g,' ').trim();
/* 12.350000000000001 → 12.35: Excel guarda los decimales así. 18.755 sale como 18.7550: si no, parecería dieciocho mil */
const number=s=>{const n=Number(s);return Number.isFinite(n)?String(Math.round(n*1e6)/1e6).replace(/\.\d{3}$/,'$&0'):s};
export async function readXlsx(data){
  const buf=data instanceof Uint8Array?data:new Uint8Array(data);
  if(buf[0]===0xd0&&buf[1]===0xcf)throw bad('viejo');if(buf[0]!==0x50||buf[1]!==0x4b)throw bad('formato');
  const zip=entries(buf),left={n:MAX_OPEN},get=async p=>zip.has(p)?inflate(buf,zip.get(p),left):'';
  const book=await get('xl/workbook.xml');if(!book)throw bad('formato');
  const rels=Object.fromEntries([...(await get('xl/_rels/workbook.xml.rels')).matchAll(/<Relationship\b[^>]*>/g)].map(([r])=>[/\bId="([^"]*)"/.exec(r)?.[1],/\bTarget="([^"]*)"/.exec(r)?.[1]]));
  const shared=[...(await get('xl/sharedStrings.xml')).matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map(m=>rich(m[1]||'')),out=[];
  for(const [s] of book.matchAll(/<sheet\b[^>]*>/g)){
    if(/\bstate="(hidden|veryHidden)"/.test(s))continue;   /* una hoja oculta no se ha enseñado a nadie: no se trae */
    const t=rels[/\br:id="([^"]*)"/.exec(s)?.[1]];if(!t)continue;const xml=await get(t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'')),rows=[];
    for(const m of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)){
      if(/\bhidden="(1|true)"/.test(m[1]))continue;const row=[],at=(+/\br="(\d+)"/.exec(m[1])?.[1]||rows.length+1)-1;let k=0;
      for(const c of (m[2]||'').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){
        const ref=/\br="([A-Z]+)\d+"/.exec(c[1])?.[1],type=/\bt="(\w+)"/.exec(c[1])?.[1]||'n',i=ref?col(ref):k,v=/<v\b[^>]*>([\s\S]*?)<\/v>/.exec(c[2]||'')?.[1];k=i+1;if(i>=MAX_COLS)continue;
        row[i]=tidy(type==='s'?shared[+v]:type==='inlineStr'?rich(c[2]||''):type==='e'||type==='b'?'':v===undefined?'':type==='str'?unesc(v):number(unesc(v)));
      }
      /* el número de fila es el que se ve en Excel: las vacías cuentan */
      if(!row.some(Boolean))continue;if(at>=MAX_ROWS)throw bad('grande');while(rows.length<at)rows.push([]);rows[at]=Array.from(row,x=>x||'');
    }
    out.push({name:tidy(unesc(/\bname="([^"]*)"/.exec(s)?.[1]||'')),rows});
  }
  return out;
}

/* ── csv: separador adivinado, comillas dobles y las dos codificaciones que usa Excel en España ── */
export function decodeText(data){const b=data instanceof Uint8Array?data:new Uint8Array(data);if(b[0]===0xff&&b[1]===0xfe)return new TextDecoder('utf-16le').decode(b).replace(/^\ufeff/,'');
  try{return new TextDecoder('utf-8',{fatal:true}).decode(b).replace(/^\ufeff/,'')}catch{return new TextDecoder('windows-1252').decode(b)}}
export function csvRows(text){
  const src=String(text||''),head=src.split(/\r\n|\r|\n/).filter(l=>l.trim()).slice(0,12),said=/^sep=(.)\s*$/i.exec(head[0]||'')?.[1];
  /* el separador es el que parte todas las filas en el mismo número de columnas */
  const count=(l,s)=>{let q=false,n=0;for(const c of l){if(c==='"')q=!q;else if(c===s&&!q)n++}return n},score=s=>{const n=head.map(l=>count(l,s)),max=Math.max(...n,0);return max?n.filter(x=>x===max).length*100+max:0};
  const sep=said||[';','\t','|',','].map(s=>[score(s),s]).sort((a,b)=>b[0]-a[0])[0][1],rows=[];let row=[],cell='',q=false;
  const end=()=>{row.push(tidy(cell));cell=''},line=()=>{end();if(rows.length>=MAX_ROWS)throw bad('grande');rows.push(row.slice(0,MAX_COLS));row=[]};
  for(let i=0;i<src.length;i++){const c=src[i];
    if(q){if(c==='"'){if(src[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"'&&!cell.trim()){q=true;cell=''}else if(c===sep)end();else if(c==='\n'||c==='\r'){if(c==='\r'&&src[i+1]==='\n')i++;line()}else cell+=c}
  if(cell||row.length)line();if(said)rows.shift();return rows;
}
export async function readSheet(file){
  if(!file||!file.size)throw bad('vacio');if(file.size>MAX_FILE)throw bad('grande');const b=new Uint8Array(await file.arrayBuffer());
  if(b[0]===0x50&&b[1]===0x4b||b[0]===0xd0&&b[1]===0xcf)return readXlsx(b);if(b[0]===0x25&&b[1]===0x50&&b[2]===0x44)throw bad('pdf');
  const text=decodeText(b);if((text.slice(0,4000).match(/\u0000/g)||[]).length)throw bad('formato');return [{name:'',rows:csvRows(text)}];
}
