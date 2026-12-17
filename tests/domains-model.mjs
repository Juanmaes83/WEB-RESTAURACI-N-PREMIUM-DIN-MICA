import assert from 'node:assert/strict';
import {sandbox} from '../server/domains/sandbox.mjs';
for(const step of ['payment','register','dns','attach','ssl']){
 const s=sandbox({failOnceAt:step});
 for(const host of ['premium.es','ocupado.com','www.ejemplo.es','https://sitio.es','xn--a.es','a-.com','a.eu','a.es/'])assert.throws(()=>s.begin(host));
 assert.deepEqual(s.quote(' DEMO.ES '),{host:'demo.es',status:'free',annualCents:2500,monthlyCents:1500,currency:'EUR'});
 assert.equal(s.quote('demo.com').annualCents,2800);
 const id=s.begin('demo.es');
 assert.throws(()=>s.begin('DEMO.ES'));
 assert.throws(()=>s.advance('inexistente'));
 assert.equal(s.advance(id).failed,step);
 const result=s.advance(id);
 assert.deepEqual(result.steps,['payment','register','dns','attach','ssl']);
 assert.deepEqual(s.advance(id),result);
}
console.log('PASS cinco fallos simulados, recuperación y repetición sin duplicados');
