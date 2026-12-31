/* B54 · Pasa a la página lo que oye el micrófono, tal cual. Corre en el hilo de audio */
registerProcessor('voz-muestras',class extends AudioWorkletProcessor{process(e){const c=e[0]?.[0];if(c)this.port.postMessage(c.slice());return true}});
