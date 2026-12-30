import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {dishes} from '../../chef-mentalista/menu.mjs';
import {fileURLToPath} from 'node:url';
const root=new URL('../../../',import.meta.url);
export function laboratorio(script,port,extras=[]){
  const dir=new URL('../',script).href.slice(root.href.length);
  const paths=['index.mjs','engine.mjs','style.css','tests/demo.mjs'].map(f=>dir+f);
  const allowed=new Set([...paths,...extras,'assets/fuentes/dm-serif-display-400.woff2','labs/comun/escena.css','labs/comun/escena.mjs','labs/comun/conexion.mjs',
    'labs/chef-mentalista/chef.css','labs/chef-mentalista/menu.mjs','labs/oraculo/oracle.css',
    ...dishes.map(d=>d.image.slice(root.href.length))]);
  async function server(){
    const s=createServer(async(req,res)=>{
      const path=req.url.slice(1);
      const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Food Studio</title><link rel="icon" href="data:,"><body style="margin:0;background:#081e21"><div id="lab"></div><script type="module" src="/'+dir+'tests/demo.mjs"></script>';
      if(!path){res.setHeader('content-type','text/html');return res.end(html)}
      if(!allowed.has(path)){res.writeHead(404);return res.end()}
      try{
        const data=await readFile(new URL(path,root));
        res.setHeader('content-type',({mjs:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'})[path.split('.').pop()]);
        res.end(data);
      }catch{res.writeHead(404);res.end()}
    });
    await new Promise(resolve=>s.listen(process.argv[1]===fileURLToPath(script)?port:0,'127.0.0.1',resolve));
    return {url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()};
  }
  if(process.argv[1]===fileURLToPath(script))server().then(s=>console.log(s.url));
  return server;
}
