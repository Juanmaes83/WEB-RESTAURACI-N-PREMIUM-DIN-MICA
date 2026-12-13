/* CLASS 39 — MEDIDOR · MODELO (puro, sin DOM)

   Referencias: el medidor de picante de MOLTEN (vídeo 093104: un dial semicircular cuya
   aguja sube al cambiar de salsa, con su cifra en Scoville y un filtro por intensidad) y
   el de calorías de sprig (vídeo 234831). En restauración: un atributo numérico de cada
   plato (picante, curación, maduración, graduación…) en un dial; la aguja y la cifra
   cambian con el plato activo y la carta se filtra por tramos de intensidad.

   Datos: Project State `modules.meter`. El atributo, la escala, los tramos y el valor de
   cada plato los decide el Studio; los platos son los de la carta (`dishes`) y se
   nombran por su id. Los valores se guardan POR ATRIBUTO (`values[clave][idDelPlato]`):
   cambiar de picante a curación no reinterpreta los números de otro atributo. Un plato sin
   valor enseña «Sin dato»; un valor marcado `demo` es de demostración y se dice.
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const fin=v=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v));
  const str=(v,d='')=>typeof v==='string'?v.trim():(typeof v==='number'&&Number.isFinite(v)?String(v):d);
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const slug=v=>str(v).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const MAX_ITEMS=24,MAX_BANDS=6;

  /* la aguja (de la referencia): sube con un muelle algo vivo que se pasa un poco y vuelve */
  const NEEDLE={k:140,d:15};

  /* plantillas de atributo para el Studio: sólo atributo, escala y tramos; los valores de
     cada plato se ponen a mano (no se inventa nada) */
  const TEMPLATES=Object.freeze({
    picante:{attribute:{key:'picante',label:'Picante',unit:''},scale:{min:0,max:5,step:1,decimals:0},
      bands:[{upTo:0,label:'Sin picante'},{upTo:2,label:'Suave'},{upTo:3,label:'Medio'},{upTo:5,label:'Picante'}]},
    curacion:{attribute:{key:'curacion',label:'Curación',unit:'meses'},scale:{min:0,max:36,step:1,decimals:0},
      bands:[{upTo:3,label:'Tierno'},{upTo:9,label:'Semicurado'},{upTo:18,label:'Curado'},{upTo:36,label:'Añejo'}]},
    maduracion:{attribute:{key:'maduracion',label:'Maduración',unit:'días'},scale:{min:0,max:90,step:1,decimals:0},
      bands:[{upTo:14,label:'Fresca'},{upTo:30,label:'Madurada'},{upTo:60,label:'Larga'},{upTo:90,label:'Extrema'}]},
    /* Scoville real: de 0 a millones; sólo se lee bien en escala logarítmica */
    scoville:{attribute:{key:'scoville',label:'Picante (Scoville)',unit:'SHU'},scale:{min:0,max:3000000,step:1,decimals:0,type:'log'},
      bands:[{upTo:0,label:'Sin picante'},{upTo:2500,label:'Suave'},{upTo:30000,label:'Medio'},{upTo:300000,label:'Picante'},{upTo:3000000,label:'Extremo'}]},
    graduacion:{attribute:{key:'graduacion',label:'Graduación',unit:'% vol.'},scale:{min:0,max:20,step:.5,decimals:1},
      bands:[{upTo:0,label:'Sin alcohol'},{upTo:6,label:'Ligera'},{upTo:12,label:'Media'},{upTo:20,label:'Alta'}]}
  });

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Intensidad',
    title:'¿Cuánto pica cada plato?',
    lead:'',
    attribute:TEMPLATES.picante.attribute,
    scale:TEMPLATES.picante.scale,
    bands:TEMPLATES.picante.bands,
    dial:{cool:'#f1c453',hot:'#d4301f',ground:'',ink:''},
    labels:{noData:'Sin dato',demo:'Valor de ejemplo',all:'Todos',open:'Ver la ficha',filter:'Filtrar por intensidad',
      dishes:'Platos',empty:'Ningún plato de la carta en este tramo.',of:'de',prev:'Plato anterior',next:'Plato siguiente'},
    start:'',
    values:{}
  });

  /* la escala: mín < máx; paso > 0; de 0 a 2 decimales; tipo lineal o logarítmico
     (log10(1+v), así el 0 cabe; necesita mínimo ≥ 0: con negativos vuelve a lineal) */
  function scaleOf(S={}){
    const D=DEFAULTS.scale;
    let min=fin(S.min)?Number(S.min):D.min,max=fin(S.max)?Number(S.max):D.max;
    if(!(max>min)){min=D.min;max=D.max}
    const step=fin(S.step)&&Number(S.step)>0?Math.min(Number(S.step),max-min):D.step;
    const decimals=fin(S.decimals)?Math.round(clamp(Number(S.decimals),0,2)):D.decimals;
    const type=S.type==='log'&&min>=0?'log':'linear';
    return {min,max,step,decimals,type};
  }
  /* los tramos: límites superiores crecientes dentro de la escala; el último llega al
     máximo para que todo valor tenga tramo. Tramo i = (límite i−1, límite i]; el primero
     empieza en el mínimo incluido. */
  function bandsOf(list,sc){
    const src=Array.isArray(list)&&list.length?list:DEFAULTS.bands;
    const out=[];
    src.forEach(b=>{
      if(!b||!fin(b.upTo))return;
      const upTo=clamp(Number(b.upTo),sc.min,sc.max),label=str(b.label);
      if(!label||out.length&&upTo<=out[out.length-1].upTo)return;
      out.push({upTo,label});
    });
    if(!out.length)out.push({upTo:sc.max,label:str(src[0]?.label)||DEFAULTS.attribute.label});
    const res=out.length>MAX_BANDS?out.slice(0,MAX_BANDS-1).concat([out[out.length-1]]):out;
    res[res.length-1]={...res[res.length-1],upTo:sc.max};
    return res;
  }

  /* dishes: la carta ya traducida [{id,name,meta,short,price,image,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS,A=r.attribute||{},L=r.labels||{},G=r.dial||{};
    const label=str(A.label)||D.attribute.label;
    const attribute={key:slug(A.key)||slug(label)||D.attribute.key,label,unit:str(A.unit,'')};
    const scale=scaleOf(r.scale);
    const bands=bandsOf(r.bands,scale);
    const vals=(r.values&&typeof r.values==='object'&&r.values[attribute.key]&&typeof r.values[attribute.key]==='object')?r.values[attribute.key]:{};
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false).slice(0,MAX_ITEMS);
    const items=menu.map(d=>{
      const cell=vals[d.id];
      const rawV=cell&&typeof cell==='object'?cell.v:cell;
      const value=fin(rawV)?clamp(Number(rawV),scale.min,scale.max):null;
      return {id:d.id,name:str(d.name)||d.id,meta:str(d.meta),short:str(d.short),price:str(d.price),image:str(d.image)||str(d.image?.src),
        value,demo:value!==null&&!!(cell&&typeof cell==='object'&&cell.demo)};
    });
    const labels={};Object.keys(D.labels).forEach(k=>labels[k]=str(L[k])||D.labels[k]);
    const start=items.some(i=>i.id===str(r.start))?str(r.start):'';
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      attribute,scale,bands,
      dial:{cool:hex(G.cool,D.dial.cool),hot:hex(G.hot,D.dial.hot),ground:hex(G.ground,''),ink:hex(G.ink,'')},
      labels,start,items
    };
  }
  /* un medidor necesita platos y al menos uno con valor */
  const ready=s=>!!(s&&s.enabled&&s.items.length>=1&&s.items.some(i=>i.value!==null));

  /* posición en la escala (0–1) y ángulo de la aguja: −90° (mínimo, a la izquierda) a
     +90° (máximo, a la derecha). Sin dato: la aguja descansa en el mínimo. */
  const L=x=>Math.log10(1+Math.max(0,x)),Linv=y=>10**y-1;
  const isLog=s=>s?.scale?.type==='log';
  function ratio(s,v){
    if(v===null||!fin(v))return 0;
    const {min,max}=s.scale,x=clamp(Number(v),min,max);
    return isLog(s)?clamp((L(x)-L(min))/(L(max)-L(min))):clamp((x-min)/(max-min));
  }
  const angle=(s,v)=>-90+180*ratio(s,v);
  function valueAt(s,a){
    const t=clamp((a+90)/180),{min,max}=s.scale;
    return isLog(s)?clamp(Linv(L(min)+t*(L(max)-L(min))),min,max):min+t*(max-min);
  }
  /* la cifra mientras gira la aguja: al paso en lineal; en logarítmica, a dos cifras
     significativas (de 0 a millones, redondear al paso enseñaría ruido) */
  function spinValue(s,v){
    if(!fin(v))return v;
    if(!isLog(s))return Math.round(v/s.scale.step)*s.scale.step;
    if(Math.abs(v)<10)return Math.round(v/s.scale.step)*s.scale.step;
    const k=10**(Math.floor(Math.log10(Math.abs(v)))-1);return Math.round(v/k)*k;
  }
  /* el tramo de un valor (índice) o −1 sin dato */
  function bandOf(s,v){
    if(v===null||!fin(v))return -1;
    const i=s.bands.findIndex(b=>Number(v)<=b.upTo+1e-9);
    return i<0?s.bands.length-1:i;
  }
  /* el rango de un tramo: [desde, hasta] y si `desde` está incluido */
  function rangeOf(s,i){
    const b=s.bands[i];if(!b)return null;
    return i===0?{from:s.scale.min,to:b.upTo,includeFrom:true}:{from:s.bands[i-1].upTo,to:b.upTo,includeFrom:false};
  }
  /* los platos que deja ver un filtro: 'all' o el índice de un tramo */
  function filter(s,f){
    if(f==='all'||f===undefined||f===null||f==='')return s.items.slice();
    const i=Number(f);return s.items.filter(it=>bandOf(s,it.value)===i);
  }
  const counts=s=>s.bands.map((_,i)=>s.items.filter(it=>bandOf(s,it.value)===i).length);
  /* la cifra: con los decimales de la escala y coma decimal */
  function format(s,v,lang='es'){
    if(v===null||!fin(v))return s.labels.noData;
    const d=s.scale.decimals,x=Number(v);
    /* de diez mil en adelante, con separador de miles (3.000.000 SHU) */
    if(Math.abs(x)>=10000)return x.toLocaleString(/^en/.test(lang)?'en-US':'es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
    const n=x.toFixed(d);
    return /^en/.test(lang)?n:n.replace('.',',');
  }
  /* el plato que queda activo tras filtrar: el mismo si sigue visible; si no, el primero */
  function keepActive(visible,active){
    if(visible.some(i=>i.id===active))return active;
    return visible[0]?.id||'';
  }
  /* el plato inicial: el elegido en el Studio o el primero con valor */
  const firstActive=s=>s.start||s.items.find(i=>i.value!==null)?.id||s.items[0]?.id||'';
  /* color de un punto de la escala entre el frío y el caliente */
  function mix(a,b,t){
    const p=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),A=p(a),B=p(b);
    return '#'+A.map((x,k)=>Math.round(x+(B[k]-x)*clamp(t)).toString(16).padStart(2,'0')).join('');
  }
  /* un paso del muelle (semi-implícito, estable con dt de hasta 64 ms) */
  function spring(x,v,target,{k,d},dt){
    const h=Math.min(.064,Math.max(0,dt));
    const a=-k*(x-target)-d*v;const nv=v+a*h,nx=x+nv*h;
    const done=Math.abs(nx-target)<.05&&Math.abs(nv)<.5;
    return done?{x:target,v:0,done:true}:{x:nx,v:nv,done:false};
  }

  const api=Object.freeze({DEFAULTS,TEMPLATES,MAX_ITEMS,MAX_BANDS,NEEDLE,
    clamp,slug,normalize,ready,ratio,angle,valueAt,spinValue,isLog,bandOf,rangeOf,filter,counts,format,keepActive,firstActive,mix,spring});
  if(typeof window!=='undefined')window.RestaurantMeterModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
