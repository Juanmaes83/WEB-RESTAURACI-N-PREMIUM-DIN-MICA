/* B54 · Pasa a la página lo que oye el micrófono, tal cual. Corre en el hilo de audio.
   Con el micrófono en silencio, Firefox no manda ningún canal: cuenta como silencio, para que el reloj no se pare */
registerProcessor('voz-muestras',class extends AudioWorkletProcessor{process(e){const c=e[0]?.[0];this.port.postMessage(c?c.slice():new Float32Array(128));return true}});
