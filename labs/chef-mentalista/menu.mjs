// Las imágenes ya están versionadas en Food Studio. No se copian al laboratorio.
export const dishes = [
  ['asiatico/ramen-tonkotsu','Ramen','Ramen'],
  ['brunch/tortitas','Tortitas','Pancakes'],
  ['tapas/croquetas-jamon','Croquetas','Croquettes'],
  ['ensaladas/burrata-tomate','Burrata','Burrata'],
  ['postres/tarta-queso','Tarta de queso','Cheesecake'],
  ['asiatico-compartir/gyozas','Gyozas','Gyoza'],
  ['carnes/chuleton-brasa','Chuletón','Rib steak'],
  ['pescados/ceviche','Ceviche','Ceviche'],
  ['brunch/croissant','Cruasán','Croissant'],
  ['arabe-turca/falafel','Falafel','Falafel'],
  ['postres/coulant','Coulant','Lava cake'],
  ['tapas/calamares-romana','Calamares','Calamari'],
  ['brunch/huevos-benedict','Huevos benedictinos','Eggs Benedict'],
  ['ensaladas/salmorejo','Salmorejo','Salmorejo'],
  ['heladeria/cucurucho-fresa-pistacho','Helado','Ice cream'],
  ['arabe-turca/hummus','Hummus','Hummus'],
  ['tapas/queso-manchego','Manchego','Manchego'],
  ['asiatico/mochi','Mochi','Mochi'],
  ['carnes/cordero-horno','Cordero','Lamb'],
  ['postres/flan','Flan','Crème caramel'],
  ['asiatico-compartir/edamame','Edamame','Edamame']
].map(([path,es,en])=>({id:path.split('/')[1],es,en,
  image:new URL('../../assets/biblioteca/'+path+'.webp',import.meta.url).href}));

