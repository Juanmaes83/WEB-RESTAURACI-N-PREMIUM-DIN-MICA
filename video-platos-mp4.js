/* Vídeo de tus platos (M14, 28/12/2026) · empaquetador MP4 propio, sin librerías.
   Recibe los fotogramas H.264 que codifica el navegador (WebCodecs, formato «avc») y devuelve un MP4 normal: una pista de vídeo, con el índice delante para que las redes lo lean de principio a fin. Si recibe audio (AAC), añade la segunda pista intercalada por segundos. No codifica nada: solo ordena y etiqueta.
     mp4({width,height,avcC,color,chunks:[{data:Uint8Array,pts,dur,key}]}) → Uint8Array      pts y dur en microsegundos, en orden de codificación
     audio opcional: {chunks:[{data}],config,rate,channels,seconds,bitrate,delay}     config: la de AAC; delay: muestras de arranque del codificador
   Escrito a partir de la norma (ISO/IEC 14496-12 y 14496-15). Ver docs/VIDEO-DE-PLATOS.md */
(function(root,make){const api=make();if(typeof module==='object'&&module.exports)module.exports=api;else root.VideoPlatosMp4=api})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const SCALE=90000,ticks=us=>Math.round(us*SCALE/1e6);
  const u8=(...v)=>v,u16=v=>[v>>>8&255,v&255],u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],str=s=>[...s].map(c=>c.charCodeAt(0)),zero=n=>new Array(n).fill(0);
  function join(parts){let n=0;for(const p of parts)n+=p.length;const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
  const box=(type,...parts)=>{const body=join(parts);return join([u32(body.length+8),str(type),body])},full=(type,ver,flags,...parts)=>box(type,[ver,flags>>>16&255,flags>>>8&255,flags&255],...parts);
  const table=rows=>{const out=new Uint8Array(rows.length*4),v=new DataView(out.buffer);rows.forEach((x,i)=>v.setInt32(i*4,x|0));return out};
  const MATRIX=[65536,0,0,0,65536,0,0,0,0x40000000].flatMap(u32);
  /* códigos de color de la norma (ISO/IEC 23091-2): sin esta etiqueta cada reproductor adivina, y la comida cambia de tono */
  const PRIM={bt709:1,bt470bg:5,smpte170m:6,bt2020:9,smpte432:12},TRC={bt709:1,smpte170m:6,linear:8,'iec61966-2-1':13,pq:16,hlg:18},MTX={rgb:0,bt709:1,bt470bg:5,smpte170m:6,'bt2020-ncl':9};
  const runs=list=>{const out=[];for(const v of list){const l=out[out.length-1];if(l&&l[1]===v)l[0]++;else out.push([1,v])}return out};

  /* descriptor de la norma ISO/IEC 14496-1: etiqueta, longitud y contenido */
  const desc=(tag,...v)=>{const b=v.flat();return [tag,0x80,0x80,0x80,b.length,...b]};
  function mp4({width,height,avcC,color,chunks,audio}){
    if(!chunks?.length)throw new Error('sin fotogramas');
    if(!avcC?.length||avcC[0]!==1)throw new Error('falta la configuración H.264');
    if(!chunks[0].key)throw new Error('el primer fotograma no es clave');
    /* el orden de codificación manda en el archivo; si el navegador reordena, la diferencia con el orden de imagen va en ctts */
    const base=chunks.reduce((n,c)=>Math.min(n,c.pts),Infinity),pts=chunks.map(c=>ticks(c.pts-base)),dts=[...pts].sort((a,b)=>a-b),end=dts[dts.length-1]+ticks(chunks[chunks.length-1].dur),shift=pts.map((p,i)=>p-dts[i]);
    const deltas=runs(dts.map((d,i)=>(i+1<dts.length?dts[i+1]:end)-d)),keys=chunks.flatMap((c,i)=>c.key?[i+1]:[]),c=color||{};
    const colr=box('colr',str('nclx'),u16(PRIM[c.primaries]||1),u16(TRC[c.transfer]||1),u16(MTX[c.matrix]??1),u8(c.fullRange?128:0));
    const avc1=box('avc1',zero(6),u16(1),zero(16),u16(width),u16(height),u32(0x480000),u32(0x480000),u32(0),u16(1),zero(32),u16(24),u16(0xffff),box('avcC',avcC),colr,box('pasp',u32(1),u32(1)));
    /* con sonido, el archivo va en trozos de un segundo, imagen y sonido por turnos; sin sonido, un solo trozo, como siempre */
    const sounds=audio?.chunks||[],pieces=[];if(sounds.length){let v=0,a=0;for(let s=1;v<chunks.length||a<sounds.length;s++){let n=v;while(n<chunks.length&&dts[n]<s*SCALE)n++;if(n>v)pieces.push({k:'v',from:v,to:n});v=n;n=a;while(n<sounds.length&&n*1024<s*audio.rate)n++;if(n>a)pieces.push({k:'a',from:a,to:n});a=n}}else pieces.push({k:'v',from:0,to:chunks.length});
    const where=(k,offset)=>{const out=[];let o=offset;for(const p of pieces){if(p.k===k)out.push(o);for(let i=p.from;i<p.to;i++)o+=(p.k==='v'?chunks:sounds)[i].data.length}return full('stco',0,0,u32(out.length),table(out))};
    const stsc=k=>{const rows=[];pieces.filter(p=>p.k===k).forEach((p,i)=>{const n=p.to-p.from;if(!rows.length||rows[rows.length-1][1]!==n)rows.push([i+1,n,1])});return full('stsc',0,0,u32(rows.length),table(rows.flat()))};
    const stbl=offset=>box('stbl',full('stsd',0,0,u32(1),avc1),full('stts',0,0,u32(deltas.length),table(deltas.flat())),
      ...(shift.some(Boolean)?[(r=>full('ctts',1,0,u32(r.length),table(r.flat())))(runs(shift))]:[]),full('stss',0,0,u32(keys.length),table(keys)),
      stsc('v'),full('stsz',0,0,u32(0),u32(chunks.length),table(chunks.map(x=>x.data.length))),where('v',offset));
    const sound=offset=>{if(!sounds.length)return [];const c=[...audio.config],br=audio.bitrate||128000,ch=audio.channels||2,delay=audio.delay||0;
      const esds=full('esds',0,0,desc(3,u16(2),[0],desc(4,[0x40,0x15,0,0,0],u32(br),u32(br),desc(5,c)),desc(6,[2])));
      return [box('trak',full('tkhd',0,3,zero(8),u32(2),zero(4),u32(end),zero(8),u16(0),u16(1),u16(256),u16(0),MATRIX,zero(8)),
        /* la lista de edición deja el sonido con la duración exacta de la imagen y se salta el arranque del codificador */
        box('edts',full('elst',0,0,u32(1),u32(end),u32(delay),u32(65536))),
        box('mdia',full('mdhd',0,0,zero(8),u32(audio.rate),u32(sounds.length*1024),u16(0x55c4),zero(2)),full('hdlr',0,0,zero(4),str('soun'),zero(12),str('Sound'),[0]),
          box('minf',full('smhd',0,0,zero(4)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),box('stbl',full('stsd',0,0,u32(1),box('mp4a',zero(6),u16(1),zero(8),u16(ch),u16(16),zero(4),u32(audio.rate*65536),esds)),
            full('stts',0,0,u32(1),u32(sounds.length),u32(1024)),stsc('a'),full('stsz',0,0,u32(0),u32(sounds.length),table(sounds.map(x=>x.data.length))),where('a',offset)))))]};
    const moov=offset=>box('moov',full('mvhd',0,0,zero(8),u32(SCALE),u32(end),u32(65536),u16(256),zero(10),MATRIX,zero(24),u32(sounds.length?3:2)),
      box('trak',full('tkhd',0,3,zero(8),u32(1),zero(4),u32(end),zero(8),zero(8),MATRIX,u32(width*65536),u32(height*65536)),
        box('mdia',full('mdhd',0,0,zero(8),u32(SCALE),u32(end),u16(0x55c4),zero(2)),full('hdlr',0,0,zero(4),str('vide'),zero(12),str('Video'),[0]),
          box('minf',full('vmhd',0,1,zero(8)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl(offset)))),...sound(offset));
    const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41')),head=ftyp.length+moov(0).length,data=pieces.flatMap(p=>(p.k==='v'?chunks:sounds).slice(p.from,p.to).map(x=>x.data)),size=data.reduce((n,x)=>n+x.length,0);
    return join([ftyp,moov(head+8),u32(size+8),str('mdat'),...data]);
  }
  return {mp4};
});
