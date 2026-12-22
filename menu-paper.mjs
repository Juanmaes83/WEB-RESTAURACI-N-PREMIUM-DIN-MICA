import {groups,read,summary,approvedFor} from './kitchen-review.mjs';

const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const params=new URLSearchParams(location.search);
const local=['localhost','127.0.0.1'].includes(location.hostname);
function linkFor(id){
  const site=params.get('restaurantSite')||document.documentElement.dataset.restaurantId;
  if(site&&!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(site))return null;
  if(!local && (document.documentElement.dataset.restaurantCloud!=='site'||!site))return null;
  if(params.has('restaurantPublication')||params.has('cloud')||params.has('studioPreview'))return null;
  const url=new URL('/',location.origin);
  if(site)url.searchParams.set('restaurantSite',site);
  url.searchParams.set('carta','lectura');
  if(id)url.searchParams.set('plato',id);
  return url.href;
}
let library;
async function qr(url){
  if(!window.qrcode){
    library??=new Promise((resolve,reject)=>{
      const s=make('script');
      s.src='/vendor/qrcode-generator.js';
      s.onload=resolve;s.onerror=reject;document.head.append(s);
    });
    await library;
  }
  const code=window.qrcode(0,'M');
  code.addData(url);code.make();
  const img=make('img');
  img.alt='QR de la carta';
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(code.createSvgTag(5,20));
  await img.decode();
  return img;
}
function revision(rows){
  let h=2166136261;
  for(const ch of JSON.stringify(rows))h=Math.imul(h^ch.charCodeAt(0),16777619);
  return (h>>>0).toString(16).padStart(8,'0').toUpperCase();
}
export function attach(dialog,content){
  const tools=make('div'), label=make('label','Información de cocina '),filter=make('select');
  tools.className='paper-tools';
  filter.add(new Option('Toda la carta',''));
  for(const name of groups.contains.slice(1))filter.add(new Option(name,name));
  for(const name of groups.diets.slice(1))filter.add(new Option(name,name));
  label.append(filter);
  const info=make('p'),note=make('p'),open=make('button','QR e impresión'),panel=make('div');
  info.setAttribute('role','status');
  panel.hidden=true;
  const target=make('select'),anchor=make('a'),code=make('div');
  target.setAttribute('aria-label','Destino del QR');
  anchor.textContent='Abrir enlace para compartir o grabar en NFC';
  const actions=make('div');
  panel.append(target,code,anchor,actions);
  tools.append(label,open,info,note,panel);
  content.before(tools);
  let rows=[],first=true,stamp='',turn=0;
  function apply(){
    const value=filter.value;
    for(const row of rows){
      const record=row.record;
      row.node.hidden=!!value&&!(row.valid&&[...record.contains,...record.traces,...record.diets].includes(value));
    }
    for(const section of content.querySelectorAll('section'))section.hidden=!section.querySelector('details:not([hidden])');
    const sections=content.querySelectorAll('section');
    for(const [i,b] of [...content.querySelectorAll('nav button')].entries())b.hidden=!!sections[i]?.hidden;
    const pending=rows.filter(r=>!r.valid).length;
    const count=rows.filter(r=>!r.node.hidden).length;
    const selection=groups.diets.slice(1).includes(value)?'Dieta · ':'Contiene o puede contener · ';
    info.textContent=(value?selection+value+' · '+count+(count===1?' coincidencia':' coincidencias')+' · ':'')+pending+(pending===1?' pendiente':' pendientes')+' de revisión. Consulta en sala antes de pedir.';
  }
  filter.onchange=apply;
  async function draw(){
    const n=++turn;
    code.replaceChildren();
    const url=linkFor(target.value);
    anchor.hidden=!url;target.hidden=!url;
    if(!url){code.textContent='El QR requiere la web pública del restaurante.';return}
    anchor.href=url;
    try{
      const img=await qr(url);
      if(turn===n)code.replaceChildren(img);
    }catch{if(turn===n)code.textContent='No se pudo generar el QR.'}
  }
  target.onchange=draw;
  open.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)draw()};
  const sheet=make('article');
  sheet.id='menu-paper';
  document.body.append(sheet);
  const outdated=make('p','La carta ha cambiado y esta copia ya no es válida. Actualiza la carta antes de imprimir.');
  const reload=make('button','Actualizar carta');
  outdated.setAttribute('role','alert');
  outdated.hidden=reload.hidden=true;
  reload.onclick=()=>location.reload();
  tools.append(outdated,reload);
  const isOutdated=()=>dialog.dataset.outdated==='true';
  function expire(){
    if(!isOutdated())return;
    turn++;
    content.hidden=true;panel.hidden=true;
    open.disabled=filter.disabled=true;
    sheet.replaceChildren();
    document.body.classList.remove('printing-menu');
    outdated.hidden=reload.hidden=false;
  }
  window.addEventListener('restaurant:publication-changed',expire);
  expire();
  for(const kind of ['Carta A4','Alérgenos A4','QR de mesa']){
    const b=make('button',kind);
    actions.append(b);
    b.onclick=async()=>{
      if(isOutdated())return;
      const table=kind==='QR de mesa', food=kind==='Alérgenos A4';
      const url=linkFor(table?target.value:'');
      if(!url){code.textContent='Abre la web pública para imprimir con QR.';return}
      const original=stamp,selected=target.value;
      let img;
      try{img=await qr(url)}catch{code.textContent='No se pudo preparar el QR.';return}
      if(stamp!==original||selected!==target.value||!dialog.open||isOutdated())return;
      const title=make('h1',window.RestaurantStudioConfig.get('brand.name')||'Carta');
      const heading=make('header');
      heading.append(img,title,make('p',stamp));
      sheet.replaceChildren(heading);
      if(local)sheet.append(make('p','ENSAYO LOCAL · No distribuir'));
      if(table){
        sheet.className='table-code';
        sheet.append(make('h2',rows.find(r=>r.id===selected)?.name||'Escanea para ver la carta'));
      }else{
        sheet.className='';
        sheet.append(make('h2',food?'Alérgenos y posibles trazas':'Carta'));
        if(food)sheet.append(make('p','Consulta en sala antes de pedir. Una revisión pendiente no indica ausencia de alérgenos.'));
        for(const row of rows){
          const block=make('section');
          block.append(make('strong',row.name),make('b',row.price),make('small',row.status));
          if(food)block.append(make('p',row.lines.join(' · ')));
          sheet.append(block);
        }
        if(!food)sheet.append(Object.assign(make('p','Si te sobra comida, consulta al equipo cómo llevártela.'),{className:'takeaway-note'}));
      }
      document.body.classList.add('printing-menu');
      window.print();
    };
  }
  window.addEventListener('afterprint',()=>document.body.classList.remove('printing-menu'));
  return ()=>{
    const dishes=window.RestaurantStudioConfig.get('dishes');
    const old=target.value;
    target.replaceChildren(new Option('Toda la carta',''));
    rows=[...content.querySelectorAll('summary[data-reading-id]')].map(s=>{
      const id=s.dataset.readingId,d=dishes.find(v=>v?.id===id),record=d?read(d):null;
      const lines=summary(d,record);
      const valid=approvedFor(d,record);
      const name=s.querySelector('strong').textContent;
      target.add(new Option(name,id));
      return {id,node:s.parentElement,name,price:s.querySelector('span').textContent,status:s.querySelector('small').textContent,lines,valid,record};
    });
    const requested=first?params.get('plato'):old;
    const dish=rows.find(r=>r.id===requested);
    target.value=dish?.id||'';
    const version=revision(rows.map(({id,name,price,status,lines})=>[id,name,price,status,lines]));
    stamp=new Date().toLocaleDateString('es-ES')+' · Revisión '+version;
    note.textContent=stamp;
    if(params.get('plato')&&!rows.some(r=>r.id===params.get('plato')))note.textContent+=' · El plato ya no está disponible. Puedes consultar la carta completa de este local.';
    if(first&&dish){dish.node.open=true;requestAnimationFrame(()=>dish.node.querySelector('summary').focus())}
    first=false;apply();
    if(!panel.hidden)draw();
  };
}
