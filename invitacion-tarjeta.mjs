/* La tarjeta con QR de una invitación (E1, 30/12/2026): un PNG para imprimir o mandar. Se dibuja aquí mismo, nada sale del navegador. Ver docs/INVITACIONES.md */
const W=1080,H=1350;
const letra=async()=>{try{const f=new FontFace('Invitacion','url(./assets/fuentes/playfair-display-600.woff2)',{weight:'600'});document.fonts.add(await f.load());return 'Invitacion,Georgia,serif'}catch{return 'Georgia,serif'}};
/* parte un texto en renglones que caben; una palabra más ancha que el papel se corta */
export function lines(measure,text,max){const out=[];let l='';for(let w of String(text||'').split(/\s+/).filter(Boolean)){while(measure(w)>max&&w.length>1){let k=w.length-1;while(k>1&&measure(w.slice(0,k))>max)k--;if(l){out.push(l);l=''}out.push(w.slice(0,k));w=w.slice(k)}const n=l?l+' '+w:w;if(measure(n)<=max)l=n;else{out.push(l);l=w}}if(l)out.push(l);return out}
export async function card(qrcode,{url,title,hosts='',when='',house='',brand='#5b2230',call}){
  const serif=await letra(),sans='system-ui,-apple-system,"Segoe UI",sans-serif',c=document.createElement('canvas'),x=c.getContext('2d');c.width=W;c.height=H;x.fillStyle='#fbf7ed';x.fillRect(0,0,W,H);x.fillStyle=brand||'#5b2230';x.fillRect(0,0,W,22);x.strokeStyle='#cdbf9f';x.lineWidth=2;x.strokeRect(48,70,W-96,H-118);
  x.textAlign='center';x.fillStyle='#2a231c';const put=(f,t,y,step,max)=>{x.font=f;for(const l of lines(s=>x.measureText(s).width,t,W-200).slice(0,max)){x.fillText(l,W/2,y);y+=step}return y};
  let y=150;if(house)y=put(`600 32px ${sans}`,house,y,40,1)+34;let size=84,ls;for(;;size-=6){x.font=`600 ${size}px ${serif}`;ls=lines(s=>x.measureText(s).width,title,W-200);if(ls.length<=3||size<=48)break}
  y=put(`600 ${size}px ${serif}`,title,y+size*.72,size*1.12,4);y=put(`400 34px ${sans}`,[hosts,when].filter(Boolean).join(' · '),y+4,46,2);
  const q=qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),libre=H-150-y,cell=Math.floor(Math.min(620,libre-20)/(n+8)),side=cell*(n+8),left=(W-side)/2,top=y+Math.max(0,(libre-side)/2);x.fillStyle='#fff';x.fillRect(left,top,side,side);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(left+(k+4)*cell,top+(r+4)*cell,cell,cell);
  x.fillStyle='#2a231c';x.font=`600 38px ${sans}`;x.fillText(call,W/2,H-94);return c;
}
const imagen=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
/* la tarjeta de «Qué ponerse» (B08): los colores salen teñidos sobre la foto de una tela; si la foto no llega, salen lisos */
export async function ropaCard({title,when='',brand='#5b2230',head,nivel='',nota='',paleta=[],suelo=[]}){
  const serif=await letra(),sans='system-ui,-apple-system,"Segoe UI",sans-serif',c=document.createElement('canvas'),x=c.getContext('2d'),tela=await imagen('./assets/biblioteca/momentos-horas-grupos/mantel-dia.webp').catch(()=>null);c.width=W;c.height=H;x.fillStyle='#fbf7ed';x.fillRect(0,0,W,H);x.fillStyle=brand||'#5b2230';x.fillRect(0,0,W,22);x.strokeStyle='#cdbf9f';x.lineWidth=2;x.strokeRect(48,70,W-96,H-118);x.textAlign='center';
  const put=(f,t,y,step,max,color='#2a231c')=>{x.fillStyle=color;x.font=f;for(const l of lines(s=>x.measureText(s).width,t,W-220).slice(0,max)){x.fillText(l,W/2,y);y+=step}return y};
  let y=put(`600 34px ${sans}`,[title,when].filter(Boolean).join(' · '),190,44,2)+66;y=put(`600 88px ${serif}`,head,y+20,92,2);if(nivel)y=put(`600 46px ${sans}`,nivel,y-14,54,2);
  if(paleta.length){const n=paleta.length,w=Math.min(200,(W-200)/n),a=340,left=(W-w*n)/2;y+=4;paleta.forEach((p,i)=>{x.save();x.beginPath();x.rect(left+i*w,y,w,a);x.clip();if(tela)x.drawImage(tela,900+i*150,250,560,680,left+i*w,y,w,a);x.globalCompositeOperation=tela?'multiply':'source-over';x.fillStyle=p;x.fillRect(left+i*w,y,w,a);x.restore()});y+=a+84}
  if(nota)y=put(`400 36px ${sans}`,nota,y+(paleta.length?0:20),48,4)+16;
  for(const [a,b] of suelo){if(y>H-150)break;y=put(`600 36px ${sans}`,a,y+14,44,1);y=put(`400 32px ${sans}`,b,y,44,2,'#5b5145')+8}
  return c;
}
export const fileName=t=>'invitacion-'+(String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'qr')+'.png';
