// Informe local de ensayo. Unidades monetarias en céntimos, costes sin IVA.
import {pathToFileURL} from 'node:url';
export function estimate(domain,hosting,fees){
  for(const n of [domain,hosting,fees])
    if(!Number.isSafeInteger(n)||n<0||n>10000000)throw Error('Coste inválido');
  // Redondear el IVA por factura, 40 € iniciales y once facturas de 15 €.
  const net=Math.round(4000/1.21)+11*Math.round(1500/1.21);
  const costs=domain+12*hosting+fees;
  return {net,tax:20500-net,costs,margin:net-costs,percent:(net-costs)*100/net};
}
export function report(){
 return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Margen por restaurante</title>
<style>
*{box-sizing:border-box}body{background:#f6f4eb;color:#133b33;font:16px/1.55 system-ui;margin:0}
main{max-width:760px;margin:5vh auto;padding:24px}h1{font:normal clamp(30px,5vw,46px) Georgia}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px}
input{display:block;width:100%;margin-top:5px;font:inherit;padding:10px;border:1px solid #6f8881;border-radius:8px}
output{display:block;margin-top:24px;background:#14483e;color:white;padding:22px;border-radius:14px}
strong{font:normal 32px Georgia;display:block;margin:10px 0}output.loss{background:#843623}
</style>
<main><small>RESTAURANT STUDIO · USO INTERNO · ENSAYO</small>
<h1>Margen por restaurante</h1>
<p>Primer año completo · 25 € de dominio y 15 €/mes de alojamiento. Total facturado 205 € con IVA del 21 %.</p>
<h2>Costes ficticios sin IVA</h2>
<section>${['Dominio €/año','Alojamiento €/mes','Comisiones €/año'].map((label,i)=>'<label>'+label+'<input type="number" step="0.01" min="0" max="100000" required value="'+[10,4,6][i]+'"></label>').join('')}</section>
<output aria-live="polite"></output><p>Margen antes de gastos generales. Las cifras se calculan localmente y no se guardan.</p></main>
<script>
${estimate.toString()}
const out=document.querySelector('output'),inputs=[...document.querySelectorAll('input')];
const eur=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
function update(){
 if(!inputs.every(i=>i.validity.valid)){out.textContent='Revisa los costes.';return}
 const r=estimate(...inputs.map(i=>Math.round(i.valueAsNumber*100)));
 out.classList.toggle('loss',r.margin<0);
 out.innerHTML='Margen anual<strong>'+eur(r.margin)+' · '+r.percent.toFixed(1).replace('.',',')+' %</strong>Ingresos sin IVA '+eur(r.net)+' · IVA '+eur(r.tax)+' · Costes '+eur(r.costs);
}
document.addEventListener('input',update);update();
</script></html>`;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(report());
