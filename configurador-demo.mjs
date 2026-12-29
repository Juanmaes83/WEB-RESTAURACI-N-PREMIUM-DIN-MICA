/* M13 · plantilla de demostración (datos ficticios). Un local copia una plantilla así y la adapta en Studio;
   no se construye un configurador distinto por local. Precios en céntimos. */
export const PASTA_DEMO={
  id:'monta-tu-pasta',revision:1,name:'Monta tu pasta',baseMinor:900,
  steps:[
    {id:'base',label:'Pasta',min:1,max:1,options:[
      {id:'espagueti',label:'Espaguetis',deltaMinor:0,allergens:['gluten'],confirmed:true},
      {id:'rigatoni',label:'Rigatoni',deltaMinor:50,allergens:['gluten'],confirmed:true},
      {id:'sin-gluten',label:'Pasta sin gluten',deltaMinor:150,allergens:[],confirmed:true,excludes:['carbonara']}]},
    {id:'salsa',label:'Salsa',min:1,max:1,options:[
      {id:'tomate',label:'Tomate y albahaca',deltaMinor:0,allergens:[],confirmed:true},
      {id:'carbonara',label:'Carbonara',deltaMinor:200,allergens:['huevos','lacteos'],confirmed:true},
      {id:'pesto',label:'Pesto de la casa',deltaMinor:150,allergens:['frutos-secos','lacteos'],confirmed:false}]},
    {id:'extras',label:'Extras',min:0,max:3,options:[
      {id:'albahaca',label:'Albahaca fresca',deltaMinor:100,allergens:[],confirmed:true},
      {id:'parmesano',label:'Parmesano',deltaMinor:150,allergens:['lacteos'],confirmed:true},
      {id:'guindilla',label:'Guindilla',deltaMinor:50,allergens:[],confirmed:true},
      {id:'bacon',label:'Panceta',deltaMinor:200,allergens:[],confirmed:true}]}
  ],
  suggestion:{id:'limonada',label:'Limonada de la casa',deltaMinor:250,allergens:[],confirmed:true}
};

/* Monta tu bol (28/12): la misma plantilla, con `manos:true`. Precios y alérgenos inventados.
   «Kimchi de la casa» no tiene foto a propósito, y el atún está agotado: así se ve qué pasa en los dos casos. */
const o=(id,label,deltaMinor=0,allergens=[],mas={})=>({id,label,deltaMinor,allergens,confirmed:true,...mas});
export const BOL_DEMO={
  id:'monta-tu-bol',revision:1,name:'Monta tu bol',baseMinor:1090,manos:true,
  steps:[
    {id:'base',label:'Base',min:1,max:1,options:[o('arroz','Arroz de sushi'),o('integral','Arroz integral'),o('quinoa','Quinoa',80),o('mezclum','Mezclum de hojas')]},
    {id:'proteina',label:'Proteína',min:1,max:2,options:[o('salmon','Salmón',250,['pescado']),o('atun','Atún',300,['pescado'],{soldOut:true}),o('pollo','Pollo a la plancha',180),o('langostinos','Langostinos',280,['crustaceos']),o('tofu','Tofu dorado',150,['soja'])]},
    {id:'frescos',label:'Frescos',min:0,max:4,options:[o('aguacate','Aguacate',120),o('edamame','Edamame',60,['soja']),o('mango','Mango',60),o('pepino','Pepino'),o('zanahoria','Zanahoria'),o('rabano','Rábano'),o('maiz','Maíz'),o('cebolla','Cebolla morada'),o('wakame','Wakame',80,['sesamo']),o('tomate','Tomate cherry'),o('kimchi','Kimchi de la casa',90,[],{confirmed:false})]},
    {id:'salsa',label:'Salsa',min:0,max:1,options:[o('soja','Soja',0,['soja','gluten']),o('mayo','Mayonesa picante',50,['huevos','mostaza']),o('sesamo-tostado','Sésamo tostado',50,['sesamo']),o('aguacate-lima','Aguacate y lima',50)]},
    {id:'encima',label:'Por encima',min:0,max:2,options:[o('sesamo','Sésamo',0,['sesamo']),o('cebollino','Cebollino'),o('nori','Nori'),o('crujiente','Cebolla crujiente',40,['gluten'])]}
  ],
  suggestion:{id:'te',label:'Té verde frío',deltaMinor:250,allergens:[],confirmed:true}
};
