import {laboratorio} from '../../comun/tests/lab.mjs';
export const server=laboratorio(import.meta.url,4182,['labs/paisajes-sonoros/engine.mjs','labs/paisajes-sonoros/player.mjs',...['terraza','sobremesa','barra-llena'].map(s=>'assets/biblioteca/musica-casa/'+s+'.mp3')]);
