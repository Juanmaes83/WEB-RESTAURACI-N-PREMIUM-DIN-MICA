// AR12 · Fotos de un concurso. Solo JPEG: el navegador convierte y el servidor rehace el archivo sin metadatos.
export const FOTO={bytes:3*1024*1024,lado:2000,minimo:400,titulo:120,horas:720};

export function validarFormato(datos){
  const {formato,popular}=datos;
  if(formato==null||formato==='texto')return popular==null?{}:null;
  if(formato!=='foto')return null;
  if(popular==null)return {formato};
  return Number.isInteger(popular.horas)&&popular.horas>=1&&popular.horas<=FOTO.horas?{formato,popular:{horas:popular.horas}}:null;
}

/* Conserva solo los segmentos necesarios para dibujar. Descarta EXIF, ubicación, XMP, perfiles, miniaturas,
   comentarios y todo lo que siga al final. Comprueba la estructura y el tamaño, pero no decodifica los píxeles. */
export function limpiarJpeg(b){
  if(!(b instanceof Uint8Array)||b.length<128||b.length>FOTO.bytes||b[0]!==0xff||b[1]!==0xd8)return null;
  const partes=[Uint8Array.of(0xff,0xd8)];
  let i=2,ancho=0,alto=0,tablas=false,barridos=0;
  while(i<b.length){
    if(b[i]!==0xff)return null;
    while(b[i]===0xff)i++;                      // Relleno permitido entre segmentos.
    const m=b[i++];
    if(m===0xd9){
      if(!ancho||!barridos)return null;
      partes.push(Uint8Array.of(0xff,0xd9));
      const bytes=new Uint8Array(partes.reduce((n,p)=>n+p.length,0));
      let n=0;
      for(const p of partes){bytes.set(p,n);n+=p.length}
      return {bytes,ancho,alto};
    }
    const largo=b[i]*256+b[i+1];
    if(!(largo>=2)||i+largo>b.length)return null;
    const fin=i+largo;
    let conservar=[0xc4,0xdb,0xdd].includes(m);
    if(m===0xdb)tablas=true;
    if([0xc0,0xc1,0xc2].includes(m)){
      const canales=b[i+7];
      if(ancho||largo!==8+3*canales||b[i+2]!==8||![1,3].includes(canales))return null;
      alto=b[i+3]*256+b[i+4];ancho=b[i+5]*256+b[i+6];
      if(Math.max(ancho,alto)>FOTO.lado||Math.min(ancho,alto)<FOTO.minimo)return null;
      conservar=true;
    }else if(m===0xee&&largo===14&&String.fromCharCode(...b.subarray(i+2,i+7))==='Adobe')conservar=true;   // Indica el color.
    else if(!conservar&&m!==0xda&&!(m>=0xe0&&m<=0xef)&&m!==0xfe)return null;
    if(m===0xda){
      if(!ancho||!tablas||++barridos>100)return null;
      let f=fin;
      // Datos de imagen: 0xFF00 es un byte y 0xFFD0–D7 un reinicio. Cualquier otra marca termina el barrido.
      while(f+1<b.length&&!(b[f]===0xff&&b[f+1]!==0&&b[f+1]!==0xff&&!(b[f+1]>=0xd0&&b[f+1]<=0xd7)))f++;
      if(f+1>=b.length||f-fin<16&&barridos===1)return null;
      partes.push(Uint8Array.of(0xff,m),b.subarray(i,f));
      i=f;
      continue;
    }
    if(conservar)partes.push(Uint8Array.of(0xff,m),b.subarray(i,fin));
    i=fin;
  }
  return null;
}
