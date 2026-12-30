import test from 'node:test';
import assert from 'node:assert/strict';
import {reveal} from '../engine.mjs';
test('Un premio confirmado es independiente de la carta',()=>{
 const prize={es:'Café gratis',en:'Free coffee'},r={id:'a',restaurantId:'R',prize,authorized:true};
 const dish={id:'d',price:'12 €',image:'https://example.invalid/x',allergens:['milk']};
 for(const receipt of [null,{}, {...r,id:''},{...r,revoked:true},{...r,authorized:false},{...r,restaurantId:'B'}])
   assert.equal(reveal(receipt,'R').state,'invalid');
 assert.equal(reveal({...r,prize:null},'R').state,'empty');
 assert.equal(reveal(r,'R').state,'won');
 assert.equal(reveal({...r,prize:{...prize,dishId:'d'}},'R',null).state,'won');
 for(const menu of [[],[dish],[{...dish,id:'other'},dish],[{...dish,available:false}]]){
   const value=reveal({...r,prize:{...prize,dishId:'d'}},'R',menu);
   assert.equal(value.state,'won');assert.equal(value.prize.price,undefined);
   assert.equal(value.unavailable,menu[0]?.available===false);
   if(menu.length)assert.deepEqual(value.allergens,['milk']);
 }
});
