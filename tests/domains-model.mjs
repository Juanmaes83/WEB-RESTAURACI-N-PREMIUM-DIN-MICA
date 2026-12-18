import assert from 'node:assert/strict';
import {sandbox} from '../server/domains/sandbox.mjs';
for(const step of ['payment','register','dns','attach','ssl']){
 const s=sandbox({failOnceAt:step});
 for(const host of ['premium.es','ocupado.com','www.ejemplo.es','https://sitio.es','xn--a.es','a-.com','a.eu','a.es/'])assert.throws(()=>s.begin(host));
 assert.deepEqual(s.quote(' DEMO.ES '),{host:'demo.es',status:'free',annualCents:2500,monthlyCents:1500,currency:'EUR'});
 assert.equal(s.quote('demo.com').annualCents,2500);
 const id=s.begin('demo.es');
 assert.throws(()=>s.begin('DEMO.ES'));
 assert.throws(()=>s.advance('inexistente'));
 assert.equal(s.advance(id).failed,step);
 const result=s.advance(id);
 assert.deepEqual(result.steps,['payment','register','dns','attach','ssl']);
 assert.deepEqual(s.advance(id),result);
}
console.log('PASS cinco fallos simulados, recuperación y repetición sin duplicados');
import {checkDonDominio,checkVercel} from '../server/domains/contracts.mjs';
const host='demo.es';
const data={name:host,punycode:host,tld:'es',available:true,premium:false};
const reply={action:'domain/check',success:true,errorCode:0,responseData:{domains:[data]}};
assert.equal(checkDonDominio(host,reply),'free');
for(const patch of [{success:false},{errorCode:1},{action:'domain/create'},{responseData:{domains:[data,data]}},{responseData:null}]){
 assert.equal(checkDonDominio(host,{...reply,...patch}),'unknown');
}
for(const patch of [{name:'otro.es'},{premium:undefined},{available:'true'},{punycode:'otro.es'},{tld:'com'}]){
 assert.equal(checkDonDominio(host,{...reply,responseData:{domains:[{...data,...patch}]}}),'unknown');
}
const attached={name:host,projectId:'p1',verified:true};
assert.equal(checkVercel(host,'p1',attached),'verified');
assert.equal(checkVercel(host,'p1',{...attached,verified:false}),'verification-required');
for(const patch of [{verified:'false'},{projectId:'p2'},{name:'otro.es'},{error:{}}]){
 assert.equal(checkVercel(host,'p1',{...attached,...patch}),'unknown');
}
console.log('PASS contratos simulados, dominio, proyecto, premium y verificación pendiente');
