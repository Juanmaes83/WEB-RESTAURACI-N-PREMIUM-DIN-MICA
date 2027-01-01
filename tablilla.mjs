/* Lote E · panel de tablillas, como los de las estaciones: cada letra pasa por otras hasta caer en la suya.
   Un lienzo que solo se dibuja mientras algo se mueve. Quien no ve la pantalla lee el texto en HTML, aparte. */
const PASS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',FONT='"Barlow Condensed","Arial Narrow",sans-serif';
export function wrap(text,cols,rows){
  const out=[];let line='';
  for(let w of String(text).toUpperCase().split(/\s+/).filter(Boolean)){
    while(w.length>cols){if(line){out.push(line);line=''}out.push(w.slice(0,cols-1)+'-');w=w.slice(cols-1)}
    if(!line)line=w;else if(line.length+1+w.length<=cols)line+=' '+w;else{out.push(line);line=w}
  }
  if(line)out.push(line);const cut=out.length>rows;out.length=Math.min(out.length,rows);if(cut)out[rows-1]=out[rows-1].slice(0,cols-1)+'…';return {lines:out,cut};
}
/* el panel no cambia de tamaño entre platos: se elige una vez, con el nombre más largo de la carta */
export const fitCols=(names,rows,steps=[11,13,15,18,22])=>steps.find(c=>names.every(n=>!wrap(n,c,rows).cut&&!String(n).split(/\s+/).some(w=>w.length>c)))||steps.at(-1);
export function createFlap(canvas,{cols=13,rows=4,calm=false}={}){
  /* lo pinta el procesador, no la tarjeta gráfica: con otra animación a la vez, el motor de Safari se cerraba al segundo de abrir (1 de cada 4; 1/1/2027) */
  const CPU={willReadFrequently:true},x=canvas.getContext('2d',CPU),cells=[];let W=0,H=0,R=1,cw=0,ch=0,gap=0,raf=0,last=0,cache=new Map(),pad=0,dead=false;
  const make=()=>{cells.length=0;for(let i=0;i<cols*rows;i++)cells.push({now:' ',next:' ',ink:0,nink:0,k:1,wait:0,todo:[]})};make();
  const key=(c,i)=>c+i;
  function plate(c,ink){ /* una tablilla entera, ya con su letra */
    const id=key(c,ink);if(cache.has(id))return cache.get(id);const k=document.createElement('canvas');k.width=Math.ceil(cw*R);k.height=Math.ceil(ch*R);const g=k.getContext('2d',CPU);g.scale(R,R);
    g.beginPath();g.roundRect(0,0,cw,ch,Math.min(7,cw*.09));g.clip();const l=g.createLinearGradient(0,0,0,ch);l.addColorStop(0,'#2b2a29');l.addColorStop(.49,'#201f1e');l.addColorStop(.5,'#272625');l.addColorStop(1,'#171615');g.fillStyle=l;g.fillRect(0,0,cw,ch);
    g.fillStyle='rgba(255,255,255,.018)';for(let i=0;i<cw*ch/26;i++)g.fillRect(Math.random()*cw,Math.random()*ch,1,1);
    if(c!==' '){g.font=`600 ${ch*.82}px ${FONT}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=ink?'#ffc766':'#f6f1e6';const m=g.measureText('H'),w=g.measureText(c).width,s=Math.min(1,cw*.84/w,cw*.84/g.measureText('N').width);g.save();g.translate(cw/2,ch/2+m.actualBoundingBoxAscent/2);g.scale(s,1);g.fillText(c,0,0);g.restore();const v=g.createLinearGradient(0,0,0,ch);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.5,'rgba(0,0,0,.16)');v.addColorStop(.501,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=v;g.fillRect(0,0,cw,ch)}
    g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,0,cw,1);cache.set(id,k);return k;
  }
  const half=(p,top,y,h)=>{const q=p.height/2;x.drawImage(p,0,top?0:q,p.width,q,0,y,cw,h)};
  function cell(i){
    const c=cells[i],X=pad+(i%cols)*(cw+gap),Y=pad+Math.floor(i/cols)*(ch+gap),A=plate(c.now,c.ink),B=plate(c.next,c.nink),m=ch/2;x.save();x.translate(X,Y);x.fillStyle='#070606';x.fillRect(-gap/2,-gap/2,cw+gap,ch+gap);
    if(c.k>=1){half(A,true,0,m);half(A,false,m,m)}
    else{half(B,true,0,m);half(A,false,m,m);const p=c.k;if(p<.5){const s=1-2*p,h=m*s;half(A,true,m-h,h);x.fillStyle=`rgba(0,0,0,${p*.9})`;x.fillRect(0,m-h,cw,h)}else{const s=2*p-1,h=m*s;half(B,false,m,h);x.fillStyle=`rgba(0,0,0,${(1-p)*.8})`;x.fillRect(0,m,cw,h);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,m+h,cw,Math.min(m-h,ch*.06))}}
    /* la rendija y los ejes */
    x.fillStyle='rgba(0,0,0,.85)';x.fillRect(0,m-Math.max(1,ch*.008),cw,Math.max(1.5,ch*.016));x.fillStyle='#4a4743';const e=Math.max(2,cw*.045);x.fillRect(0,m-ch*.045,e,ch*.09);x.fillRect(cw-e,m-ch*.045,e,ch*.09);x.restore();
  }
  function size(){
    const r=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;if(w===W&&h===H&&r===R&&cache.size)return true;W=w;H=h;R=r;canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
    pad=Math.max(8,w*.018);gap=Math.max(2,w*.004);cw=(w-pad*2-gap*(cols-1))/cols;ch=(h-pad*2-gap*(rows-1))/rows;cache=new Map();return true;
  }
  function all(){if(!size())return;x.setTransform(R,0,0,R,0,0);x.fillStyle='#070606';x.fillRect(0,0,W,H);for(let i=0;i<cells.length;i++)cell(i)}
  function loop(t){
    raf=0;if(dead)return;const before=W+':'+H;if(!size())return;const dt=Math.min(.05,last?(t-last)/1000:.016);last=t;x.setTransform(R,0,0,R,0,0);if(before!==W+':'+H)all();let busy=false;
    cells.forEach((c,i)=>{if(c.wait>0){c.wait-=dt;busy=true;return}if(c.k<1){c.k=Math.min(1,c.k+dt/(c.todo.length?.075:.13));if(c.k>=1){c.now=c.next;c.ink=c.nink;if(c.todo.length){[c.next,c.nink]=c.todo.shift();c.k=0}}cell(i);busy=true}});
    if(busy)raf=requestAnimationFrame(loop);else{last=0;canvas.dataset.quieto='1'}
  }
  const kick=()=>{if(!raf&&!dead)raf=requestAnimationFrame(loop)};
  const watch=new ResizeObserver(()=>{cache=new Map();all()});watch.observe(canvas);document.fonts?.ready.then(()=>{cache=new Map();all()});
  function set(lines){ /* lines: [{text,ink?,align?}] una por fila */
    canvas.dataset.quieto='0';
    for(let r=0;r<rows;r++){const l=lines[r]||{text:''},s=l.align==='right'?l.text.padStart(cols):l.text.padEnd(cols);for(let q=0;q<cols;q++){
      const c=cells[r*cols+q],to=s[q]||' ',ink=l.ink?1:0,at=c.todo.at(-1)||(c.k<1?[c.next,c.nink]:[c.now,c.ink]);if(at[0]===to&&at[1]===ink)continue;
      if(calm){Object.assign(c,{now:to,next:to,ink,nink:ink,k:1,todo:[]});continue}
      const n=2+Math.floor(Math.random()*4),run=[];for(let j=0;j<n;j++)run.push([PASS[Math.floor(Math.random()*PASS.length)],ink]);run.push([to,ink]);
      if(c.k<1)c.todo=run;else{[c.next,c.nink]=run.shift();c.todo=run;c.k=0;c.wait=q*.026+r*.09+Math.random()*.05}
    }}
    if(calm){all();canvas.dataset.quieto='1'}else kick();
  }
  return {set,resize(c){if(c===cols)return;cols=c;make();cache=new Map();all()},read:()=>Array.from({length:rows},(_,r)=>cells.slice(r*cols,r*cols+cols).map(c=>c.todo.at(-1)?.[0]??(c.k<1?c.next:c.now)).join('').trimEnd()),stop(){dead=true;cancelAnimationFrame(raf);watch.disconnect()}};
}
