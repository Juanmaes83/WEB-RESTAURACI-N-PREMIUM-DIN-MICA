/* Monta tu bol · la salsa (29/12/2026). Un hilo con volumen: se guarda su altura en cada punto y se ilumina, así brilla
   donde hace curva y se cruza por encima de sí mismo. Sin imágenes. Coordenadas en centímetros desde el centro del bol. */
const N=560,ANCHO=14,K=N/ANCHO,TOPE=6.4;
export function salsa({color=[200,140,80],fina=false}={},doc=document){
  const lienzo=doc.createElement('canvas');lienzo.width=lienzo.height=N;const ctx=lienzo.getContext('2d'),H=new Float32Array(N*N),R=fina?.15:.235;let x0=N,y0=N,x1=0,y1=0;
  function gota(x,y,r){
    if(Math.hypot(x,y)>TOPE)return;const cx=(x+ANCHO/2)*K,cy=(y+ANCHO/2)*K,q=r*K,a=Math.max(1,Math.floor(cx-q)),b=Math.min(N-2,Math.ceil(cx+q)),c=Math.max(1,Math.floor(cy-q)),d=Math.min(N-2,Math.ceil(cy+q));
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const u=1-((i-cx)**2+(j-cy)**2)/(q*q);if(u>0){const h=Math.sqrt(u)*q,p=j*N+i;if(h>H[p])H[p]=h}}
    x0=Math.min(x0,a);y0=Math.min(y0,c);x1=Math.max(x1,b);y1=Math.max(y1,d);
  }
  function pinta(){
    if(x1<x0)return;const a=Math.max(1,x0-1),c=Math.max(1,y0-1),w=Math.min(N-2,x1+1)-a+1,h=Math.min(N-2,y1+1)-c+1,im=ctx.createImageData(w,h),d=im.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=(j+c)*N+i+a,z=H[p];if(z<=0)continue;
      let gx=(H[p-1]-H[p+1])*.5,gy=(H[p-N]-H[p+N])*.5;const l=1/Math.hypot(gx,gy,1);gx*=l;gy*=l;const dif=Math.max(0,-gx*.42-gy*.52+l*.74),bri=Math.max(0,-gx*.24-gy*.30+l*.925)**(fina?70:46)*(fina?150:120),o=(j*w+i)*4,s=.42+.66*dif;
      d[o]=Math.min(255,color[0]*s+bri);d[o+1]=Math.min(255,color[1]*s+bri);d[o+2]=Math.min(255,color[2]*s+bri*.94);d[o+3]=Math.min(fina?226:255,z/K*1400)}
    ctx.putImageData(im,a,c);x0=y0=N;x1=y1=0;
  }
  let ult=null,largo=0;
  return {lienzo,ancho:ANCHO,trazos:[],
    /* sigue el hilo hasta (x,y); `corta` empieza otro */
    a(x,y,corta=false){if(corta||!ult){ult=[x,y];gota(x,y,R*1.15);this.trazos.push([[x,y]]);return}
      const d=Math.hypot(x-ult[0],y-ult[1]),n=Math.max(1,Math.ceil(d/(R*.3)));for(let i=1;i<=n;i++){const k=i/n,g=largo+d*k;gota(ult[0]+(x-ult[0])*k,ult[1]+(y-ult[1])*k,R*(1+.16*Math.sin(g*2.1)+.08*Math.sin(g*5.3)))}largo+=d;ult=[x,y];this.trazos.at(-1).push([x,y])},
    pinta,largo:()=>largo,
    limpia(){H.fill(0);ctx.clearRect(0,0,N,N);ult=null;largo=0;this.trazos=[];x0=y0=N;x1=y1=0}};
}
/* el recorrido solo: de lado a lado, sin salirse de la comida */
export const zigzag=u=>{const x=-4.5+9*u;return [x,Math.sin(u*Math.PI*7.5+.4)*Math.sqrt(Math.max(0,26-x*x))*.86]};
export const MAXIMO=74;   /* centímetros de salsa que caben en una ración */
