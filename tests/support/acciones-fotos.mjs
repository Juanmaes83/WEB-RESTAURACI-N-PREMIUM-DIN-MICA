// Almacén en memoria y JPEG ficticios. Ninguna foto real ni servicio externo.
const seg=(m,...datos)=>[0xff,m,(datos.length+2)>>8,(datos.length+2)&255,...datos];
const texto=s=>[...Buffer.from(s)];
// Estructura JPEG mínima, sin dibujo útil. Las pruebas de navegador usan archivos completos.
export function jpegFicticio({ancho=800,alto=600,marca=1,cola='',extra=[]}={}){
  return Uint8Array.from([0xff,0xd8,...seg(0xe0,...texto('JFIF\0'),1,1,0,0,1,0,1,0,0),
    ...seg(0xe1,...texto('Exif\0\0GPS 40.4168,-3.7038')),...seg(0xfe,...texto('nombre del autor')),...extra,
    ...seg(0xdb,0,...Array(64).fill(1)),...seg(0xc0,8,alto>>8,alto&255,ancho>>8,ancho&255,1,1,0x11,0),
    ...seg(0xc4,0,...Array(16).fill(0),0),...seg(0xda,1,1,0,0,63,0),...Array(40).fill(marca),0xff,0,0xff,0xd0,marca,0xff,0xd9,...texto(cola)]);
}
export function almacenPrueba(base='https://almacen.invalid'){
  const archivos=new Map(),a={archivos,fallar:false,
    async subir(ruta){return base+'/subir/'+ruta},
    async firmar(rutas){return Object.fromEntries(rutas.filter(r=>archivos.has(r)).map(r=>[r,base+'/ver/'+Buffer.from(r).toString('base64url')]))},
    async leer(ruta){return archivos.get(ruta)||null},
    async guardar(ruta,b){archivos.set(ruta,b)},
    async borrar(rutas){if(a.fallar)throw Error('almacen');for(const r of rutas)archivos.delete(r)},
    recibir(url,b){archivos.set(url.slice((base+'/subir/').length),b)},
    ver:url=>archivos.get(Buffer.from(url.slice((base+'/ver/').length),'base64url').toString())};
  return a;
}
