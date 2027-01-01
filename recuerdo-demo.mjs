/* F30 · datos FICTICIOS para el ensayo (recuerdo-ensayo.html): los platos son los de la guía de ensayo.   ?caso=error · vacio · largo */
import {demoCall as guia} from './guia-demo.mjs';
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),g=guia(new URLSearchParams(caso==='largo'?'caso=largo':''));let corta=caso==='error'?1:0;
  return async()=>{if(corta-->0)throw Error('red');const d=await g({action:'guia'});
    return {ok:true,marca:{name:caso==='largo'?'Casa de comidas La Esternocleidomastoidea':'Casa Ficticia',accent:'#c98a3b',ink:'#17120d',paper:'#f7f3ea',font:'Playfair Display',tone:'oscuro',logo:null},platos:caso==='vacio'?[]:d.platos.map(({id,name,sec,short,foto,en})=>({id,name,sec,short,foto:id==='tortilla'?'':foto,orienta:!!foto,en}))}};
}
