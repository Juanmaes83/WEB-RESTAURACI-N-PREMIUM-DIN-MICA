/* Película al scroll · los clips del local (28/12/2026). Lee un MP4 y saca el fotograma que toca con WebCodecs, sin librerías de fuera.
   La referencia baja mp4box de un CDN y avanza a cámara lenta si el equipo no puede: aquí el índice se lee en casa y se salta al fotograma que toca.
   abre(url) → {w,h,dura,fotogramas,claves,pide(t),imagen(),cierra()} · si no se puede, falla y la página enseña las fotos fijas. */
(function(root){
  'use strict';
  if(root.RestaurantPeliculaClips)return;
  const TOPE=60e6;
  /* ── el índice del MP4: cajas dentro de cajas ── */
  function lee(buf){
    const v=new DataView(buf),u8=new Uint8Array(buf),t4=o=>String.fromCharCode(u8[o],u8[o+1],u8[o+2],u8[o+3]);
    const hijas=(a,b)=>{const o=[];while(a+8<=b){let n=v.getUint32(a),h=8;const t=t4(a+4);if(n===1){n=v.getUint32(a+8)*2**32+v.getUint32(a+12);h=16}else if(n===0)n=b-a;if(n<h||a+n>b)break;o.push({t,a:a+h,b:a+n});a+=n}return o},una=(l,t)=>l.find(x=>x.t===t),baja=(x,...ts)=>{for(const t of ts){x=x&&una(hijas(x.a,x.b),t)}return x};
    const moov=una(hijas(0,buf.byteLength),'moov');if(!moov)throw Error('no es un MP4');
    for(const trak of hijas(moov.a,moov.b).filter(x=>x.t==='trak')){
      const hdlr=baja(trak,'mdia','hdlr');if(!hdlr||t4(hdlr.a+8)!=='vide')continue;
      const mdhd=baja(trak,'mdia','mdhd'),escala=v.getUint32(mdhd.a+(v.getUint8(mdhd.a)===1?20:12)),stbl=baja(trak,'mdia','minf','stbl'),c=Object.fromEntries(hijas(stbl.a,stbl.b).map(x=>[x.t,x])),e=hijas(c.stsd.a+8,c.stsd.b)[0];
      const w=v.getUint16(e.a+24),h=v.getUint16(e.a+26),cfg=hijas(e.a+78,e.b),hx=n=>n.toString(16).padStart(2,'0'),dd=n=>String(n).padStart(2,'0');let codec,description;
      const avcC=una(cfg,'avcC'),vpcC=una(cfg,'vpcC');
      if(avcC){codec=`${e.t}.${hx(u8[avcC.a+1])}${hx(u8[avcC.a+2])}${hx(u8[avcC.a+3])}`;description=u8.slice(avcC.a,avcC.b)}
      else if(vpcC)codec=`${e.t}.${dd(u8[vpcC.a+4])}.${dd(u8[vpcC.a+5])}.${dd(u8[vpcC.a+6]>>4)}`;
      else throw Error('códec '+e.t);
      const N=v.getUint32(c.stsz.a+8),fijo=v.getUint32(c.stsz.a+4);if(!N)throw Error('sin fotogramas');
      const S=Array.from({length:N},(_,i)=>({n:fijo||v.getUint32(c.stsz.a+12+4*i),k:!c.stss}));
      let i=0,d=0;for(let q=0,m=v.getUint32(c.stts.a+4);q<m;q++){const k=v.getUint32(c.stts.a+8+8*q),x=v.getUint32(c.stts.a+12+8*q);for(let j=0;j<k&&i<N;j++){S[i].d=d;S[i].x=x;d+=x;i++}}
      if(c.ctts){i=0;const s=v.getUint8(c.ctts.a)===1;for(let q=0,m=v.getUint32(c.ctts.a+4);q<m;q++){const k=v.getUint32(c.ctts.a+8+8*q),x=s?v.getInt32(c.ctts.a+12+8*q):v.getUint32(c.ctts.a+12+8*q);for(let j=0;j<k&&i<N;j++)S[i++].c=x}}
      if(c.stss)for(let q=0,m=v.getUint32(c.stss.a+4);q<m;q++)S[v.getUint32(c.stss.a+8+4*q)-1].k=true;
      const co=c.stco||c.co64,g=c.stco?4:8,donde=q=>g===4?v.getUint32(co.a+8+4*q):v.getUint32(co.a+8+8*q)*2**32+v.getUint32(co.a+12+8*q),nc=v.getUint32(co.a+4),ns=v.getUint32(c.stsc.a+4),R=Array.from({length:ns},(_,q)=>[v.getUint32(c.stsc.a+8+12*q),v.getUint32(c.stsc.a+12+12*q)]);
      i=0;for(let q=0,r=0;q<nc&&i<N;q++){while(r+1<ns&&R[r+1][0]<=q+1)r++;let o=donde(q);for(let j=0;j<R[r][1]&&i<N;j++){S[i].o=o;o+=S[i].n;i++}}
      if(i<N||S.some(x=>x.o+x.n>buf.byteLength))throw Error('MP4 cortado');
      const t0=Math.min(...S.map(x=>x.d+(x.c||0)));for(const x of S)x.t=(x.d+(x.c||0)-t0)/escala;
      const orden=S.map((x,j)=>j).sort((a,b)=>S[a].t-S[b].t);orden.forEach((j,q)=>{S[j].q=q});return {w,h,codec,description,muestras:S,orden,dura:d/escala};
    }
    throw Error('sin vídeo');
  }
  async function abre(url,{ancho=1280,corta}={}){
    if(!root.VideoDecoder||!root.EncodedVideoChunk)throw Error('sin WebCodecs');
    const r=await root.fetch(url,{signal:corta});if(!r.ok)throw Error('clip '+r.status);const buf=await r.arrayBuffer();if(buf.byteLength>TOPE)throw Error('clip demasiado grande');
    const m=lee(buf),S=m.muestras,conf={codec:m.codec,codedWidth:m.w,codedHeight:m.h,...(m.description?{description:m.description}:{}),optimizeForLatency:true};
    if(!(await root.VideoDecoder.isConfigSupported(conf).catch(()=>({}))).supported)throw Error('códec no admitido '+m.codec);
    const N=S.length,k=Math.min(1,ancho/m.w),guarda=new Map();let dec=null,va=-1,quiero=0,muerto=false,aviso=null,vuelta=0,roto=0,otra=false;const haciendo=new Set(),dadas=new Set();let vence=0,desde=0;
    const claveDe=j=>{while(j>0&&!S[j].k)j--;return j};
    function nace(){try{dec?.close()}catch{}const mia=++vuelta;dadas.clear();dec=new root.VideoDecoder({output:f=>{const q=S[Math.round(f.timestamp)]?.q;if(muerto||mia!==vuelta||q==null){f.close();return}dadas.add(q);
      /* se cambió de sentido mientras descodificaba: el que se quiere ya pasó de largo y se tiró, así que se pide otra vez */
      if(q>quiero&&!guarda.has(quiero)&&!haciendo.has(quiero)&&!otra){otra=true;root.queueMicrotask(()=>{otra=false;if(!muerto&&!guarda.has(quiero)&&!haciendo.has(quiero)){va=-2;pide(quiero/Math.max(1,N-1))}})}
      if(q<quiero-8||q>quiero+14){f.close();return}haciendo.add(q);
      root.createImageBitmap(f,k<1?{resizeWidth:Math.round(m.w*k),resizeHeight:Math.round(m.h*k)}:{}).then(b=>{f.close();haciendo.delete(q);if(muerto){b.close();return}guarda.get(q)?.close();guarda.set(q,b);poda();aviso?.()},()=>{haciendo.delete(q);f.close()})},error:()=>{if(mia===vuelta){dec=null;roto++}}});dec.configure(conf)}
    /* pocas en memoria: las de alrededor de la que se mira, y siempre la más cercana */
    function poda(){if(guarda.size<=26)return;for(const q of [...guarda.keys()].sort((a,b)=>Math.abs(b-quiero)-Math.abs(a-quiero)).slice(0,guarda.size-26)){guarda.get(q).close();guarda.delete(q)}}
    function pide(t){
      if(muerto||roto>3)return;quiero=Math.min(N-1,Math.max(0,Math.round(t*(N-1))));const j=m.orden[quiero];if(guarda.has(quiero)&&guarda.has(Math.min(N-1,quiero+3)))return;
      const hasta=Math.min(N-1,j+8),c=claveDe(j);
      /* Safari dice que ya no le queda nada en la cola antes de entregar las imágenes: si la que se quiere viene de camino se espera; reiniciar aquí sería no llegar nunca */
      if(dec&&dec.state==='configured'&&va>=hasta&&j>=desde&&j+30>=va&&!haciendo.has(quiero)&&!dadas.has(quiero)){if(!vence)vence=root.setTimeout(()=>{vence=0;if(muerto||guarda.has(quiero)||haciendo.has(quiero)||dadas.has(quiero))return;va=-2;pide(quiero/Math.max(1,N-1))},600);return}
      if(haciendo.has(quiero)&&va>=hasta)return;
      if(!dec||dec.state!=='configured'||va>=hasta&&!guarda.has(quiero)&&!dec.decodeQueueSize||va<c||va>j+30){nace();va=c-1;desde=c}
      for(let i=va+1;i<=hasta;i++){try{dec.decode(new root.EncodedVideoChunk({type:S[i].k?'key':'delta',timestamp:i,data:new Uint8Array(buf,S[i].o,S[i].n)}))}catch{dec=null;roto++;return}va=i}
      if(hasta===N-1&&dec)dec.flush().catch(()=>{});
    }
    const imagen=()=>{let b=null,bd=1e9;for(const [q,x] of guarda){const d=Math.abs(q-quiero);if(d<bd){bd=d;b=x}}return b};
    pide(0);return {w:m.w,h:m.h,dura:m.dura,fotogramas:N,claves:S.filter(x=>x.k).length,pide,imagen,exacta:()=>guarda.has(quiero),estado:()=>({quiero,exacta:guarda.has(quiero),guarda:guarda.size,roto}),avisa:f=>{aviso=f},cierra(){muerto=true;root.clearTimeout(vence);vuelta++;try{dec?.close()}catch{}guarda.forEach(b=>b.close());guarda.clear()}};
  }
  root.RestaurantPeliculaClips=Object.freeze({lee,abre});
})(typeof window==='undefined'?globalThis:window);
