#!/usr/bin/env node
/* M01 · local de prueba con datos FICTICIOS para la base de PRODUCCIÓN (docs/M01-GUION-ENCENDIDO.md, paso C).
   Genera un SQL para el editor de Supabase que, en una transacción:
   · busca al dueño de prueba por su correo (debe existir ya en Authentication → Users);
   · crea el proyecto «Casa Prueba M01» con una carta inventada (3 platos, 1 local de recogida abierto todo el día,
     pedido online) y lo PUBLICA con la misma función que usa Studio (restaurant_publish_preview), como ese dueño;
   · se niega si ese dueño ya tiene el local de prueba (no duplica).
   Uso:  node scripts/m01-local-prueba.mjs --dueno=correo-de-prueba@tu-dominio --salida=../m01-local-prueba.sql
   El correo solo va al archivo generado, que NO se sube al repo. */
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');

export const LOCAL_NAME='Casa Prueba M01';
export const LOCATION_ID='prueba-centro';
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const NOTE='Plato ficticio para la prueba de humo de M01. No es un plato real ni se sirve.';

/* Carta inventada. Sin alérgenos: la revisión humana de alérgenos es M02 (#258); aquí no se inventa ninguno. */
export const TEST_CONFIG={
  brand:{name:LOCAL_NAME},
  dishes:[
    {id:'arroz-prueba',name:'Arroz de prueba',price:'12,00 €',short:NOTE},
    {id:'ensalada-prueba',name:'Ensalada de prueba',price:'8,50 €',short:NOTE},
    {id:'tarta-prueba',name:'Tarta de prueba',price:'4,00 €',short:NOTE}
  ],
  modules:{
    order:{enabled:true,output:{mode:'online'}},
    storefront:{
      locations:[{id:LOCATION_ID,name:'Casa Prueba · Centro',timezone:'Europe/Madrid',currency:'EUR',
        prepMinutes:15,slotMinutes:15,capacityPerSlot:20,hours:WEEK([['00:00','23:59']]),
        postcodes:['28001'],delivery:{enabled:false}}],
      checkout:{taxPercent:10}
    }
  }
};

export function testSnapshot(){return projectModel.normalize({config:TEST_CONFIG})}

export function buildLocalSql(email){
  const e=String(email||'').trim();
  if(!/^[^\s@'"\\]+@[^\s@'"\\]+\.[^\s@'"\\]+$/.test(e))throw new Error('Falta --dueno=correo (el del usuario de prueba creado en Supabase).');
  const json=JSON.stringify(testSnapshot());
  if(json.includes('$snap$'))throw new Error('snapshot inesperado');
  return [
`-- Food Studio · M01 · local de prueba con datos FICTICIOS · generado por scripts/m01-local-prueba.mjs`,
`-- Pegar entero en Supabase → SQL Editor → Run. Una sola transacción.`,
`begin;`,
`do $local$`,
`declare dueno uuid; local_id uuid; publicacion uuid;`,
`begin`,
`  select id into dueno from auth.users where lower(email) = lower('${e}');`,
`  if dueno is null then`,
`    raise exception 'No existe ese usuario en Authentication → Users. Créalo primero (paso C1). No se ha cambiado nada.';`,
`  end if;`,
`  if exists (select 1 from public.restaurant_projects where owner_id = dueno and name = '${LOCAL_NAME}') then`,
`    raise exception 'Ese dueño ya tiene el local de prueba. No se ha cambiado nada.';`,
`  end if;`,
`  insert into public.restaurant_projects(owner_id, name, snapshot)`,
`    values (dueno, '${LOCAL_NAME}', $snap$${json}$snap$::jsonb)`,
`    returning id into local_id;`,
`  -- publicar como el dueño, con la misma función que usa Studio`,
`  perform set_config('request.jwt.claim.sub', dueno::text, true);`,
`  perform set_config('request.jwt.claims', json_build_object('sub', dueno, 'role', 'authenticated', 'is_anonymous', false)::text, true);`,
`  publicacion := public.restaurant_publish_preview(local_id, 1);`,
`  perform set_config('request.jwt.claim.sub', '', true);`,
`  perform set_config('request.jwt.claims', '', true);`,
`end $local$;`,
`commit;`,
``,
`-- Apunta este identificador: es el del local de prueba (variables de Vercel y prueba de humo).`,
`select p.id as local_de_prueba, p.name, p.version, max(x.draft_version) as version_publicada`,
`  from public.restaurant_projects p join public.restaurant_preview_publications x on x.project_id = p.id`,
`  where p.name = '${LOCAL_NAME}' group by p.id, p.name, p.version;`,
``].join('\n');
}

if(process.argv[1]?.endsWith('m01-local-prueba.mjs')){
  const arg=k=>process.argv.find(a=>a.startsWith(`--${k}=`))?.slice(k.length+3);
  let sql;try{sql=buildLocalSql(arg('dueno'))}catch(e){console.error(e.message);process.exit(1)}
  const out=arg('salida');
  if(out){await writeFile(out,sql);console.error(`Escrito ${out}.`)}else process.stdout.write(sql);
}
