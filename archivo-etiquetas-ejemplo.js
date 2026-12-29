/* Bodega INVENTADA para el ensayo del archivo de etiquetas (29/12/2026). Ningún vino ni bodega existe. */
(function(root){
  'use strict';
  const platos=[['gamba','Gamba roja a la sal','Salt-baked red prawn'],['lubina','Lubina a la brasa','Grilled sea bass'],['chuleta','Chuleta de vaca madurada','Aged beef chop'],['arroz','Arroz del senyoret','Peeled-seafood rice'],['tomate','Tomate de la huerta','Garden tomato'],['quesos','Tabla de quesos','Cheese board'],['tarta','Tarta de queso al horno','Baked cheesecake']];
  /* nombre|bodega|tipo|zona|añada|uva|notas|notas en inglés|copa|botella|platos|color de la etiqueta */
  const V=`Punta Areal|Bodega Marea Baja|blanco|Rías Baixas|2024|Albariño|Salino y limón, muy fresco.|Salt and lemon, very fresh.|5 €|24 €|gamba lubina|#dfe8e6
Cuesta Blanca|Hermanos Ledo|blanco|Rueda|2024|Verdejo|Hinojo y hierba recién cortada.|Fennel and freshly cut grass.|4 €|19 €|tomate|#f2ecd2
La Tinaja Vieja|Alfar del Sur|blanco|Montilla-Moriles|2023|Pedro Ximénez|Manzana asada, sin madera.|Baked apple, no oak.|4,50 €|21 €|tomate quesos|#e9d9bd
Bruma de Ulla|Pazo da Xoia|blanco|Rías Baixas|2022|Albariño|Sobre lías, más hondo y cremoso.|On its lees, deeper and creamier.||36 €|lubina|#c9d6cf
Sierra Clara|Casa Olmeda|blanco|Valdeorras|2023|Godello|Pera, piedra mojada.|Pear and wet stone.|6 €|29 €|lubina arroz|#f4efe3
Viña Carrascal Crianza|Bodegas Carrascal|tinto|Rioja|2021|Tempranillo|Fruta negra y madera fina.|Dark fruit and fine oak.|6 €|28 €|chuleta|#7c1f2b
Terres de Pissarra|Celler del Puig Negre|tinto|Priorat|2020|Garnacha y Cariñena|Pizarra, mora y monte bajo.|Slate, blackberry and wild herbs.||46 €|chuleta|#2b2a2e
Ladera del Sil|Adega Penedo|tinto|Ribeira Sacra|2023|Mencía|Frambuesa y violetas, ligero.|Raspberry and violets, light.|5 €|26 €|lubina|#e4dccb
El Tejar Alto|Bodega El Tejar|tinto|Ribera del Duero|2020|Tinto fino|Cereza madura y cacao.|Ripe cherry and cocoa.|7 €|34 €|chuleta quesos|#efe6d3
Noche de Yecla|Viñas de la Umbría|tinto|Yecla|2022|Monastrell|Sol, ciruela y pimienta.|Sunshine, plum and pepper.|4 €|18 €|chuleta|#34405e
Pago del Herrero|Casa del Herrero|tinto|Rioja|2016|Tempranillo y Graciano|Cuero, tabaco y fruta en licor.|Leather, tobacco and preserved fruit.||72 €|chuleta|#d9c39a
Los Cantos|Bodega Valdehierro|tinto|Toro|2021|Tinta de Toro|Potente, con tanino dulce.|Powerful, with sweet tannins.|5,50 €|27 €|chuleta|#a64b2a
Garnacha de Altura|Cumbres de Gredos|tinto|Sierra de Gredos|2022|Garnacha|Fresa silvestre y granito.|Wild strawberry and granite.|6,50 €|32 €|arroz|#e8e2da
Barro y Viento|Alfar del Sur|tinto|Manchuela|2023|Bobal|Criado en tinaja, jugoso.|Raised in clay, juicy.|4,50 €|20 €|arroz|#c0714a
Rosa de Tudela|Bodega Tres Puentes|rosado|Navarra|2024|Garnacha|Fresa fresca, muy seco.|Fresh strawberry, bone dry.|4,50 €|21 €|arroz|#e9b9ae
Clarete de la Abuela|Hermanos Ledo|rosado|Cigales|2023|Tempranillo|Tradicional, con cuerpo.|Old style, with body.|4 €|17 €|arroz tomate|#f0d3c4
Brut Nature Can Serral|Can Serral|espumoso|Cava|2021|Xarel·lo|Burbuja fina y pan tostado.|Fine bubbles and toast.|6 €|30 €|gamba|#efe9dc
Gran Reserva Serral|Can Serral|espumoso|Cava|2016|Xarel·lo y Macabeo|Avellana y manzana asada.|Hazelnut and baked apple.||58 €|gamba quesos|#1f3a34
Fino La Azotea|Bodega La Azotea|generoso|Jerez||Palomino|Almendra y flor.|Almond and flor.|4 €|18 €|gamba quesos|#f3e6b8
Oloroso Contraluz|Bodega La Azotea|generoso|Jerez||Palomino|Nuez, naranja y madera vieja.|Walnut, orange and old wood.|6 €|38 €|chuleta quesos|#5a3418
Moscatel de la Marina|Viñas de la Umbría|dulce|Alicante|2022|Moscatel|Miel, azahar y piel de naranja.|Honey, orange blossom and peel.|5 €|22 €|tarta|#eac46d
Pasas al Sol|Alfar del Sur|dulce|Montilla-Moriles|2019|Pedro Ximénez|Higo, café y dátil.|Fig, coffee and date.|6 €|34 €|tarta quesos|#3a2118`.split('\n').map(l=>l.split('|'));
  const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
  root.RestaurantArchivoEjemplo=Object.freeze({proyecto(lang='es',n=V.length){const en=lang==='en';return {dishes:platos.map(([id,a,b])=>({id,name:en?b:a})),modules:{cellar:{enabled:true,wines:Array.from({length:Math.max(1,Math.min(300,n))},(_,i)=>{const w=V[i%V.length],k=Math.floor(i/V.length),x=k?' '+['Reserva','Selección','Viejas Cepas','Parcela','Magnum'][(k-1)%5]+(k>5?' '+Math.ceil(k/5):''):'';return {id:slug(w[0]+x),name:w[0]+x,winery:w[1],type:w[2],do:w[3],vintage:w[4],grape:w[5],notes:w[en?7:6],glass:w[8],bottle:w[9],dishes:w[10].split(' '),label:{color:w[11]}}})}}}}});
})(window);
