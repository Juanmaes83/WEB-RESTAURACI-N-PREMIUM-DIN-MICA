/* Sólo para este entorno sin red: sirve GSAP 3.13.0 (descargado de npm) en lugar de cdn.jsdelivr.net
   y una foto del repo en lugar de las de cloudfront. No forma parte del repositorio. */
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire('/home/user/node_modules/_.js');
const pw=require('playwright');
const G='/tmp/claude-0/s/483935404854/scratchpad/gsap-dl/package/dist/';
const IMGS=[1,2,3,4,5,6].map(n=>fs.readFileSync(`/home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/assets/depth-carousel/dish-0${n}-food.webp`));
const pick=u=>{let h=0;for(const ch of u)h=(h*31+ch.charCodeAt(0))>>>0;return IMGS[h%IMGS.length]};
async function wire(ctx){
  if(ctx.__wired)return;ctx.__wired=true;
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/gsap@3\.13\.0\/dist\/\w+\.min\.js/,r=>{const f=r.request().url().match(/dist\/(\w+\.min\.js)/)[1];r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(G+f)})});
  await ctx.route(/d8j0ntlcm91z4\.cloudfront\.net/,r=>r.fulfill({status:200,contentType:'image/webp',body:pick(r.request().url())}));
}
const bt=pw.chromium,L=bt.launch.bind(bt);
bt.launch=async(...a)=>{const b=await L(...a);
  const NC=b.newContext.bind(b);b.newContext=async(...x)=>{const c=await NC(...x);await wire(c);return c};
  const NP=b.newPage.bind(b);b.newPage=async(...x)=>{const p=await NP(...x);await wire(p.context());return p};
  return b};
