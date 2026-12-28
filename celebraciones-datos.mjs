/* Menús de grupo de EJEMPLO, con la misma forma que las plantillas de M13. Precios en céntimos y alérgenos ficticios. */
const o=(id,label,deltaMinor=0,allergens=[],x={})=>({id,label,deltaMinor,allergens,confirmed:true,...x});
export const PARTY_MENU=[
  {id:'menu-celebracion',revision:1,name:'Menú de celebración',baseMinor:4200,steps:[
    {id:'entrantes',label:'Al centro',min:3,max:3,options:[o('jamon','Jamón ibérico y pan con tomate',350,['gluten']),o('croquetas','Croquetas de puchero',0,['gluten','lacteos','huevos']),o('gambas','Gambas al ajillo',250,['crustaceos']),o('ensalada','Ensalada de tomate y ventresca',0,['pescado']),o('alcachofas','Alcachofas fritas')]},
    {id:'principal',label:'Plato principal',min:1,max:1,options:[o('arroz','Paella de marisco',0,['crustaceos','moluscos','pescado']),o('merluza','Merluza en salsa verde',300,['pescado','moluscos','gluten']),o('carrillera','Carrillera al vino tinto',200,['sulfitos']),o('chuleta','Chuleta a la brasa',900)]},
    {id:'postre',label:'Postre',min:1,max:1,options:[o('tarta','Tarta de queso',0,['lacteos','huevos','gluten']),o('fruta','Fruta de temporada'),o('milhojas','Milhojas de crema',150,['gluten','lacteos','huevos'])]},
    {id:'bebida',label:'Para beber',min:1,max:1,options:[o('casa','Vino de la casa, agua y café',0,['sulfitos']),o('cava','Lo mismo, con brindis de cava',400,['sulfitos']),o('sin','Sin alcohol: limonada, agua y café')]}]},
  {id:'menu-picoteo',revision:1,name:'Cóctel de pie',baseMinor:3100,steps:[
    {id:'frio',label:'Bocados fríos',min:2,max:3,options:[o('tosta','Tosta de anchoa',0,['gluten','pescado']),o('gilda','Gildas',0,['pescado','sulfitos']),o('ceviche','Ceviche de lubina',250,['pescado']),o('queso','Queso curado y membrillo',150,['lacteos'])]},
    {id:'caliente',label:'Bocados calientes',min:2,max:3,options:[o('mini','Mini hamburguesas',200,['gluten','lacteos']),o('tortilla','Tortilla de patatas',0,['huevos']),o('croqueta','Croquetas',0,['gluten','lacteos','huevos'])]},
    {id:'barra',label:'Barra',min:1,max:1,options:[o('dos','Dos horas de barra',0,['sulfitos']),o('tres','Tres horas de barra',600,['sulfitos'])]}]}
];
