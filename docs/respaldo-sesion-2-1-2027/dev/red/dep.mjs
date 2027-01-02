import {abre,F,fin} from './base.mjs';
const p=await abre();p.on('console',m=>console.log(m.type(),m.text().slice(0,300)));await p.evaluate(()=>RestaurantStudioOrden.va('redes'));await p.waitForSelector('#studio .prs table');
await p.evaluate(async()=>{const R=PublicarRedes,b=await (await fetch('assets/biblioteca/postres/tarta-queso.webp')).blob(),m=await R.prepara(new File([b],'a.webp',{type:b.type})),x=R.nueva({...m,tiene:true,titular:'A',dia:'2026-12-27'});await R.guardaArchivo(x.id,x.archivo);await R.guarda(x);await RestaurantPublicarStudio.ui.refresca()});
await p.locator('[data-prs=toca] [data-prs=cambiar]').click();await p.waitForTimeout(2500);console.log(await p.evaluate(()=>[RestaurantPublicarStudio.ui.estado(),document.querySelector('.prs-di').textContent]),p.bad);await fin();
