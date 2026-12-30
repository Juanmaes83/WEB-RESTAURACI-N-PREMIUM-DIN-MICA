import {dishes} from '../../chef-mentalista/menu.mjs';
// Laboratorio solo en loopback. Sin ruta desplegable ni acceso al resto del repositorio.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const base=new URL('../',import.meta.url);
const files=new Map(['../comun/conexion.mjs','../chef-mentalista/menu.mjs',...dishes.map(d=>d.image),'portal.mjs','portal.css','../chef-mentalista/chef.css','engine.mjs','../../assets/fuentes/dm-serif-display-400.woff2',
  ].map(path=>{
    const url=new URL(path,base);
    return ['/'+url.href.slice(new URL('../../',base).href.length),url];
  }));
const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EX03 · Food Studio</title><body style="margin:0;background:#180f1d"><div id="lab"></div><script type="module">import {dishes} from "/labs/chef-mentalista/menu.mjs";import {mountPortal} from "/labs/numero-imposible/portal.mjs";mountPortal(document.querySelector("#lab"),{menu:dishes,prediccion:dishes[0].id})</script></body></html>';
export async function server(port=0){
  const s=createServer(async(req,res)=>{
    const path=req.url;
    res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
    if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}
    try{
      const data=await readFile(files.get(path));
      res.setHeader('Content-Type',({mjs:'text/javascript',css:'text/css',woff2:'font/woff2',webp:'image/webp'})[path.split('.').pop()]);
      res.end(data);
    }catch{res.writeHead(404);res.end()}
  });
  await new Promise(resolve=>s.listen(port,'127.0.0.1',resolve));
  return {url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log((await server(4175)).url);
