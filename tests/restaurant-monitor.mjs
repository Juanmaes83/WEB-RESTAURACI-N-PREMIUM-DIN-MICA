import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { inspectPreview } from '../scripts/restaurant-monitor.mjs';

const alerts = [];
const notify = async message => alerts.push(message);
let status = 200, body = 'Carta aprobada';
const server = createServer((_, res) => res.writeHead(status).end(body));
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const probe = () => inspectPreview('http://127.0.0.1:' + server.address().port, 'Carta aprobada', notify);
  assert.equal(await probe(), true);
  status = 503;
  assert.equal(await probe(), false);
  status = 200;
  body = 'Acceso';
  assert.equal(await probe(), false);
  body = 'Carta aprobada';
  assert.equal(await probe(), true);
  assert.deepEqual(alerts, ['Restauración · Preview · HTTP 503','Restauración · Preview · contenido inesperado']);
} finally {
  server.close();
}
assert.equal(await inspectPreview('', 'x', notify, async () => { throw Error(); }), false);
assert.equal(alerts.at(-1), 'Restauración · Preview · sin respuesta');
console.log('OK · caída, contenido, recuperación y desconexión locales');
