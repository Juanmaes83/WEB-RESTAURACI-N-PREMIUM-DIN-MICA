/* Lector de QR propio para pruebas: lee los módulos que se VEN en una foto (nivel M, versiones 1 a 10, texto en bytes). No corrige errores:
   si un solo módulo se ve mal, el texto no sale. Sirve de «otro dispositivo» sin fiarse de quien dibujó el código. */
const BLOCKS={1:[[1,16,10]],2:[[1,28,16]],3:[[1,44,26]],4:[[2,32,18]],5:[[2,43,24]],6:[[4,27,16]],7:[[4,31,18]],8:[[2,38,22],[2,39,22]],9:[[3,36,22],[2,37,22]],10:[[4,43,26],[1,44,26]]};
const ALIGN={1:[],2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34],7:[6,22,38],8:[6,24,42],9:[6,26,46],10:[6,28,50]};
export function readQr(m){
  const n=m.length,v=(n-17)/4;if(!BLOCKS[v])throw new Error('versión '+v);
  const fmt=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]].reduce((s,[r,c])=>s<<1|(m[r][c]?1:0),0)^0x5412,level=fmt>>13,mask=fmt>>10&7;if(level!==0)throw new Error('nivel '+level);
  const F=(i,j)=>[(i+j)%2,i%2,j%3,(i+j)%3,((i>>1)+Math.floor(j/3))%2,i*j%2+i*j%3,(i*j%2+i*j%3)%2,((i+j)%2+i*j%3)%2][mask]===0;
  const used=(r,c)=>{if(r<9&&c<9||r<9&&c>=n-8||r>=n-8&&c<9||r===6||c===6)return true;if(v>=7&&(r<6&&c>=n-11||c<6&&r>=n-11))return true;const a=ALIGN[v];for(const y of a)for(const x of a){if(y===6&&x===6||y===6&&x===n-7||y===n-7&&x===6)continue;if(Math.abs(r-y)<3&&Math.abs(c-x)<3)return true}return false};
  const bits=[];let up=true;for(let c=n-1;c>0;c-=2){if(c===6)c--;for(let k=0;k<n;k++){const r=up?n-1-k:k;for(const x of [c,c-1])if(!used(r,x))bits.push((m[r][x]?1:0)^(F(r,x)?1:0))}up=!up}
  const words=[];for(let i=0;i+8<=bits.length;i+=8)words.push(bits.slice(i,i+8).reduce((s,b)=>s<<1|b,0));
  const blocks=BLOCKS[v].flatMap(([k,d])=>Array.from({length:k},()=>({d,w:[]})));let p=0;for(let i=0;i<Math.max(...blocks.map(b=>b.d));i++)for(const b of blocks)if(i<b.d)b.w.push(words[p++]);
  const data=blocks.flatMap(b=>b.w).map(x=>x.toString(2).padStart(8,'0')).join('');if(data.slice(0,4)!=='0100')throw new Error('modo '+data.slice(0,4));const cl=v<10?8:16,len=parseInt(data.slice(4,4+cl),2);
  return new TextDecoder().decode(Uint8Array.from({length:len},(_,i)=>parseInt(data.slice(4+cl+i*8,12+cl+i*8),2)));
}
/* de los píxeles (gris 0-255) de un cuadrado blanco con el código dentro, a los módulos */
export function modules(px,W,H){
  const dark=(x,y)=>px[Math.round(y)*W+Math.round(x)]<128;let x0=W,x1=0,y0=H,y1=0;/* el borde de la foto puede traer un pelo del fondo */for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++)if(px[y*W+x]<128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  let run=0;while(dark(x0+run,y0+2))run++;const size=run/7,n=Math.round((x1-x0+1)/size),q=Math.round((n-17)/4)*4+17,s=(x1-x0+1)/q,z=(y1-y0+1)/q;return Array.from({length:q},(_,r)=>Array.from({length:q},(_,c)=>dark(x0+(c+.5)*s-.5,y0+(r+.5)*z-.5)));
}
