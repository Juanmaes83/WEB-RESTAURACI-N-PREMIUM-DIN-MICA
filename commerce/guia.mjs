/* F36 · Guía de servicio para el equipo (1/1/2027): las reglas, sin red ni pantalla. Ver docs/GUIA-DE-SERVICIO.md */
export const TOPES={sirve:240,cuenta:400,ojo:160},CAMPOS=Object.keys(TOPES);
export const DISH=/^[^\u0000-\u001f\u007f]{1,160}$/;
const limpio=v=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
/* {sirve,cuenta,ojo} limpios; null si algo no es texto o se pasa de largo. Los tres vacíos valen: es quitar la ficha */
export function ficha(b){const o={};for(const k of CAMPOS){if(b?.[k]!=null&&typeof b[k]!=='string')return null;const s=limpio(b?.[k]);if([...s].length>TOPES[k])return null;o[k]=s}return o}
export const escrita=f=>!!f&&CAMPOS.some(k=>f[k]);
