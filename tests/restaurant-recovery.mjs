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
  const dish={price:'€19',cloudPath:id+'/'+file};
  const snapshot={schemaVersion:5,media:{hero:{cloudPath:dish.cloudPath}},menu:{dishes:[dish]}};
  const save=()=>writeFile(row,JSON.stringify({id,version:2,snapshot}));
  await mkdir(media);
  await save();
  await assert.rejects(recover(row,media,target),{code:'ENOENT'});
  await writeFile(join(media,file),photo);
  const result=await recover(row,media,target);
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
  console.log('PASS isolated recovery, image, price, no overwrite, missing, cross-project and symlink');
}finally{
  await rm(root,{recursive:true,force:true});
}
