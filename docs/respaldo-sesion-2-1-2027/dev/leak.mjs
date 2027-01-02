import {createRequire} from 'node:module';const r=createRequire(process.cwd()+'/x.js');const M=r('./scripts/seo-geo-materialize-public.cjs'),P=r('./project-model.js');
const S=await import(process.cwd()+'/server/site-page.mjs');const b=M.materializePremiumHome(await S.template(),M.normalizeState(M.loadDefaultProjectState()),'preview').html;
const h=S.localPage({html:b,snapshot:P.normalize({config:{brand:{name:'M'}}})});for(const m of h.matchAll(/LÚMINA/gi))console.log(m.index,JSON.stringify(h.slice(m.index-120,m.index+80)));
