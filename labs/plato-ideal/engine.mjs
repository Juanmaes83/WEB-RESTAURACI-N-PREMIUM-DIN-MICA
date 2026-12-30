// Adaptación del filtro de Sumiller. El orden editorial resuelve empates.
export function match(menu,tags){
  return menu.find(d=>d.available!==false&&tags.every(t=>t==='any'||d.tags?.includes(t)))??null;
}
