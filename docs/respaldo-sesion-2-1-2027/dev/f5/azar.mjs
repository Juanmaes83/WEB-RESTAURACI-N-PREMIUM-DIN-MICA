const M=await import(process.argv[2]+'/marca-datos.mjs');let n=0;const f={},R=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');let ej;
for(let i=0;i<20000;i++){const m=M.normalize({accent:R(),ink:R(),paper:R()});for(const t of M.TONES){const p=M.palette(m,t),c=M.contrast;n++;const ko=(k,v,min)=>{if(v<min){f[k]=(f[k]||0)+1;ej??=[k,v,m,p]}};
for(const b of [p.bg,p.field]){ko('fg',c(p.fg,b),7);for(const k of ['mute','ok','bad','warn','brandText'])ko(k,c(p[k],b),4.5);ko('edge',c(p.edge,b),3);ko('focus',c(p.focus,b),3)}ko('brandEdge',c(p.brandEdge,p.bg),3);ko('on',c(p.onBrand,p.brand),4.5)}}
console.log(n,f,ej);
