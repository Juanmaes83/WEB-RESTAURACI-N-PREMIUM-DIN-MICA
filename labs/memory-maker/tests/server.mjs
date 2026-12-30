/* Servidor de ensayo. Solo en este ordenador y solo con los archivos de la lista.
     node labs/memory-maker/tests/server.mjs   → http://127.0.0.1:4185 */
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {fileURLToPath} from 'node:url';
const raiz=new URL('../../../',import.meta.url),TIPO={mjs:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'};
const VALE=/^(marca-datos\.mjs|commerce\/theme\.mjs|labs\/(memory-maker|portada-noche)\/[\w./-]+\.(mjs|css|svg)|assets\/fuentes\/[\w-]+\.woff2|assets\/(immersive-visit\/marea-barra|momentos\/noche-alta-3)\.webp)$/;
const PAGINA='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>La portada de tu noche · ensayo</title><link rel="icon" href="data:,"><body style="margin:0"><div id="lab"></div><script type="module" src="/labs/portada-noche/tests/demo.mjs"></script>';
export async function server(puerto=0){
  const s=createServer(async(q,r)=>{const ruta=decodeURIComponent(q.url.split('?')[0]).slice(1);if(!ruta){r.setHeader('content-type','text/html; charset=utf-8');return r.end(PAGINA)}
    if(!VALE.test(ruta)||ruta.includes('..')){r.writeHead(404);return r.end()}
    try{const d=await readFile(new URL(ruta,raiz));r.setHeader('content-type',TIPO[ruta.split('.').pop()]);r.end(d)}catch{r.writeHead(404);r.end()}});
  await new Promise(ok=>s.listen(puerto,'127.0.0.1',ok));return {url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log((await server(4185)).url);
