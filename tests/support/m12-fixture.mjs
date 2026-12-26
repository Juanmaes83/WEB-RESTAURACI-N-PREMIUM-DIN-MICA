/* M12 · carta publicada ficticia para las pruebas de «Probar respuestas». Datos inventados. */
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const projectModel=require('../../project-model.js');

export const R='4b62fea3-26d2-4e49-baaf-cfbb987b692f';
export const OWNER='dueno-ficticio';
export const BASE='https://web.invalid';
const WEEK={mon:[],tue:[['13:00','16:00'],['20:00','23:30']],wed:[['13:00','16:00']],thu:[['13:00','16:00']],
  fri:[['20:00','01:00']],sat:[['13:00','16:30'],['20:00','00:30']],sun:[['13:00','16:00']]};
export const CONFIG={brand:{name:'MAREA ficticia'},
  atmosphere:{title:'La cena se queda.',caption:'Terraza sobre el muelle',body:'Luz baja y brisa de mar.'},
  visit:{address:'Muelle Ficticio 1 · Alicante',service:'13:00 — 16:00',contact:'hola@marea.invalid',bookingUrl:'https://reservas.invalid/marea'},
  dishes:[
    {id:'arroz',name:'Arroz a banda',short:'Arroz de lonja con alioli.',price:'18 €',allergens:'Pescado · Crustáceos'},
    {id:'tarta',name:'Tarta de queso',price:'7 €',allergens:['Lácteos','Gluten']},
    {id:'croquetas',name:'Croquetas caseras',short:'De jamón.'},
    {id:'oculto',name:'Paella de prueba retirada',price:'9 €',enabled:false}],
  modules:{storefront:{locations:[{id:'local-a',name:'MAREA Puerto',address:'Muelle Ficticio 1',timezone:'Europe/Madrid',hours:WEEK,
    exceptions:[{date:'2026-12-25',closed:true}],delivery:{enabled:true,postcodes:['03001'],feeMinor:299}}]}}};
export const SNAPSHOT=projectModel.normalize({config:CONFIG});
/* rpc ficticia: solo quotes_context, con la carta publicada (versión 3) o sin publicar */
export const fakeRpc=({published=true}={})=>async(name,args)=>{
  if(name!=='quotes_context')throw Error('RPC inesperada: '+name);
  if(args?.p_restaurant!==R)return {};
  return published?{publication:{version:3,snapshot:SNAPSHOT}}:{publication:null};
};
