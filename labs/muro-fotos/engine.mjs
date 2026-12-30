export function gallery(photos,restaurantId,origin){
 if(!restaurantId||!Array.isArray(photos))return [];
 return photos.filter(p=>{
   if(p?.restaurantId!==restaurantId||p.status!=='approved'||p.withdrawn||p.deleted||
     ![p.es,p.en,p.image].every(s=>typeof s==='string'&&s.trim()))return false;
   try{
     const u=new URL(p.image,origin);
     return !u.username&&!u.password&&(u.protocol==='https:'||['http:','blob:'].includes(u.protocol)&&u.origin===origin);
   }catch{return false}
 }).sort((a,b)=>(a.order??0)-(b.order??0));
}
