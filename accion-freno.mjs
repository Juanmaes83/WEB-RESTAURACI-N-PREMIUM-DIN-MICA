// C40 · Lo que lee quien va demasiado deprisa. Lo que había escrito sigue en su sitio.
export function calma(r){
  if(r?.reason!=='freno')return null;
  const m=Math.max(1,Math.ceil((Number(r.espera)||60)/60));
  return [`Hay demasiados intentos seguidos. Espera ${m===1?'un minuto':m+' minutos'} y vuelve a probar. No has perdido nada.`,
    `Too many tries in a row. Wait ${m===1?'a minute':m+' minutes'} and try again. Nothing was lost.`];
}
