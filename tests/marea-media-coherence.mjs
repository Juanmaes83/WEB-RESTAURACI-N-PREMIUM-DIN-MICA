/* CORTE N · coherencia de medios y textos de MAREA (sin navegador)
   1. Los presets de MAREA (y OBRADOR-PRUEBA, que hereda sus platos) no enseñan fotos de la carta
      de LÚMINA: los tres platos base tienen foto propia en assets/marea/platos.
   2. Cada imagen local de plato existe, y las de assets/marea/platos están en su PROVENANCE
      (sha256 del WebP).
   3. En los presets de MAREA, una misma imagen enseña siempre el mismo plato (mismo nombre).
   4. MAREA-SYNCED-CATALOG: cada plato tiene sus textos en `i18n.es.dishes` e `i18n.en.dishes`
      bajo SU id (m-01…), con nombre propio en inglés.
   uso: node tests/marea-media-coherence.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const checks=[];
const check=(n,ok,d='')=>{checks.push(!!ok);console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const LUMINA=/hf_20260824_104106_(bdf81ca0-1bf9-428a-86f9-97a68aed9cfb|5aa3ae73-18a3-40e5-a05d-6c99799facb3|1e54d625-3cab-4d8a-be7d-87b1d92c824b)/;
const files=fs.readdirSync(path.join(ROOT,'presets')).filter(f=>/^MAREA-.*\.json$|^OBRADOR-PRUEBA\.json$/.test(f));
const src=img=>typeof img==='string'?img:(img?.src||'');
const presets=Object.fromEntries(files.map(f=>[f,JSON.parse(fs.readFileSync(path.join(ROOT,'presets',f),'utf8'))]));
const dishes=f=>presets[f].config?.dishes||[];

/* 1 */
const lum=files.flatMap(f=>dishes(f).filter(x=>LUMINA.test(src(x.image))).map(x=>`${f}:${x.id}`));
check('MAREA no enseña fotos de la carta de LÚMINA en sus platos',lum.length===0,lum.join(', '));
const base=files.filter(f=>f.startsWith('MAREA-')).flatMap(f=>dishes(f).filter(x=>/^dish-0[123]$/.test(x.id)).map(x=>src(x.image)));
check('los platos base de MAREA (dish-01 a dish-03) tienen foto propia en assets/marea/platos',
  base.length>0&&base.every(u=>u.startsWith('assets/marea/platos/')),`${base.length} usos`);

/* 2 */
const local=[...new Set(files.flatMap(f=>dishes(f).map(x=>src(x.image))).filter(u=>u&&!/^https?:/.test(u)))];
const missing=local.filter(u=>!fs.existsSync(path.join(ROOT,u)));
check('cada imagen local de plato existe',missing.length===0,missing.join(', ')||`${local.length} imágenes`);
const prov=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/marea/platos/PROVENANCE.json'),'utf8'));
const own=local.filter(u=>u.startsWith('assets/marea/platos/'));
const bad=own.filter(u=>{const it=prov.items.find(i=>i.file===u);if(!it)return true;
  return it.sha256Webp!==crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,u))).digest('hex')||!it.demo||!/nano_banana/.test(it.model)});
check('las fotos propias de MAREA están en su PROVENANCE (DEMO, Nano Banana, sha256 del WebP)',own.length===3&&bad.length===0,bad.join(', ')||own.join(', '));

/* 3 */
const byUrl={};
for(const f of files.filter(f=>f.startsWith('MAREA-')))for(const x of dishes(f)){const u=src(x.image);if(u)(byUrl[u]??=new Set()).add(x.name)}
const clash=Object.entries(byUrl).filter(([,n])=>n.size>1).map(([u,n])=>`${path.basename(u)}: ${[...n].join(' / ')}`);
check('en los presets de MAREA una misma imagen enseña siempre el mismo plato',clash.length===0,clash.join(' · '));

/* 4 */
const sc=presets['MAREA-SYNCED-CATALOG.json'].config,ids=sc.dishes.map(x=>x.id);
const miss=['es','en'].flatMap(l=>ids.filter(id=>!sc.i18n?.[l]?.dishes?.[id]?.name).map(id=>`${l}:${id}`));
check('MAREA-SYNCED-CATALOG: cada plato tiene sus textos en español y en inglés bajo su id',miss.length===0,miss.join(', ')||ids.join(', '));
const esn=ids.map(id=>sc.i18n.es.dishes[id]?.name),enn=ids.map(id=>sc.i18n.en.dishes[id]?.name);
check('MAREA-SYNCED-CATALOG: el texto en español es el del propio plato y el inglés está traducido',
  ids.every((id,i)=>esn[i]===sc.dishes[i].name&&enn[i]&&enn[i]!==esn[i]),enn.join(' · '));

const ok=checks.every(Boolean);
console.log(`${checks.filter(Boolean).length}/${checks.length} ${ok?'MAREA_MEDIA_COHERENCE_PASS':'MAREA_MEDIA_COHERENCE_FAIL'}`);
process.exit(ok?0:1);
