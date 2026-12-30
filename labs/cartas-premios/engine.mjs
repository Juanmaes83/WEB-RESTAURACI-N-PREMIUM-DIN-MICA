export function reveal(receipt,restaurantId,menu){
  if(!restaurantId||receipt?.restaurantId!==restaurantId||receipt.authorized!==true||
    typeof receipt.id!=='string'||!receipt.id.trim()||receipt.revoked)return null;
  return menu.find(d=>d.id===receipt.dishId&&d.available!==false)??null;
}
