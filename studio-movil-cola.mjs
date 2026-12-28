/* Studio móvil · la cola de guardado (27/12/2026). Sin página: se prueba sola.
   Cada cambio se guarda primero en el móvil y después se envía. Si no hay conexión, se queda y se reintenta; si se
   repite el envío, lleva el mismo identificador y el servidor no lo aplica dos veces. Nada se descarta sin decirlo:
   un cambio acaba guardado, esperando, en conflicto (tú eliges) o rechazado con su motivo. */
const WHOLE=c=>c.k==='plato'||c.k==='vino',ID=c=>[c.k,c.id??'',c.f??''].join('|'),MAX=60,BYTES=18000;   /* el servidor no acepta envíos de más de 32 KB */
export function createQueue({D,key,send,project='',role='',store=globalThis.localStorage,onChange=()=>{},uuid=()=>crypto.randomUUID(),delay=700,later=(f,ms)=>setTimeout(f,ms),clear=t=>clearTimeout(t)}){
  let base=null,version=0,sending=null,pending=[],clash=[],rejected=[],status='guardado',busy=false,tries=0,timer=null,kept=true,view=null,stopped=false;
  try{const s=JSON.parse(store.getItem(key)||'null');if(s){sending=s.sending||null;pending=s.pending||[];clash=s.clash||[];rejected=s.rejected||[]}}catch{}
  const dirty=()=>!!(sending||pending.length||clash.length||rejected.length);
  function persist(){view=null;try{dirty()?store.setItem(key,JSON.stringify({sending,pending,clash,rejected})):store.removeItem(key);kept=true}catch{kept=false}}
  const tell=s=>{if(s)status=s;onChange(state())};
  const waiting=()=>(sending?sending.changes.length:0)+pending.length;
  const rest=()=>clash.length?'conflicto':rejected.length?'rechazado':'guardado';
  const state=()=>({status,waiting:waiting(),clash:[...clash],rejected:[...rejected],kept,version,tries});
  /* lo que ve la persona: lo guardado más lo que aún no ha salido */
  function current(){
    if(!base)return null;if(view)return view;const v=JSON.parse(JSON.stringify(base));
    for(const c of [...(sending?.changes||[]),...pending]){if(/^(plato|vino)/.test(c.k)&&!(WHOLE(c)&&c.v)&&D.read(v,c)===null)continue;D.apply(v,c)}
    return view=v;
  }
  /* un mismo dato tocado dos veces es un solo cambio: el primer «antes» y el último «después» */
  function merge(list,c){
    if(WHOLE(c)&&c.v===null){const added=list.some(x=>x.k===c.k&&x.id===c.id&&x.v);list=list.filter(x=>!(x.id===c.id&&x.k.startsWith(c.k)));return added?list:[...list,c]}
    const i=list.findIndex(x=>ID(x)===ID(c));if(i<0)return [...list,c];
    const next={...c,was:list[i].was},out=[...list];if(D.same(next.v,next.was))out.splice(i,1);else out[i]=next;return out;
  }
  const schedule=ms=>{if(stopped)return;clear(timer);timer=later(()=>{timer=null;flush()},ms)};
  /* devuelve '' si entra, o el motivo por el que no. `was` es lo que la persona tenía delante: si ya no es eso, elige ella */
  function edit(change){
    let now=current();if(!now)return 'cargando';
    let c={...change,was:'was' in change?change.was:D.read(now,change)};
    if(WHOLE(c)&&c.v===null){pending=pending.filter(x=>!(x.id===c.id&&x.k.startsWith(c.k+'.')));view=null;now=current();c.was=D.read(now,c)}   /* se compara con lo mismo que se acaba de limpiar: si no, choca consigo mismo (28/12) */
    const r=D.plan(now,[c],{role,recent:true,project});
    if(r.status===409){const x=r.conflicts[0];clash=[...clash.filter(y=>ID(y)!==ID(c)),{...c,theirs:x.theirs,gone:!!x.gone}];persist();tell(waiting()?status:'conflicto');return ''}
    if(!r.ok)return r.reason;
    if(!r.changes.length)return '';
    const clean=r.changes[0];delete clean.name;pending=merge(pending,clean);persist();tell(navigatorOff()?'sin-conexion':'guardando');schedule(delay);return '';
  }
  const navigatorOff=()=>globalThis.navigator?.onLine===false;
  async function flush(){
    if(busy||stopped||!base)return;
    if(!sending){if(!pending.length)return tell(rest());let n=0,b=0;while(n<pending.length&&n<MAX){b+=JSON.stringify(pending[n]).length;if(n&&b>BYTES)break;n++}sending={op:uuid(),changes:pending.slice(0,n)};pending=pending.slice(n);persist()}
    busy=true;tell('guardando');let r;
    try{r=await send(sending)}catch(e){r={status:e?.session?401:0}}
    busy=false;if(stopped)return;
    if(r.ok&&r.project){base=r.project;version=r.version;sending=null;tries=0;persist();return pending.length?flush():tell(rest())}
    if(r.status===401)return tell('sesion');
    if(r.reason==='verificar')return tell('verificar');
    if(r.status===409&&r.conflicts){
      base=r.project;version=r.version;const all=pending.reduce(merge,sending.changes),hit=new Map(r.conflicts.map(c=>[ID(c),c]));
      clash=[...clash.filter(c=>!hit.has(ID(c))),...all.filter(c=>hit.has(ID(c))).map(c=>({...c,theirs:hit.get(ID(c)).theirs,gone:!!hit.get(ID(c)).gone}))];
      pending=all.filter(c=>!hit.has(ID(c)));sending=null;tries=0;persist();return pending.length?flush():tell('conflicto');
    }
    if([400,403,404,413,422].includes(r.status)){
      const bad=r.change&&sending.changes.some(c=>ID(c)===ID(r.change))?ID(r.change):null;
      rejected=[...rejected,...sending.changes.filter(c=>!bad||ID(c)===bad).map(c=>({...c,reason:r.reason||'desconocido'}))].slice(-30);
      pending=pending.reduce(merge,bad?sending.changes.filter(c=>ID(c)!==bad):[]);sending=null;tries=0;persist();return pending.length?flush():tell('rechazado');
    }
    /* sin respuesta o fallo del servidor: puede que sí entrara. Mismo identificador y otra vez */
    tries++;tell(r.status?'reintentando':'sin-conexion');schedule(Math.min(30000,2000*2**(tries-1)));
  }
  return {
    edit,flush,state,current,
    setBase(p,v){base=p;version=v;view=null;tell(waiting()?'guardando':rest());if(waiting())flush()},
    setRole(r){role=r},
    retry(){tries=0;clear(timer);return flush()},
    resolve(c,mine){clash=clash.filter(x=>ID(x)!==ID(c));if(mine&&!c.gone)pending=merge(pending,{k:c.k,...(c.id!=null?{id:c.id}:{}),...(c.f?{f:c.f}:{}),v:c.v,was:c.theirs,...(c.reviewed?{reviewed:true}:{})});persist();return pending.length?flush():tell(rest())},
    dismiss(){rejected=[];persist();tell(waiting()?status:rest())},
    dirty,busy:()=>busy,stop(){stopped=true;clear(timer)}
  };
}
