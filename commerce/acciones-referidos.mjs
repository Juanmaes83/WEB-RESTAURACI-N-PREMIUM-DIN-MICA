// AR14 · Reglas de las invitaciones. Los topes y los méritos los decide el servidor, nunca el navegador.
export const MAXIMO=3;
export const codigoValido=x=>typeof x==='string'&&/^[0-9A-F]{16}$/.test(x);
export function validarReferidos(x){
  if(x==null)return {};
  return x&&typeof x==='object'&&Number.isInteger(x.maximo)&&x.maximo>=1&&x.maximo<=MAXIMO?{referidos:{maximo:x.maximo}}:null;
}
