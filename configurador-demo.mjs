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
