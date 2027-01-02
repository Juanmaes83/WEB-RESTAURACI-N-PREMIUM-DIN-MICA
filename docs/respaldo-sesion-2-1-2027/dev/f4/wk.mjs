/* motor WebKit de verdad (WebKitGTK) por WebDriver, para medir el Studio como en Safari */
import {spawn} from 'node:child_process';
export async function abreWK(port,ancho=1440,alto=900){
  const disp=':'+(90+port%9);const x=spawn('Xvfb',[disp,'-screen','0','1700x1100x24'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
  const d=spawn('WebKitWebDriver',['--port='+port],{stdio:'ignore',env:{...process.env,DISPLAY:disp,WEBKIT_DISABLE_COMPOSITING_MODE:'1',LIBGL_ALWAYS_SOFTWARE:'1',http_proxy:'',https_proxy:'',HTTP_PROXY:'',HTTPS_PROXY:'',no_proxy:'*'}});await new Promise(r=>setTimeout(r,700));
  const B=`http://127.0.0.1:${port}`,j=async(m,u,b)=>{const r=await fetch(B+u,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined});const v=(await r.json()).value;if(v?.error)throw new Error(v.error+': '+v.message);return v};
  const s=(await j('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:process.env.MINI||'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation']}}}})).sessionId,S='/session/'+s;
  await j('POST',S+'/timeouts',{script:60000,pageLoad:60000});
  try{await j('POST',S+'/window/rect',{width:ancho,height:alto})}catch(e){console.log('rect',e.message)}
  return {ir:u=>j('POST',S+'/url',{url:u}),js:(f,...a)=>j('POST',S+'/execute/async',{script:`const cb=arguments[arguments.length-1];Promise.resolve((${f})(...[].slice.call(arguments,0,-1))).then(v=>cb(v??null),e=>cb({fallo:String(e&&e.stack||e)}))`,args:a}),foto:()=>j('GET',S+'/screenshot'),fin:async()=>{try{await j('DELETE',S)}catch{}d.kill();x.kill()}};
}
