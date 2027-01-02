import {nodeFileTrace} from '@vercel/nft';import {readFileSync,readdirSync} from 'node:fs';import {posix as P} from 'node:path';
const base=process.argv[2],api=readdirSync(base+'/api',{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>'api/'+f);let mal=0,t=0;
for(const a of api){const {fileList}=await nodeFileTrace([base+'/'+a],{base});for(const f of fileList)if(/^(server|commerce|api)\//.test(f)&&/js$/.test(f))for(const m of readFileSync(base+'/'+f,'utf8').matchAll(/(?:require|createRequire\(import\.meta\.url\)|import|from)\s*\(?\s*['"](\.[^'"]+)['"]/g)){t++;const x=P.join(P.dirname(f),m[1]);if(!fileList.has(x)){mal++;console.log('FALTA',a,f,x)}}}
console.log(api.length,'funciones',t,'peticiones',mal,'faltan');
