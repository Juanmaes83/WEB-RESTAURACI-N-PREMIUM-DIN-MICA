/* Paso a paso (29/12/2026) · un gesto, un paso. Para cartas, portadas y cualquier pieza que avance de una en una con la rueda o el panel táctil.
   · Un golpe de rueda o un barrido da un solo paso, aunque el panel siga mandando inercia un segundo más.
   · Entre dos pasos pasan al menos `pausa` ms. Si llega otro golpe antes, se guarda uno, no más: un ratón rápido no se salta platos.
   · Si la rueda no para (gesto sostenido), da otro paso cada `pausa`.
   · Cuando no se puede avanzar (primer o último paso) devuelve false y la página se mueve como siempre.
   crea({paso(dir),puede(dir),pausa,ahora,espera}) → {rueda(dy)→bool, ocupado(), marca(), para()} · no toca la página: solo decide. */
(function(root){
  'use strict';
  if(root.RestaurantPasoAPaso)return;
  function crea({paso,puede=()=>true,pausa=1100,hueco=160,ahora=()=>root.performance.now(),espera=(f,ms)=>root.setTimeout(f,ms),olvida=x=>root.clearTimeout(x)}){
    let ultimo=-1e9,antes=-1e9,media=0,pico=0,sentido=0,cola=0,reloj=0;
    const suelta=()=>{olvida(reloj);reloj=0;cola=0},da=d=>{suelta();ultimo=ahora();paso(d)};
    return {
      rueda(dy){
        if(!dy)return false;
        const t=ahora(),d=Math.abs(dy),s=Math.sign(dy),nuevo=t-antes>hueco||s!==sentido||d>media*1.5+4;
        antes=t;sentido=s;media=nuevo?d:media*.7+d*.3;pico=nuevo?d:Math.max(pico,d);
        const libre=t-ultimo>=pausa;
        /* la cola de un golpe que ya dio su paso se gasta aquí: si no, al llegar al último plato empujaría la página */
        if(!nuevo&&!(libre&&d>=pico*.8))return true;
        if(!puede(s)){if(!libre&&t-ultimo<pausa*.6)return true;suelta();return false}
        if(libre)da(s);else{cola=s;if(!reloj)reloj=espera(()=>{const x=cola;reloj=0;cola=0;if(x&&puede(x))da(x)},Math.max(0,pausa-(t-ultimo)))}
        return true;
      },
      /* un paso dado por otro camino (tecla, botón) también cuenta para la pausa */
      marca(){suelta();ultimo=ahora()},ocupado:()=>ahora()-ultimo<pausa,para:suelta
    };
  }
  root.RestaurantPasoAPaso=Object.freeze({crea});
})(typeof window==='undefined'?globalThis:window);
