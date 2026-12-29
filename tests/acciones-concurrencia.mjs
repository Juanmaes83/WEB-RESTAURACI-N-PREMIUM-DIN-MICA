// Opcional · necesita pg, initdb y pg_ctl. Crea su propia base en un socket privado, sin TCP.
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import pg from 'pg';
const host=await mkdtemp(join(tmpdir(),'ar02-'));
const dir=join(host,'data');
const clients=[];
let up=false;
try{
  execFileSync('initdb',['-D',dir,'--no-locale','-E','UTF8','-U','ensayo','--auth-local=trust','--auth-host=reject']);
  execFileSync('pg_ctl',['-D',dir,'-l',join(host,'prueba.log'),'-o',"-h '' -k "+host,'-w','start']);
  up=true;
  for(let i=0;i<2;i++){
    const c=new pg.Client({host,user:'ensayo',database:'postgres',port:5432,ssl:false});
    await c.connect();
    clients.push(c);
  }
  const [a,b]=clients;
  // Solo las dependencias de la candidata. El resto de migraciones y roles se prueba en acciones-pg.
  await a.query(`
    create role anon; create role authenticated; create role service_role;
    create table public.restaurant_projects(id uuid primary key);
    create table public.restaurant_preview_publications(project_id uuid,draft_version integer);
    create function public.staff_actor(uuid,uuid) returns jsonb language sql as $$select '{"*":"owner"}'::jsonb$$;
  `);
  await a.query(await readFile(new URL('../supabase/candidates/acciones.sql',import.meta.url),'utf8'));
  const r=randomUUID(),u=randomUUID();
  await a.query('insert into public.restaurant_projects values ($1)',[r]);
  await a.query('insert into public.restaurant_preview_publications values ($1,1)',[r]);
  const call=async(c,input)=>(await c.query(`select public.acciones_studio($1,$2,'["local-a"]',$3) as result`,[r,u,input])).rows[0].result;
  const crear={op:'crear',clave:randomUUID(),huella:'uno',carta:1,datos:{tipo:'sorteo',titulo:'Cena',locationId:'local-a',zona:'Europe/Madrid'}};
  const race=async(left,right,submit=call)=>{
    await a.query('begin');
    const first=await submit(a,left);
    const second=submit(b,right);
    try{
      // Comprobar el bloqueo efectivo antes de confirmar la primera escritura.
      for(let i=0;i<100;i++){
        const {rows}=await a.query('select pg_backend_pid()=any(pg_blocking_pids($1)) as espera',[b.processID]);
        if(rows[0].espera)break;
        if(i===99)assert.fail('La segunda conexión no esperó el bloqueo');
        await new Promise(resolve=>setTimeout(resolve,10));
      }
    }finally{await a.query('commit')}
    return [first,await second];
  };
  const [one,two]=await race(crear,crear);
  assert.deepEqual([one.status,two.status],[201,200]);
  assert.equal(one.accionId,two.accionId);
  const edit={...crear,op:'guardar',accionId:one.accionId,revision:1,clave:randomUUID()};
  const [win,lose]=await race(edit,{...edit,clave:randomUUID(),huella:'dos',datos:{...edit.datos,titulo:'Otra'}});
  assert.deepEqual([win.revision,lose.status],[2,409]);
  assert.equal((await a.query('select * from public.accion_eventos')).rowCount,2);
  const id=one.accionId;
  await a.query(`update public.acciones set estado='activa',datos=datos||'{"ficha":{}}',
    inicio=now()-interval '1 hour',fin=now()+interval '1 hour' where id=$1`,[id]);
  const {slug,revision}= (await a.query(`insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
    select restaurant_id,id,revision,datos,1 from public.acciones where id=$1 returning revision,
    (select slug from public.acciones where id=$1) as slug`,[id])).rows[0];
  const entry={version:revision,sede:'local-a',zona:'Europe/Madrid',carta:1,aceptaBases:true,
    clave:randomUUID(),respuesta:'CENA',source:'web',content:'qr'};
  for(const repeat of [true,false]){
    const identity=randomUUID();
    const submit=async(c,body)=>(await c.query('select public.acciones_participar($1,$2,$3,$4) as result',[r,slug,identity,body])).rows[0].result;
    const [x,y]=await race(entry,repeat?entry:{...entry,clave:randomUUID()},submit);
    assert.deepEqual([x.status,y.status],[201,repeat?200:409]);
    if(repeat)assert.equal(x.entradaId,y.entradaId);
  }
  assert.equal((await a.query('select id from public.accion_entradas')).rowCount,2);
  const original={source:'instagram',postId:'p',commentId:'c',authorId:'a',text:'Cena',occurredAt:new Date().toISOString()};
  const page={op:'importar',accionId:id,carta:1,revision,huella:'pagina',clave:randomUUID(),
    datos:{fuente:'instagram',reglas:{},total:1,offset:0,lote:randomUUID(),filas:[{estado:'valida',original}]}};
  const both=await race(page,{...page,clave:randomUUID()});
  assert.deepEqual(both.map(x=>x.status),[200,200]);
  const rows=await a.query('select id from public.accion_observaciones');
  assert.equal(rows.rowCount,1);
  const review={...page,op:'moderar',clave:randomUUID(),huella:'moderar',
    datos:{id:rows.rows[0].id,version:1,estado:'revision',motivo:'Revisar autor'}};
  const decisions=await race(review,{...review,clave:randomUUID()});
  assert.deepEqual(decisions.map(x=>x.status),[200,409]);
  console.log('PASS AR08 · lote concurrente único y decisión obsoleta bloqueada');
  console.log('PASS AR07 · dos conexiones, mismo recibo y conflicto de otra clave');
  console.log('PASS Dos conexiones · espera real, una creación, una edición y un conflicto');
}finally{
  await Promise.all(clients.map(c=>c.end()));
  if(up)execFileSync('pg_ctl',['-D',dir,'-m','fast','-w','stop']);
  await rm(host,{recursive:true,force:true});
}
