/* B21 y B59 · Llevarse las fotos de la fiesta. Solo quien revisa, y solo las aprobadas. El .zip se hace en su aparato: no queda ninguna copia en el servidor.
   La lista se vuelve a pedir al descargar: lo que se retiró mientras tanto no entra. Ver docs/CAMARA-DE-LA-FIESTA.md */
import {h} from './celebraciones-api.mjs';
import {archivoDe,PAGINA,porHoras} from './commerce/camara-fiesta.mjs';
import {zip} from './commerce/zip.mjs';
const I=window.RestaurantIdiomas,t=I.t;
/* un móvil no aguanta mil fotos de golpe: se guardan en varios archivos */
export const POR_ARCHIVO=150;
I.add({'Llevarte las fotos':'Take the photos with you','Van las que se ven. Toca una foto para dejarla fuera.':'The shown ones go. Tap a photo to leave it out.','Buscando las fotos…':'Finding the photos…','De quién':'By whom','De todos':'Everyone','Sin nombre':'No name','Todas':'All','Ninguna':'None','Quitar las de las {h}':'Leave out the {h} ones','Poner las de las {h}':'Include the {h} ones',
  'Descargar {n} fotos':'Download {n} photos','Descargar 1 foto':'Download 1 photo','Elige alguna foto.':'Choose at least one photo.','Preparando {n} de {m}':'Preparing {n} of {m}','Parar':'Stop','Parado. No se ha guardado nada más.':'Stopped. Nothing else was saved.','Van en {n} archivos. Tu navegador puede pedirte permiso para guardarlos.':'They come in {n} files. Your browser may ask for permission to save them.',
  'Guardada 1 foto.':'1 photo saved.','Guardadas {n} fotos.':'{n} photos saved.','{n} se han retirado mientras tanto y no van.':'{n} were withdrawn in the meantime and are not included.','1 se ha retirado mientras tanto y no va.':'1 was withdrawn in the meantime and is not included.','Faltan {n}, que no han podido bajar. Prueba otra vez.':'{n} are missing because they could not be downloaded. Try again.','Falta 1, que no ha podido bajar. Prueba otra vez.':'1 is missing because it could not be downloaded. Try again.',
  'Ya no están disponibles.':'They are no longer available.','Lo que descargues ya no se borra solo. Compártelo solo con los tuyos.':'What you download is no longer deleted for you. Share it only with your people.','Fuera':'Left out'});
/* todas las aprobadas, de página en página. Lo que cambie entre dos páginas no se repite */
export async function aprobadas(call){
  const m=new Map();for(let o=0;o<20000;o+=PAGINA){const x=await call('camaraMesa',{status:'yes',offset:o});if(!x.ok)throw Object.assign(new Error('mesa'),{x});for(const f of x.photos)m.set(f.id,f);if(x.photos.length<PAGINA)break}
  return m;
}
const baja=async(f,signal)=>{for(let i=0;;i++)try{const r=await fetch(f.url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw new Error('foto');const b=await r.blob();return {data:new Uint8Array(await b.arrayBuffer()),tipo:b.type}}catch(e){if(signal.aborted||i)throw e}};
function guarda(partes,nombre){const u=URL.createObjectURL(new Blob(partes,{type:'application/zip'})),a=h('a',{href:u,download:nombre});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}

export function rollo(ctx,{hora,alCerrar}){
  const {call,c}=ctx;let todas=[],fuera=new Set(),quien='',para=null,dice='Buscando las fotos…',datos={},hecho=0,total=0;
  const D=h('dialog',{class:'cm-rollo','aria-labelledby':'cm-rollo-t'}),cierra=()=>{para?.abort();D.close()},off=I.onChange(()=>pinta());
  D.addEventListener('close',()=>{para?.abort();off();D.remove();alCerrar?.()});
  /* cada miniatura se hace una vez: si no, todas parpadearían en negro a cada toque */
  const minis=new Map(),mini=f=>{if(!minis.has(f.id))minis.set(f.id,h('img',{src:f.url||'',alt:'',loading:'lazy',onerror:e=>{e.target.hidden=true}}));return minis.get(f.id)};
  const vistas=()=>quien===''?todas:todas.filter(f=>(f.author||'-')===quien),van=()=>vistas().filter(f=>!fuera.has(f.id)),di=(k,v={})=>{dice=k;datos=v;const p=D.querySelector('[data-dice]');if(p)p.textContent=k?t(k,v):''};
  const pie=()=>{const n=van().length;return para?[h('progress',{max:String(total||1),value:String(hecho),'aria-label':t('Preparando {n} de {m}',{n:hecho,m:total})}),h('button',{type:'button',class:'cb-sec','data-parar':'',onclick:()=>para.abort()},t('Parar'))]:[h('button',{type:'button',class:'cm-abre','data-bajar':'',onclick:descarga},n===1?t('Descargar 1 foto'):t('Descargar {n} fotos',{n})),h('button',{type:'button',class:'cb-sec','data-cierra':'',onclick:cierra},t('Cerrar'))]};
  const pon=(l,si)=>{for(const f of l)si?fuera.delete(f.id):fuera.add(f.id)};
  function pinta(foco){
    const autores=[...new Set(todas.map(f=>f.author||'-'))].sort((a,b)=>a.localeCompare(b,'es')),n=van().length,rolloArriba=D.querySelector('.cm-rollo-c')?.scrollTop||0;
    D.replaceChildren(h('header',{},h('h2',{id:'cm-rollo-t',tabIndex:-1},t('Llevarte las fotos')),h('p',{class:'cm-nota'},t('Van las que se ven. Toca una foto para dejarla fuera.')),
        todas.length?h('div',{class:'cm-rollo-f'},autores.length>1?h('label',{},t('De quién'),h('select',{'data-quien':'',disabled:!!para,onchange:e=>{quien=e.target.value;pinta('[data-quien]')}},h('option',{value:''},t('De todos')),autores.map(a=>h('option',{value:a,selected:a===quien},a==='-'?t('Sin nombre'):a)))):null,
          h('button',{type:'button',class:'cb-sec','data-todo':'',disabled:!!para,onclick:()=>{pon(vistas(),!n);pinta('[data-todo]')}},t(n?'Ninguna':'Todas'))):null),
      h('div',{class:'cm-rollo-c'},porHoras(vistas()).map(g=>{const hay=g.fotos.some(f=>!fuera.has(f.id));return h('section',{},h('h3',{},h('button',{type:'button','data-hora':g.k,'aria-pressed':String(hay),'aria-label':t(hay?'Quitar las de las {h}':'Poner las de las {h}',{h:g.hora}),disabled:!!para,onclick:()=>{pon(g.fotos,!hay);pinta(`[data-hora="${g.k}"]`)}},t('A las {h}',{h:g.hora}),h('span',{},`${g.fotos.filter(f=>!fuera.has(f.id)).length}/${g.fotos.length}`))),
        h('ul',{},g.fotos.map(f=>h('li',{},h('button',{type:'button','data-una':f.id,'aria-pressed':String(!fuera.has(f.id)),disabled:!!para,'aria-label':f.author?t('Foto de {q}, a las {h}',{q:f.author,h:hora(f.at)}):t('Foto a las {h}',{h:hora(f.at)}),onclick:()=>{pon([f],fuera.has(f.id));pinta(`[data-una="${f.id}"]`)}},mini(f),fuera.has(f.id)?h('span',{'aria-hidden':'true'},t('Fuera')):null)))))})),
      h('footer',{},h('p',{'data-dice':'',role:'status'},dice?t(dice,datos):''),h('div',{class:'cb-fila'},pie()),h('p',{class:'cm-nota'},t('Lo que descargues ya no se borra solo. Compártelo solo con los tuyos.'))));
    D.querySelector('.cm-rollo-c').scrollTop=rolloArriba;if(foco)D.querySelector(foco)?.focus({preventScroll:true});
  }
  async function descarga(){
    const pedidas=van();if(!pedidas.length)return di('Elige alguna foto.');
    para=new AbortController();const s=para.signal;hecho=0;total=pedidas.length;let bien=0,mal=0,ido=0;const partes=Math.ceil(total/POR_ARCHIVO);
    di(partes>1?'Van en {n} archivos. Tu navegador puede pedirte permiso para guardarlos.':'Preparando {n} de {m}',{n:partes>1?partes:0,m:total});pinta('[data-parar]');
    const paso=()=>{const p=D.querySelector('progress');if(p){p.value=hecho;p.setAttribute('aria-label',t('Preparando {n} de {m}',{n:hecho,m:total}))}if(partes<2)di('Preparando {n} de {m}',{n:hecho,m:total})};
    try{
      for(let k=0;k<partes;k++){
        /* la lista de ahora: enlaces frescos (duran cinco minutos) y sin lo retirado */
        const hoy=await aprobadas(call),tanda=pedidas.slice(k*POR_ARCHIVO,(k+1)*POR_ARCHIVO),cola=tanda.map(f=>hoy.get(f.id)).filter(Boolean),listas=new Map();ido+=tanda.length-cola.length;hecho+=tanda.length-cola.length;let i=0;
        await Promise.all(Array.from({length:4},async()=>{while(i<cola.length&&!s.aborted){const f=cola[i++];try{listas.set(f.id,{...await baja(f,s),f})}catch{if(!s.aborted)mal++}hecho++;paso()}}));
        if(s.aborted)break;
        /* y otra vez antes de guardar: retirar una foto a mitad de la descarga también cuenta */
        const aun=listas.size?await aprobadas(call):new Map(),van2=cola.filter(f=>listas.has(f.id)&&aun.has(f.id));ido+=listas.size-van2.length;if(s.aborted)break;
        if(van2.length){guarda(zip(van2.map(f=>{const x=listas.get(f.id);return {name:archivoDe(f,x.tipo),data:x.data,at:f.at}})),`${archivoDe.titulo(c.title)}${partes>1?`-${k+1}`:''}.zip`);bien+=van2.length}
      }
      const fin=s.aborted;para=null;if(ido){const x=await aprobadas(call);todas=[...x.values()]}
      dice='';pinta('[data-bajar]');const y=[fin?t('Parado. No se ha guardado nada más.'):'',bien?bien===1?t('Guardada 1 foto.'):t('Guardadas {n} fotos.',{n:bien}):'',ido?ido===1?t('1 se ha retirado mientras tanto y no va.'):t('{n} se han retirado mientras tanto y no van.',{n:ido}):'',mal?mal===1?t('Falta 1, que no ha podido bajar. Prueba otra vez.'):t('Faltan {n}, que no han podido bajar. Prueba otra vez.',{n:mal}):''];
      D.querySelector('[data-dice]').textContent=y.filter(Boolean).join(' ');
    }catch(e){para=null;if(e.x){D.close();return ctx.fuera(e.x)}dice='No hay conexión. Prueba otra vez.';datos={};pinta('[data-bajar]')}
  }
  D.style.setProperty('--tit',getComputedStyle(ctx.main).getPropertyValue('--tit'));pinta();document.body.append(D);D.showModal();D.querySelector('h2').focus();
  aprobadas(call).then(m=>{todas=[...m.values()];dice='';pinta()}).catch(e=>{if(e.x){D.close();ctx.fuera(e.x)}else di('No hay conexión. Prueba otra vez.')});
}
