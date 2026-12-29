/* Vídeo de tus platos (M14) · música opcional (28/12/2026). Todo en el navegador: la música que elige el dueño no se sube ni se guarda.
   · Sin música por defecto. Las de la casa son obra propia (assets/biblioteca/musica-casa, con su procedencia); la del cliente pide permiso en el panel.
   · render() prepara el mismo sonido para oírlo y para el archivo: desde dónde empieza, volumen y subida y bajada suaves.
   · encode() crea AAC con el navegador (WebCodecs, mp4a.40.2). Si no sabe, support() devuelve null y el panel lo dice: el vídeo se puede crear sin sonido. */
(function(root){
  'use strict';
  if(root.VideoPlatosSonido)return;
  const RATE=48000,B='assets/biblioteca/musica-casa/',MAX=60e6;
  /* loop: vuelta exacta en segundos, la de PROVENANCE.json */
  const TRACKS={sobremesa:{name:'Sobremesa',text:'Piano eléctrico y contrabajo, tranquila',src:B+'sobremesa.mp3',loop:[.1,36.1]},terraza:{name:'Terraza',text:'Guitarra suave, aire de bossa',src:B+'terraza.mp3',loop:[.1,31.0677]},barra:{name:'Barra llena',text:'Guitarra, palmas y cajón',src:B+'barra-llena.mp3',loop:[.1,35.6556]}};
  const cache=new Map(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  /* o: {track:'terraza'} o {file:File} → {buffer,loop} */
  function load(o){
    const key=o.file||o.track;if(!cache.has(key)){const p=(async()=>{
      if(o.file&&o.file.size>(o.max||MAX))throw Object.assign(new Error('grande'),{code:'grande'});
      const T=o.file?null:TRACKS[Object.hasOwn(TRACKS,o.track||'')?o.track:''];if(!o.file&&!T)throw new Error('música');
      const r=o.file?null:await root.fetch(T.src);if(r&&!r.ok)throw new Error('música');const bytes=await (o.file||r).arrayBuffer();
      const buffer=await new root.OfflineAudioContext(2,1,RATE).decodeAudioData(bytes);if(!(buffer.duration>.5))throw new Error('música');
      return {buffer,loop:T&&T.loop[1]<=buffer.duration?T.loop:null}})();p.catch(()=>cache.delete(key));cache.set(key,p)}
    return cache.get(key);
  }
  const forget=file=>cache.delete(file);
  /* el sonido entero del vídeo, ya mezclado: seconds exactos, a 48 kHz y en estéreo */
  async function render(o,seconds){
    const {buffer,loop}=await load(o),n=Math.round(seconds*RATE),c=new root.OfflineAudioContext(2,n,RATE),s=c.createBufferSource(),g=c.createGain(),v=clamp(Number(o.volume??80),0,100)/100,from=clamp(Number(o.start)||0,0,Math.max(0,buffer.duration-.5));
    s.buffer=buffer;s.loop=true;if(loop){s.loopStart=loop[0];s.loopEnd=loop[1]}else{s.loopStart=from;s.loopEnd=buffer.duration}
    /* subida de medio segundo y bajada de hasta segundo y medio; sin ellas, un respiro de 10 ms para que no chasque */
    const a=o.fade===false?.01:Math.min(.5,seconds/6),b=o.fade===false?.01:Math.min(1.5,seconds/4);
    g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(v,a);g.gain.setValueAtTime(v,Math.max(a,seconds-b));g.gain.linearRampToValueAtTime(0,seconds);
    s.connect(g).connect(c.destination);s.start(0,loop?loop[0]+(from%(loop[1]-loop[0])):from);return c.startRendering();
  }
  async function support(){
    if(typeof root.AudioEncoder!=='function'||typeof root.AudioData!=='function')return null;
    for(const bitrate of [192000,160000,128000]){const c={codec:'mp4a.40.2',sampleRate:RATE,numberOfChannels:2,bitrate,aac:{format:'aac'}};try{if((await root.AudioEncoder.isConfigSupported(c)).supported)return c}catch{}}
    return null;
  }
  /* Safari da la descripción del AAC envuelta en su caja (WebKit 302253). Guardada tal cual, el vídeo sale mudo en el iPhone: se saca lo de dentro */
  function plainConfig(d,rate=RATE,channels=2){
    let i=d[0]===0&&d[4]===3?4:0;if(d[i]!==3)return d;
    while(i<d.length){const tag=d[i++];let n=0,b;do{b=d[i++];n=n<<7|b&127}while(b&128&&i<d.length);
      if(tag===5&&n>1&&i+n<=d.length)return d.slice(i,i+n);
      if(tag===3){const f=d[i+2];i+=3;if(f&128)i+=2;if(f&64)i+=1+d[i];if(f&32)i+=2}else if(tag===4)i+=13;else i+=n}
    const k=[96000,88200,64000,48000,44100,32000,24000,22050,16000].indexOf(rate);return new Uint8Array([16|k>>1,(k&1)<<7|channels<<3]);
  }
  async function encode(buffer,config,{signal}={}){
    const chunks=[],n=buffer.length,L=buffer.getChannelData(0),R=buffer.getChannelData(buffer.numberOfChannels>1?1:0),STEP=RATE/10;let meta=null,fail=null;
    const enc=new root.AudioEncoder({output(k,m){const data=new Uint8Array(k.byteLength);k.copyTo(data);if(m?.decoderConfig)meta=m.decoderConfig;chunks.push({data,pts:k.timestamp})},error(e){fail=e}});
    try{
      enc.configure(config);
      for(let i=0;i<n;i+=STEP){if(signal?.aborted)throw new DOMException('Cancelado','AbortError');if(fail)throw fail;const m=Math.min(STEP,n-i),d=new Float32Array(m*2);d.set(L.subarray(i,i+m));d.set(R.subarray(i,i+m),m);
        const a=new root.AudioData({format:'f32-planar',sampleRate:RATE,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(i*1e6/RATE),data:d});enc.encode(a);a.close();if(i%(RATE*2)===0)await new Promise(r=>setTimeout(r))}
      await enc.flush();if(fail)throw fail;
    }finally{if(enc.state!=='closed')enc.close()}
    const d=meta?.description;if(!d||!chunks.length)throw new Error('sin sonido');
    return {chunks,config:plainConfig(new Uint8Array(ArrayBuffer.isView(d)?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0)),meta.sampleRate,meta.numberOfChannels),rate:meta.sampleRate||RATE,channels:meta.numberOfChannels||2,seconds:n/RATE,bitrate:config.bitrate};
  }
  /* para oír en la vista previa el mismo sonido que irá en el archivo. wake() solo se llama cuando alguien pulsa algo */
  function player(){
    let ctx=null,heard=null,node=null,zero=0,round=0;const hush=()=>{if(!node)return;try{node.stop()}catch{}node.disconnect();node=null};
    return {hush,wake(){try{ctx??=new AudioContext({sampleRate:RATE});ctx.resume?.()}catch{}},close(){hush();ctx?.close?.();ctx=null},
      /* false: esa música no se ha podido abrir */
      async tune(o,seconds){const my=++round;hush();heard=null;if(!o)return true;try{const b=await render(o,seconds);if(my===round)heard=b;return true}catch{return my!==round}},
      /* at: segundo de la imagen. Devuelve el del sonido, para que la imagen lo siga */
      follow(on,at){if(!on||!heard||ctx?.state!=='running'||at>=heard.duration){hush();return at}if(node&&Math.abs(ctx.currentTime-zero-at)<.09)return ctx.currentTime-zero;hush();node=ctx.createBufferSource();node.buffer=heard;node.connect(ctx.destination);node.start(0,at);zero=ctx.currentTime-at;return at},
      get heard(){return heard?{seconds:heard.duration,on:!!node}:null}};
  }
  root.VideoPlatosSonido=Object.freeze({RATE,TRACKS,load,forget,render,support,encode,plainConfig,player});
})(window);
