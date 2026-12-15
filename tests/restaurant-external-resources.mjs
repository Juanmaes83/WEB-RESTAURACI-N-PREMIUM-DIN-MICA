import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

// Only entry-point resources and default media. Dynamic requests require a browser trace.
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const html=await read('index.html');
const config=await read('class4-config.js');
const seen=new Set();
for(const [,tag,attrs] of html.matchAll(/<(script|link|img|video|source|iframe)\b([^>]*)>/gi)){
  for(const [,value] of attrs.matchAll(/\b(?:src|href|poster)\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/gi)){
    const resource=new URL(value,'https://example.test');
    assert.equal(resource.protocol,'https:');
    seen.add(resource.hostname);
  }
}
for(const [value] of config.matchAll(/https?:\/\/[^'"\s]+/g)){
  if(value==='https://…') continue; // placeholder del editor
  const resource=new URL(value);
  assert.equal(resource.protocol,'https:');
  seen.add(resource.hostname);
}
const known=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com','d8j0ntlcm91z4.cloudfront.net'];
console.log('Recursos y medios predeterminados:',[...seen].sort());
assert.deepEqual([...seen].filter(host=>!known.includes(host)),[],'Revisar el nuevo proveedor en docs/PRIVACIDAD-04.md');
const policy=html.indexOf('<meta name="referrer" content="no-referrer"');
assert.ok(policy>=0 && policy<html.search(/<(?:link|script|img)\b/i),'La política debe preceder a los recursos');
console.log('PASS inventario estático y política de referencia');
