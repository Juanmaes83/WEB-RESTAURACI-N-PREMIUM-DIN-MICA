import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, rm, symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {recover} from '../scripts/restaurant-recovery.mjs';

const root=await mkdtemp(join(tmpdir(),'restaurant-recovery-'));
try{
  const id=randomUUID(), file=randomUUID(), other=randomUUID();
  const media=join(root,id), row=join(root,'row.json'), target=join(root,'isolated');
  const photo=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
  const dish={name:'Arroz',price:'€19',cloudPath:id+'/'+file};
  const snapshot={projectId:id,version:2,schemaVersion:5,media:{hero:{cloudPath:dish.cloudPath}},menu:{dishes:[dish]}};
  const save=()=>writeFile(row,JSON.stringify({id,version:2,snapshot}));
  await mkdir(media);
  await save();
  await assert.rejects(recover(row,media,target),{code:'ENOENT'});
  await writeFile(join(media,file),photo);
  const otherMedia=join(root,other), otherRow=join(root,'other.json');
  await mkdir(otherMedia);
  const otherData=JSON.stringify({id:other,version:1,snapshot:{
    schemaVersion:5,media:{},menu:{dishes:[{name:'Sopa',price:'€8',cloudPath:other+'/'+file}]}
  }});
  await writeFile(otherRow,otherData);
  await writeFile(join(otherMedia,file),'other image');
  snapshot.projectId=other;
  await save();
  await assert.rejects(recover(row,media,target),/Proyecto incoherente/);
  snapshot.projectId=id;
  snapshot.version=1;
  await save();
  await assert.rejects(recover(row,media,target),/Revisión incoherente/);
  snapshot.version=2;
  await save();
  const original=JSON.parse(await readFile(row));
  const result=await recover(row,media,target);
  assert.deepEqual(JSON.parse(await readFile(join(target,'project.json'))),original);
  assert.ok(Number.isInteger(result.elapsedMs) && result.elapsedMs>=0);
  console.log('Restauración aislada (ms)',result.elapsedMs);
  assert.equal(result.media,1);
  assert.deepEqual(await readFile(join(target,id,file)),photo);
  assert.deepEqual(JSON.parse(await readFile(join(target,'verified.json'))),result);
  dish.price='€17';
  await save();
  await assert.rejects(recover(row,media,target),{code:'EEXIST'});
  assert.equal(JSON.parse(await readFile(join(target,'project.json'))).snapshot.menu.dishes[0].price,'€19');
  dish.cloudPath=other+'/'+file;
  await save();
  await assert.rejects(recover(row,media,target),/fuera del proyecto/);
  const alias=randomUUID();
  await symlink(join(media,file),join(media,alias));
  dish.cloudPath=id+'/'+alias;
  await save();
  await assert.rejects(recover(row,media,target),/Medio inválido/);
  assert.equal(await readFile(otherRow,'utf8'),otherData);
  assert.equal(await readFile(join(otherMedia,file),'utf8'),'other image');
  // Simulate a legacy export without mirrored identity fields.
  delete snapshot.projectId;
  delete snapshot.version;
  dish.cloudPath=id+'/'+file;
  await save();
  await recover(row,media,join(root,'legacy'));
  console.log('PASS isolated recovery, image, price, no overwrite, missing, cross-project and symlink');
}finally{
  await rm(root,{recursive:true,force:true});
}
