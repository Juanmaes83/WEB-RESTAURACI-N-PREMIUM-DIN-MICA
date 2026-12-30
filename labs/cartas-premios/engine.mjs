import {foto} from '../comun/conexion.mjs';
export function reveal(receipt,restaurantId,menu=[]){
 const invalid={state:'invalid'};
 if(!restaurantId||receipt?.restaurantId!==restaurantId||receipt.authorized!==true||
    typeof receipt.id!=='string'||!receipt.id.trim()||receipt.revoked)return invalid;
 const {prize}=receipt;
 if(prize===null)return {state:'empty'};
 if(![prize?.es,prize?.en].every(v=>typeof v==='string'&&v.trim()))return invalid;
 const dish=prize.dishId&&Array.isArray(menu)&&menu.find(d=>d?.id===prize.dishId);
 return {state:'won',prize:{...prize,image:foto(prize.image)||foto(dish?.image)||null},
   unavailable:dish?.available===false,allergens:Array.isArray(dish?.allergens)?dish.allergens:null};
}
