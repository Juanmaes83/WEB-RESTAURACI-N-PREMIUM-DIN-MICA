/* Revisa la lista de módulos por local ANTES de ponerla en Vercel. Solo lee lo que se le pasa: no toca nada.
   node scripts/encendido-revisar.mjs "<id del local>:caja,bol;<id de otro>:sala"     Ver docs/ENCENDIDO-POR-LOCAL.md */
import {readModules} from '../server/encendido.mjs';
const {on,problems}=readModules(process.argv[2]);
if(!on.size)console.log('No enciende nada.');
for(const [id,set] of on)console.log(`${id}: ${[...set].join(', ')}`);
for(const p of problems)console.log('Se ignora: '+p);
process.exitCode=problems.length?1:0;
