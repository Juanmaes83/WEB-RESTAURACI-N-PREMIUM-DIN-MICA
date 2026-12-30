// Tres modos con cuentas ficticias. Se apoya en las invitaciones de AR14 para los pesos.
import {randomUUID} from 'node:crypto';
import {prepararReferidos} from './acciones-referidos.mjs';
export const preguntas=[
  {texto:'¿Qué lleva el alioli de la casa?',opciones:['Ajo y aceite','Solo mayonesa'],correcta:0},
  {texto:'¿Cuándo hay arroz al horno?',opciones:['Los lunes','Los jueves','Nunca'],correcta:1},
  {texto:'¿De dónde es la naranja?',opciones:['Valencia','Marte'],correcta:0}];
export const cuestionario={modo:'cuestionario',minimo:2,preguntas};
export const ruleta=(cambios={})=>({modo:'ruleta',jugadas:10,premios:[{nombre:'Postre',unidades:2},{nombre:'Café',unidades:3}],...cambios});
export async function prepararJuego(env){
  const base=await prepararReferidos(env),{http,R1}=env;
  return {...base,
    crear:(juego,cambios={})=>base.crear({referidos:undefined,juego,...cambios}),
    entrar:(a,quien,extra={},clave=randomUUID())=>http({action:'acciones-participar',restaurantId:R1,slug:a.slug,version:a.revision,aceptaBases:true,clave,origen:{source:'web',content:'qr'},...extra},quien),
    jugar:(a,quien,paso='jugar',extra={})=>http({action:'acciones-jugar',restaurantId:R1,slug:a.slug,paso,...extra},quien)};
}
