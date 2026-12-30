import test from 'node:test';
import assert from 'node:assert/strict';
import {spaces} from '../engine.mjs';
test('Solo pistas de la casa',()=>{
 const a={es:'x',en:'x',track:'terraza'};
 assert.deepEqual(spaces([a,{...a,track:'https://example.invalid'}]),[a]);
});
