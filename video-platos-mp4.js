/* Vídeo de tus platos (M14, 28/12/2026) · empaquetador MP4 propio, sin librerías.
   Recibe los fotogramas H.264 que codifica el navegador (WebCodecs, formato «avc») y devuelve un MP4 normal: una pista de vídeo, sin
   sonido, con el índice delante para que las redes lo lean de principio a fin. No codifica nada: solo ordena y etiqueta.
     mp4({width,height,avcC,color,chunks:[{data:Uint8Array,pts,dur,key}]}) → Uint8Array      pts y dur en microsegundos, en orden de codificación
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

  function mp4({width,height,avcC,color,chunks}){
    if(!chunks?.length)throw new Error('sin fotogramas');
    if(!avcC?.length||avcC[0]!==1)throw new Error('falta la configuración H.264');
    if(!chunks[0].key)throw new Error('el primer fotograma no es clave');
    /* el orden de codificación manda en el archivo; si el navegador reordena, la diferencia con el orden de imagen va en ctts */
    const base=chunks.reduce((n,c)=>Math.min(n,c.pts),Infinity),pts=chunks.map(c=>ticks(c.pts-base)),dts=[...pts].sort((a,b)=>a-b),end=dts[dts.length-1]+ticks(chunks[chunks.length-1].dur),shift=pts.map((p,i)=>p-dts[i]);
    const deltas=runs(dts.map((d,i)=>(i+1<dts.length?dts[i+1]:end)-d)),keys=chunks.flatMap((c,i)=>c.key?[i+1]:[]),c=color||{};
    const colr=box('colr',str('nclx'),u16(PRIM[c.primaries]||1),u16(TRC[c.transfer]||1),u16(MTX[c.matrix]??1),u8(c.fullRange?128:0));
    const avc1=box('avc1',zero(6),u16(1),zero(16),u16(width),u16(height),u32(0x480000),u32(0x480000),u32(0),u16(1),zero(32),u16(24),u16(0xffff),box('avcC',avcC),colr,box('pasp',u32(1),u32(1)));
    const stbl=offset=>box('stbl',full('stsd',0,0,u32(1),avc1),full('stts',0,0,u32(deltas.length),table(deltas.flat())),
      ...(shift.some(Boolean)?[(r=>full('ctts',1,0,u32(r.length),table(r.flat())))(runs(shift))]:[]),full('stss',0,0,u32(keys.length),table(keys)),
      full('stsc',0,0,u32(1),u32(1),u32(chunks.length),u32(1)),full('stsz',0,0,u32(0),u32(chunks.length),table(chunks.map(x=>x.data.length))),full('stco',0,0,u32(1),u32(offset)));
    const moov=offset=>box('moov',full('mvhd',0,0,zero(8),u32(SCALE),u32(end),u32(65536),u16(256),zero(10),MATRIX,zero(24),u32(2)),
      box('trak',full('tkhd',0,3,zero(8),u32(1),zero(4),u32(end),zero(8),zero(8),MATRIX,u32(width*65536),u32(height*65536)),
        box('mdia',full('mdhd',0,0,zero(8),u32(SCALE),u32(end),u16(0x55c4),zero(2)),full('hdlr',0,0,zero(4),str('vide'),zero(12),str('Video'),[0]),
          box('minf',full('vmhd',0,1,zero(8)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl(offset)))));
    const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41')),head=ftyp.length+moov(0).length,size=chunks.reduce((n,x)=>n+x.data.length,0);
    return join([ftyp,moov(head+8),u32(size+8),str('mdat'),...chunks.map(x=>x.data)]);
  }
  return {mp4};
});
