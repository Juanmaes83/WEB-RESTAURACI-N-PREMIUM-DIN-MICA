export const tracks=['terraza','sobremesa','barra-llena'];
export function spaces(places){
 return (places??[]).filter(p=>p?.es&&p.en&&tracks.includes(p.track));
}
