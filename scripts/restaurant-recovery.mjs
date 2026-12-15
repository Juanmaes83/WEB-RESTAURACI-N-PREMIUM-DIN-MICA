// Offline recovery drill for a trusted export of one restaurant_projects row
// plus a local copy of its restaurant-drafts/<project id> directory.
import {readFile,writeFile,mkdir,lstat,realpath} from 'node:fs/promises';
import {resolve,join,basename,dirname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const digest=data=>createHash('sha256').update(data).digest('hex');
export async function recover(rowFile,mediaDir,destination){
  const start=performance.now();
  const {id,version,snapshot,name}=JSON.parse(await readFile(rowFile,'utf8'));
  assert.ok(uuid.test(id)&&Number.isSafeInteger(version)&&version>0,'Revisión inválida');
  assert.ok(snapshot?.schemaVersion===5 && Array.isArray(snapshot.menu?.dishes)
    && snapshot.media && typeof snapshot.media==='object' && !Array.isArray(snapshot.media),'Se requiere un proyecto v5');
  // Older exports may omit these mirrors. When present they must agree with the row.
  if(Object.hasOwn(snapshot,'projectId')) assert.equal(snapshot.projectId,id,'Proyecto incoherente');
  if(Object.hasOwn(snapshot,'version')) assert.equal(snapshot.version,version,'Revisión incoherente');
  const refs=new Set();
  for(const item of [...Object.values(snapshot.media),...snapshot.menu.dishes]){
    if(item?.cloudPath==null) continue;
    const [scope,file,...extra]=String(item.cloudPath).split('/');
    assert.ok(scope===id && uuid.test(file) && !extra.length,'Referencia fuera del proyecto');
    refs.add(file);
  }
  const source=await realpath(mediaDir);
  const target=join(await realpath(dirname(resolve(destination))),basename(resolve(destination)));
  assert.ok(basename(source)===id,'Directorio de otro restaurante');
  assert.ok(!target.startsWith(source+sep),'El destino debe quedar fuera del origen');
  for(const file of refs) assert.ok((await lstat(join(source,file))).isFile(),'Medio inválido');
  await mkdir(target,{mode:0o700});
  const checksums={};
  async function copy(relative,data){
    const path=join(target,relative);
    await writeFile(path,data,{flag:'wx',mode:0o600});
    const hash=digest(data);
    assert.equal(digest(await readFile(path)),hash);
    checksums[relative]=hash;
  }
  await mkdir(join(target,id),{mode:0o700});
  for(const file of refs) await copy(id+'/'+file,await readFile(join(source,file)));
  await copy('project.json',JSON.stringify({id,version,name,snapshot}));
  const result={id,version,media:refs.size,elapsedMs:Math.round(performance.now()-start),checksums};
  await writeFile(join(target,'verified.json'),JSON.stringify(result,null,2),{flag:'wx',mode:0o600});
  return result;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv.length,5,'node scripts/restaurant-recovery.mjs fila.json directorio-del-proyecto destino-nuevo');
  const result=await recover(...process.argv.slice(2));
  console.log('Revisión',result.version,'archivos',result.media,'tiempo (ms)',result.elapsedMs);
}
