/* Studio móvil · fotos (27/12/2026). La foto se reduce en el móvil (así también pierde la ubicación que guarda la cámara),
   se queda en el móvil hasta que sube y solo entonces cambia en el proyecto. Si falla la conexión, no hay que repetirla. */
const DB='studio-movil',MAX=2000;
export async function shrink(file,{logo=false}={}){
  let img;
  try{img=await createImageBitmap(file,{imageOrientation:'from-image'})}
  catch{const url=URL.createObjectURL(file);try{img=new Image();img.src=url;await img.decode()}catch{throw new Error('leer')}finally{setTimeout(()=>URL.revokeObjectURL(url),4000)}}
  const w=img.width||img.naturalWidth,h=img.height||img.naturalHeight,s=Math.min(1,(logo?1000:MAX)/Math.max(w,h));if(!w||!h)throw new Error('leer');
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close?.();
  const type=logo&&file.type!=='image/jpeg'?'image/png':'image/jpeg',blob=await new Promise(ok=>c.toBlob(ok,type,.86));if(!blob)throw new Error('leer');
  return {blob,width:c.width,height:c.height};
}
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function tx(mode,fn){const db=await open();try{return await new Promise((ok,no)=>{const t=db.transaction('fotos',mode),q=fn(t.objectStore('fotos'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)})}finally{db.close()}}

export function createPhotos({key,sign,edit,onChange=()=>{},put=(url,body,type)=>fetch(url,{method:'PUT',headers:{'Content-Type':type},body}),later=(f,ms)=>setTimeout(f,ms)}){
  let jobs=[],running=false,tries=0,stopped=false,state='';const local=new Map();
  const url=j=>{const k=j.cloudPath||j.id;if(!local.has(k))local.set(k,URL.createObjectURL(new Blob([j.data],{type:j.type})));return local.get(k)};
  const save=j=>tx('readwrite',s=>s.put(j)).then(()=>{j.kept=true},()=>{j.kept=false}),drop=j=>tx('readwrite',s=>s.delete(j.id)).catch(()=>{});
  const out=j=>{jobs=jobs.filter(x=>x!==j)};
  const api={
    jobs:()=>jobs,state:()=>state,kept:()=>jobs.every(j=>j.kept!==false),url:path=>local.get(path)||'',
    pending(k,id){const j=[...jobs].reverse().find(x=>x.k===k&&x.target===id);return j?url(j):''},
    async load(){
      let was=[];try{was=(await tx('readonly',s=>s.getAll())).filter(j=>j.key===key).map(j=>({...j,kept:true}))}catch{}
      /* mientras se leía ha podido entrar una foto nueva: manda la nueva, y ninguna se pierde */
      const same=(a,b)=>a.k===b.k&&a.target===b.target,old=was.filter(j=>!jobs.some(x=>x.id===j.id||same(x,j)));
      for(const j of was)if(!old.includes(j)&&!jobs.some(x=>x.id===j.id))await drop(j);
      jobs=[...old,...jobs];if(jobs.length){onChange();api.run()}
    },
    async add(k,target,file,opts){
      const {blob}=await shrink(file,opts),j={id:crypto.randomUUID(),key,k,target,type:blob.type,data:await blob.arrayBuffer()};
      for(const old of jobs.filter(x=>x.k===k&&x.target===target&&!x.busy))await drop(old);
      jobs=[...jobs.filter(x=>!(x.k===k&&x.target===target&&!x.busy)),j];await save(j);onChange();api.run();
    },
    async run(){
      if(running||stopped)return;running=true;let j=null;
      try{while(jobs.length&&!stopped){
        j=jobs[0];j.busy=true;state='';onChange();
        if(!j.cloudPath){
          const t=await sign({type:j.type,size:j.data.byteLength});if(!t.ok){if([403,422].includes(t.status)){state='rechazada';out(j);await drop(j);onChange();continue}throw new Error('firma')}
          const r=await put(t.url,new Blob([j.data],{type:j.type}),j.type);if(!r.ok)throw new Error('subida');
          const id=url(j);j.cloudPath=t.cloudPath;local.set(j.cloudPath,id);await save(j);
        }
        const why=edit({k:j.k,id:j.target,v:{cloudPath:j.cloudPath}});if(why==='cargando')throw new Error('espera');if(why)state='rechazada';
        out(j);await drop(j);tries=0;onChange();
      }}catch{if(j)j.busy=false;state='esperando';tries++;onChange();if(!stopped)later(()=>api.run(),Math.min(30000,2500*2**(tries-1)))}
      finally{running=false}
    },
    stop(){stopped=true}
  };
  return api;
}
