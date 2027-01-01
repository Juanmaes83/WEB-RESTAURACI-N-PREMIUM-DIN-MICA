/* F60 · Dividir la cuenta (1/1/2027). Solo cuentas: ni cobra, ni guarda, ni habla con nadie. Todo en céntimos enteros.
   · reparte(total,pesos): cada parte es su cociente, y los céntimos que sobran van a quien más cerca estaba del siguiente. Las partes SIEMPRE suman el total.
   · calcula(): lo que paga cada uno. 'iguales' divide el total; 'suyo' divide cada plato entre quienes lo tomaron y suma.
   · La propina va aparte, y solo si el cliente la elige. Ver docs/DIVIDIR-LA-CUENTA.md */
export const MAX_PERSONAS=20,MAX_LINEAS=60,MAX=10_000_000;
/* lo que se escribe → céntimos; null si no es una cantidad. «84,3» y «84.30» valen; «1.234,50» también */
export function centimos(s){
  let x=String(s??'').replace(/[\s €]/g,'');if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(x))x=x.replace(/\./g,'');
  if(!/^\d{1,6}([.,]\d{1,2})?$/.test(x))return null;const [e,d='']=x.split(/[.,]/),n=Number(e)*100+Number(d.padEnd(2,'0'));return n<=MAX?n:null;
}
/* turno: a igualdad, el céntimo suelto va a quien menos lleva. Así no le tocan todos al primero */
export function reparte(total,pesos,turno=[]){
  const T=BigInt(total),W=pesos.map(BigInt),S=W.reduce((a,b)=>a+b,0n);if(!pesos.length)return [];
  if(S<=0n)return reparte(total,pesos.map(()=>1),turno);
  const q=W.map(w=>T*w/S),r=W.map((w,i)=>T*w-q[i]*S);let quedan=Number(T-q.reduce((a,b)=>a+b,0n));
  const orden=W.map((_,i)=>i).filter(i=>W[i]>0n).sort((a,b)=>r[a]===r[b]?(turno[a]||0)-(turno[b]||0)||a-b:r[a]>r[b]?-1:1);
  for(const i of orden){if(quedan<=0)break;q[i]++;quedan--}return q.map(Number);
}
const MCM=232792560;   /* divisible entre 1…20: un plato entre cualquier número de personas es exacto */
const suma=a=>a.reduce((x,y)=>x+y,0);
export function calcula({modo='iguales',personas=2,total=null,lineas=[],tique=null,diferencia=false,propina={tipo:'no'}}={}){
  const n=Math.min(MAX_PERSONAS,Math.max(1,personas)),todos=Array.from({length:n},()=>1),sin=[];let base,cuenta,dif=0,exacto=todos.map(()=>0n);
  if(modo==='iguales'){cuenta=total||0;exacto=todos.map(()=>BigInt(cuenta)*BigInt(MCM/n));base=reparte(cuenta,todos)}
  else{
    let sub=0;lineas.forEach((l,i)=>{const de=[...new Set(l.de)].filter(x=>x>=0&&x<n),m=l.minor*l.qty;sub+=m;if(!de.length){sin.push(i);return}for(const x of de)exacto[x]+=BigInt(m)*BigInt(MCM/de.length)});
    base=reparte(sub-suma(sin.map(i=>lineas[i].minor*lineas[i].qty)),exacto);cuenta=sub;
    /* el tique no cuadra con los platos: si falta (pan, cubierto), entre todos igual; si sobra (un descuento), según lo que tomó cada uno */
    if(tique!=null){dif=tique-sub;if(dif&&diferencia&&!sin.length){const d=reparte(Math.abs(dif),dif>0?todos:base);base=base.map((b,i)=>b+Math.sign(dif)*d[i]);cuenta=tique}}
  }
  const listo=cuenta>0&&!sin.length&&(!dif||diferencia||modo==='iguales'),arriba=base.map((b,i)=>b*MCM>Number(exacto[i])?1:0);let extra=base.map(()=>0);
  if(listo){
    if(propina.tipo==='euro')extra=base.map(b=>(100-b%100)%100);
    else{const v=propina.tipo==='pct'?Math.round(cuenta*propina.valor/100):propina.tipo==='fija'?propina.valor||0:0;if(v)extra=reparte(v,modo==='iguales'?todos:base,arriba)}
  }
  const paga=base.map((b,i)=>b+extra[i]);return {listo,sin,dif,cuenta,base,propina:extra,paga,totalPropina:suma(extra),suma:suma(paga)};
}
