/* F39 · datos FICTICIOS para el ensayo (ritmo-ensayo.html). La base es de mentira y vive en esta página; las cuentas son las de verdad.
   ?caso=bien · justa · vacio · lleno · atencion · error · apagado   ·   ?guarda=falla */
import {TOPE,tramos,carga,freno,hora} from './commerce/ritmo.mjs';
const AHORA=Date.parse('2027-01-14T20:05:00Z'),TZ='Europe/Madrid',M=6e4;
const PEDIDOS=[['P-0412',-10,4],['P-0413',-2,3,'Mesa 4'],['P-0414',5,5],['P-0415',9,2],['P-0416',12,6,'Mesa 7'],['P-0417',20,5],['P-0418',24,4],['P-0419',24,7,'Mesa 2'],['P-0420',40,6],['P-0421',40,3],['P-0422',52,4],['P-0423',55,5],['P-0424',70,3],['P-0425',85,4],['P-0426',100,2],['P-0427',150,6]];
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),n=caso==='bien'?.4:caso==='justa'?.56:caso==='lleno'?4:1;let corta=caso==='error'?1:0,mal=q.get('guarda')==='falla',tope=0,F=null;
  const L=caso==='vacio'?[]:PEDIDOS.map(([ref,min,platos,mesa])=>({ref,status:'preparing',promisedAt:new Date(AHORA+min*M).toISOString(),lines:[{id:'a',qty:Math.max(1,Math.round(platos*n))}],...(mesa?{address:{mesa}}:{})}));
  const sale=m=>({hora:hora(Math.ceil((AHORA+(20+m)*M)/(15*M))*15*M,TZ),hoy:true});
  const vista=()=>{const T=tramos(L,{now:AHORA,tz:TZ}),c=tope||TOPE;return {status:200,ok:true,now:new Date(AHORA).toISOString(),tz:TZ,local:'Casa Ficticia',abierto:true,puede:caso!=='atencion',tramos:T.tramos,luego:T.luego,tope:c,medido:!!tope,salidos:caso==='vacio'?0:38,...carga(T.tramos,c),
    freno:F,recogida:{0:sale(0),15:sale(15),30:sale(30),45:sale(45)},tras:{30:sale(30),60:sale(60),120:sale(120)}}};
  return async b=>{
    await new Promise(r=>setTimeout(r,20));if(corta-->0)throw new Error('red');if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};
    if(b.action!=='ritmo'&&mal){mal=false;throw new Error('red')}
    if(b.action==='ritmo-tope')tope=b.platos;
    if(b.action==='ritmo-freno'){const f=freno(b);if(!f)return {status:422,ok:false,reason:'brake'};F=f.quita?null:{pausa:f.pausa,minutos:f.minutos,mesas:f.mesas,until:new Date(AHORA+f.dura*M).toISOString(),hasta:hora(AHORA+f.dura*M,TZ)}}
    return vista();
  };
}
