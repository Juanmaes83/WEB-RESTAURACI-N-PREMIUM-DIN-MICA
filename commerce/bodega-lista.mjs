/* Tu bodega: de una hoja o de una carta de vinos a fichas SUGERIDAS (29/12/2026). Puro: sin red y sin página. Nada se guarda aquí:
   una persona revisa cada vino. Lo que no se entiende se devuelve aparte, y se enseña; lo dudoso se queda vacío. Ver docs/TU-BODEGA-DESDE-EL-MOVIL.md */
import {read,format} from './botella.mjs';
const txt=(v,n)=>String(v??'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9%€]+/g,' ').trim();
export const FIELDS=Object.freeze({name:'Vino',winery:'Bodega',type:'Tipo',do:'Denominación',grape:'Uva',vintage:'Añada',format:'Formato',bottle:'Precio por botella',glass:'Precio por copa',notes:'Notas',gtin:'Código de barras',stock:'Existencias',low:'Avisar cuando queden',lot:'Lote'});
/* primero lo más concreto. `cost`: lo que le cuesta al local. Nunca se toma por precio de venta ni se guarda */
const HEAD=[['cost',/\b(coste?s?|compra|proveedor|pvd|tarifa|margen|escandallo|cost|purchase|supplier|neto)\b/],['gtin',/\b(ean|ean13|gtin|upc|barras|barcode)\b/],['lot',/\b(lotes?|lot|batch)\b/],['low',/\b(minim[oa]s?|min|alerta|reorder)\b/],['glass',/\b(copas?|glass|by the glass)\b/],
  ['bottle',/\b(pvp|precios?|price|venta|carta|importe)\b/],['stock',/\b(stock|existencias?|unidades|uds|cantidad|inventario|quantity|qty|units)\b/],['vintage',/\b(anadas?|ano|cosecha|vintage|year|vendimia)\b/],['format',/\b(formatos?|volumen|tamano|capacidad|cl|ml|litros?|size)\b/],['type',/\b(tipos?|color|categoria|familia|clase|type|colour|category)\b/],['do',/\b(d o|do|doc|doca|denominacion|zona|region|origen|appellation|origin|pais|country)\b/],
  ['grape',/\b(uvas?|variedad(?:es)?|varietal|grapes?|variety|varieties)\b/],['winery',/\b(bodegas?|productor|elaborador|winery|producer|marca)\b/],['name',/\b(vinos?|nombre|referencias?|producto|descripcion|articulo|etiqueta|denominacion comercial|wines?|name|item|product)\b/],['notes',/\b(notas?|cata|comentarios?|observaciones|notes|description)\b/]];
export const headOf=t=>{const s=plain(t);return s&&s.length<=40?HEAD.find(([,re])=>re.test(s))?.[0]||'':''};

/* «24», «24.5», «1.250,00 €» → «24 €», «24,50 €», «1.250 €». Lo que no es un precio, vacío */
export function price(raw){
  let s=String(raw??'').replace(/€|eur(os?)?|\s/gi,'');if(!s||!/^\d[\d.,]*$/.test(s))return '';
  const c=s.lastIndexOf(','),d=s.lastIndexOf('.'),i=Math.max(c,d),dec=i>=0&&(c>=0&&d>=0||s.length-i-1!==3);const n=Number((dec?s.slice(0,i):s).replace(/[.,]/g,'')+(dec?'.'+s.slice(i+1):''));
  if(!(n>0&&n<100000))return '';const cents=Math.round(n*100),e=String(Math.floor(cents/100)).replace(/\B(?=(\d{3})+$)/g,'.');return e+(cents%100?','+String(cents%100).padStart(2,'0'):'')+' €';
}
const whole=v=>{const n=Number(String(v??'').replace(',','.').replace(/\s*(uds?|unidades|bot(ellas)?|units)\.?$/i,''));return v!==''&&v!=null&&Number.isFinite(n)&&n>=0&&n<=99999?Math.round(n):''};
const YEAR=/(?<!\d)(19[5-9]\d|20\d\d)(?!\d)/;
/* un título de la carta («TINTOS», «D.O. Rioja», «Por copas») da contexto a lo que viene debajo */
const HEADING=/^(nuestros |los |vinos? |carta de |our )*(tintos?|blancos?|rosados?|espumosos?|cavas?|champagnes?|champan|generosos?|dulces?|jereces|cervezas?|vinos?|bodega|reds?|whites?|roses?|sparkling|sweet|wines?|beers?)( wines?| y .*| por copas?| by the glass)?$/;
export function heading(t){const s=plain(t).replace(/^(d o|do|doca|d o ca|denominacion de origen)\s/,'').replace(/€/g,'').trim(),r=read(t);
  const isDo=!!r.do&&plain(r.do)===s,isType=HEADING.test(s),glass=/\b(copas?|by the glass)\b/.test(s);
  return isDo||isType||/^(vinos? )?(por copas?|by the glass)$/.test(s)?{type:isType?read(t.replace(/\by\b.*/i,'')).type:'',do:isDo?r.do:'',glass}:null}
const clip={name:80,winery:60,do:60,grape:80,notes:240};
function finish(v,all,ctx,said){
  const r=read(all),o={};for(const k of ['name','winery','do','grape','notes'])if(v[k])o[k]=txt(v[k],clip[k]);
  o.type=v.type||r.type||ctx.type||'';if(!o.do&&(r.do||ctx.do))o.do=r.do||ctx.do;if(!o.grape&&r.grape)o.grape=txt(r.grape,80);
  const y=v.vintage||(YEAR.exec(all)?.[0]??'');if(y)o.vintage=txt(y,24);o.format=v.format||format(all)||75;
  for(const k of ['bottle','glass','gtin','lot'])if(v[k])o[k]=v[k];for(const k of ['stock','low'])if(v[k]!==undefined&&v[k]!=='')o[k]=v[k];
  /* «sugerido» es lo que ha deducido el programa y no estaba escrito en su sitio */
  return {v:o,guess:['type','do','grape','vintage'].filter(k=>o[k]&&!v[k]&&!said)};
}

/* ── de una hoja: `map` permite a la persona corregir qué es cada columna ({'0':{2:'bottle'}}) ── */
export function fromSheets(sheets,{map={}}={}){
  const out=[],left=[],cols=[];
  sheets.forEach((sh,si)=>{
    const rows=sh.rows.map((r,i)=>({r,i})).filter(x=>x.r.some(Boolean));if(!rows.length)return;
    /* la cabecera es la fila, de las primeras, que más títulos conocidos tiene; al menos dos */
    let best=null;for(const x of rows.slice(0,15)){const h=x.r.map(headOf),n=new Set(h.filter(Boolean)).size;if(n>=2&&(!best||n>best.n))best={...x,h,n}}
    const width=Math.max(...rows.map(x=>x.r.length)),h=Array.from({length:width},(_,i)=>best?.h[i]||''),seen=new Set();
    for(let i=0;i<width;i++){if(!h[i]||h[i]==='cost')continue;if(seen.has(h[i]))h[i]='';else seen.add(h[i])}
    if(best&&!seen.has('name')){const i=h.indexOf('winery')>=0&&!h.includes('name')?h.findIndex((k,j)=>!k&&best.r[j]):-1;if(i>=0){h[i]='name';seen.add('name')}else if(h.includes('winery')){h[h.indexOf('winery')]='name'}}
    if(!best){   /* sin títulos: la primera columna con letras es el nombre y una de números con pinta de precio, la botella */
      const body=rows.map(x=>x.r),share=(i,f)=>body.filter(r=>r[i]&&f(r[i])).length/Math.max(1,body.filter(r=>r[i]).length);
      const n=[...Array(width).keys()].find(i=>share(i,x=>/\p{L}{3}/u.test(x))>.6);if(n!==undefined)h[n]='name';
      const p=[...Array(width).keys()].filter(i=>i!==n&&share(i,x=>!!price(x)&&!YEAR.test(x))>.7);if(p.length===1)h[p[0]]='bottle';
      const y=[...Array(width).keys()].find(i=>!h[i]&&share(i,x=>/^(19|20)\d\d$/.test(x))>.7);if(y!==undefined)h[y]='vintage';
    }
    for(const [i,f] of Object.entries(map[si]||{}))if(+i<width){if(f)for(let j=0;j<width;j++)if(h[j]===f)h[j]='';h[+i]=f}
    const body=rows.filter(x=>!best||x.i>best.i),sample=i=>body.map(x=>x.r[i]).find(Boolean)||'';
    for(let i=0;i<width;i++)if(best?.r[i]||sample(i))cols.push({sheet:si,sheetName:sh.name,i,title:best?.r[i]||`Columna ${i+1}`,field:h[i],sample:txt(sample(i),40)});
    const tab=heading(sh.name)||{type:'',do:''};let ctx={type:tab.type,do:tab.do};if(best)for(const x of rows.filter(x=>x.i<best.i))if(x.r.filter(Boolean).length===1){const t=heading(x.r.find(Boolean));if(t)ctx={type:t.type||ctx.type,do:t.do||ctx.do}}
    for(const x of body){
      const cells=x.r.filter(Boolean),one=cells.length===1?heading(cells[0]):null;if(one){ctx={type:one.type||ctx.type,do:one.do||(one.type?tab.do:ctx.do)};continue}
      if(best&&x.r.map(headOf).filter((k,i)=>k&&k===best.h[i]).length>=2)continue;   /* la cabecera repetida en cada página */
      const v={};h.forEach((k,i)=>{const c=x.r[i];if(k&&k!=='cost'&&c)v[k]=c});if(!v.name||!/\p{L}{2}/u.test(v.name)||/^(total|subtotal|suma)\b/i.test(v.name)){if(cells.length)left.push({row:x.i+1,sheet:sh.name,text:txt(cells.join(' · '),160)});continue}
      const lost=[],num=(k,f)=>{if(v[k]===undefined)return;const y=f(v[k]);if(y===''||y===null){lost.push(`${FIELDS[k]}: «${txt(v[k],24)}»`);delete v[k]}else v[k]=y};
      num('bottle',price);num('glass',price);num('stock',whole);num('low',whole);num('format',t=>format(t)||format(t+' cl')||null);if(v.type){const t=read(v.type).type;if(t)v.type=t;else delete v.type}
      if(v.vintage)v.vintage=/^(s\/?a|nv|n\/?a|-)$/i.test(v.vintage)?'':YEAR.exec(v.vintage)?.[0]||txt(v.vintage,24);if(v.gtin)v.gtin=String(v.gtin).replace(/\D/g,'');if(v.lot)v.lot=txt(v.lot,40);
      const where=[sh.name,`fila ${x.i+1}`].filter(Boolean).join(', ');out.push({...finish(v,[v.name,v.do,v.grape,v.type].filter(Boolean).join(' · '),ctx),where,lost});
    }
  });
  return {wines:out,left,cols};
}

/* ── de una carta escrita, pegada o leída de una foto: un renglón, un vino, con su precio al final ── */
const PRICE=/(\d{1,2}[.,]\d{3}(?:,\d{1,2})?|\d{1,4}(?:[.,]\d{1,2})?)\s*(€|eur\b|euros?\b)?/gi,WINERY=/\b(bodegas?|vinedos|celler|cellers|chateau|domaine|adegas?|vinicola|hermanos|winery)\b/;
export function pricesOf(line){
  let s=String(line).replace(/(\d+(?:[.,]\d+)?)\s*(cl|ml|l|litros?)\b/gi,m=>' '.repeat(m.length)),out=[],end=s.length;
  /* solo cuentan los números pegados al final (con sus puntos de guía, barras y «copa / botella»); un 2019 sin € es una añada */
  for(const m of [...s.matchAll(PRICE)].reverse()){const tail=s.slice(m.index+m[0].length,end);if(!/^[\s.·…|/\-–—()_]*(?:(?:copa|botella|bot|cop|glass|bottle|c|b)\b\.?[\s.·…|/\-–—():_]*)?$/i.test(tail))break;if(!m[2]&&YEAR.test(m[1])&&m[1].length===4)break;
    const near=s.slice(Math.max(0,m.index-9),m.index)+' # '+tail;out.unshift({p:price(m[1]),glass:/\b(copa|cop|glass)\b/i.test(near),bottle:/\b(botella|bot|bottle)\b/i.test(near)});end=m.index;if(out.length===2)break}
  return {list:out.filter(x=>x.p),rest:String(line).slice(0,end)};
}
const strip=s=>String(s).replace(/…|[.·_]{2,}/g,' ').replace(/(?:\b(copa|botella|bot|glass|bottle)\b[\s.:/]*)+$/i,'').replace(/^[\s\-–—•*·.,|/:]+|[\s\-–—•*·,|/:(]+$/g,'').replace(/\s+/g,' ').trim();
const euros=p=>Number(p.replace(/[^\d,]/g,'').replace(',','.'));
export function fromText(text){
  const out=[],left=[];let ctx={type:'',do:'',glass:false},hold=null;
  String(text||'').split(/\r?\n/).slice(0,3000).forEach((raw,i)=>{
    const line=txt(raw,240);if(!/\p{L}{2}/u.test(line)){if(line&&/\d/.test(line)&&hold){const {list}=pricesOf(line);if(list.length){take(hold.text+' '+line,hold.i);hold=null}}return}
    const {list}=pricesOf(line);if(list.length){take(line,i);return}
    const h=heading(strip(line));if(h){flush();ctx=h.type||h.glass?{type:h.type||(h.glass?'':ctx.type),do:'',glass:h.glass}:{...ctx,do:h.do};return}
    /* sin precio: o es el detalle del vino de arriba (bodega, uva, zona) o un nombre cuyo precio viene en el renglón siguiente */
    const r=read(line),last=out[out.length-1];
    if(last&&last.line===i-1&&!hold&&(r.grape||r.do||WINERY.test(plain(line)))){for(const k of ['grape','do'])if(!last.v[k]&&r[k]){last.v[k]=r[k];last.guess.push(k)}
      if(!last.v.winery){const w=strip(line).split(/\s*[,·|;–—]\s*/).find(x=>WINERY.test(plain(x)));if(w)last.v.winery=txt(w,60)}if(!last.v.vintage&&r.vintage)last.v.vintage=r.vintage;last.line=i;return}
    flush();hold={text:line,i};
  });
  function flush(){if(hold)left.push({row:hold.i+1,text:hold.text});hold=null}
  function take(line,i){
    if(hold&&hold.i!==i)flush();const {list,rest}=pricesOf(line),body=strip(rest),parts=body.split(/\s*(?:,(?!\d)|[·|;–—]|\s-\s|\()\s*/).map(strip).filter(Boolean);
    const v={};const w=parts.findIndex((x,k)=>k>0&&WINERY.test(plain(x)));if(w>0)v.winery=parts[w];
    v.name=strip((parts[0]||'').replace(new RegExp(YEAR.source,'g'),'').replace(/\d+(?:[.,]\d+)?\s*(cl|ml|l|litros?)\b/gi,'').replace(/\(\s*\)/g,''));
    if(!/\p{L}{2}/u.test(v.name)){left.push({row:i+1,text:line});return}
    if(list.length===2){const [a,b]=list,g=a.glass||b.bottle?a:b.glass||a.bottle?b:euros(a.p)<=euros(b.p)?a:b;v.glass=g.p;v.bottle=(g===a?b:a).p}else if(list[0].glass||(ctx.glass&&!list[0].bottle))v.glass=list[0].p;else v.bottle=list[0].p;
    out.push({...finish(v,body,ctx),where:`renglón ${i+1}`,lost:[],line:i});
  }
  flush();return {wines:out.map(({line,...x})=>x),left,cols:[]};
}

/* el lote impreso: «L 23-115», «LOTE: A1234». Si no hay ninguno claro, vacío */
export const lotOf=text=>{for(const l of String(text||'').split('\n')){const m=/(?:^|[\s(])(?:lote|lot|l)\s*[.:\-nº°]*\s*([A-Z0-9][A-Z0-9\-/. ]{2,18})/i.exec(l);const c=m&&m[1].trim().replace(/[\s.\-/]+$/,'').toUpperCase();if(c&&(c.match(/\d/g)||[]).length>=2&&!/^\d+\s?(CL|ML|L|%)/.test(c))return c}return ''};
