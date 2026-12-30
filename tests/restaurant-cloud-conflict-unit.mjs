import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import model from '../project-model.js';

const source=await readFile(new URL('../restaurant-cloud-preview.js',import.meta.url),'utf8');
const defaults={};
vm.runInNewContext(await readFile(new URL('../class4-config.js',import.meta.url),'utf8'),{window:defaults});
const id='11111111-2222-4333-8444-555555555555';
for (const mode of ['empty','40001','offline']) {
  let row={id,version:1,snapshot:model.normalize({config:defaults.RestaurantDefaults})};
  function editor(){
    const nodes=new Map();
    const querySelector=key=>{
      if(!nodes.has(key)) nodes.set(key,{
        querySelector,addEventListener(){},showModal(){this.open=true},close(){this.open=false},
        replaceChildren(...children){this.children=children}
      });
      return nodes.get(key);
    };
    const window={RestaurantProjectModel:model};
    const fetch=async (url,options={})=>{
      if(url.startsWith('/api/')) return Response.json({url:'https://example.test',key:'test'});
      if(url.includes('restaurant_preview_publications')) return Response.json([]);
      if(options.method==='PATCH'){
        if(!url.endsWith('version=eq.'+row.version)){
          if(mode==='empty') return Response.json([]);
          return Response.json({code:mode},{status:mode==='40001'?409:503});
        }
        row={...row,...JSON.parse(options.body)};
      }
      return Response.json([row]);
    };
    vm.runInNewContext(source,{window,URL,URLSearchParams,structuredClone,fetch,
      location:{search:'?cloud=1&restaurant='+id},document:{documentElement:{dataset:{}},querySelector,addEventListener(){},createElement:()=>({})},
      sessionStorage:{getItem:()=>JSON.stringify({access_token:'test',expires_at:Date.now()/1000+120})}});
    return {cloud:window.RestaurantCloudPreview,dialog:querySelector('#restaurant-cloud-dialog'),
      controls:querySelector('#restaurant-cloud-projects')};
  }
  const a=editor(), b=editor();
  const first=(await a.cloud.boot()).config, second=(await b.cloud.boot()).config;
  first.dishes[0].price='€19';
  await a.cloud.save(first,1);
  second.dishes[0].price='€17';
  await assert.rejects(b.cloud.save(second,1),mode==='offline'?/503/:/Conflicto/);
  assert.equal(row.version,2);
  assert.equal(model.toRuntime(row.snapshot).config.dishes[0].price,'€19');
  assert.equal(second.dishes[0].price,'€17');
  assert.equal(b.dialog.open,mode!=='offline');
  if(b.dialog.open){
    assert.equal(b.controls.children.length,3);
    await b.controls.children[1].onclick();
    assert.equal(b.dialog.open,false);
    assert.equal(model.importJSON(model.exportJSON({config:second})).config.dishes[0].price,'€17');
  }
  console.log('PASS',mode);
}
