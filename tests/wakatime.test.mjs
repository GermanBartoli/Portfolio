import test from 'node:test';
import assert from 'node:assert/strict';
import { consultarWakaTime } from '../src/scripts/wakatime.ts';

const datos = { total: 7200, average: 3600, days: [], groups: [], updatedAt: '2026-12-20T23:00:00Z' };

test('WakaTime se recupera en la tercera consulta y deja de reintentar', async (t) => {
  const demoras = [];
  t.mock.method(globalThis, 'setTimeout', (resolver, ms) => { demoras.push(ms); queueMicrotask(resolver); });
  const avisar = t.mock.fn();
  let consultas = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    consultas++;
    if (consultas === 1) throw new TypeError('Sin conexión');
    if (consultas === 2) return new Response(null, { status: 503 });
    return Response.json(datos);
  });
  assert.deepEqual(await consultarWakaTime(new AbortController().signal, avisar), datos);
  assert.equal(consultas, 3);
  assert.deepEqual(demoras, [2000, 4000]);
  assert.deepEqual(avisar.mock.calls.map(llamada => llamada.arguments), [[1, 3], [2, 3]]);
});

test('WakaTime limita los reintentos a tres ante respuestas incompletas', async (t) => {
  const demoras = [];
  t.mock.method(globalThis, 'setTimeout', (resolver, ms) => { demoras.push(ms); queueMicrotask(resolver); });
  const consultar = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  await assert.rejects(consultarWakaTime(new AbortController().signal, () => {}), /incompleta/);
  assert.equal(consultar.mock.callCount(), 4);
  assert.deepEqual(demoras, [2000, 4000, 8000]);
});

test('salir de la página cancela la espera de WakaTime sin hacer otra consulta', async (t) => {
  const controlador = new AbortController();
  const consultar = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  const carga = consultarWakaTime(controlador.signal, () => queueMicrotask(() => controlador.abort()));
  await assert.rejects(carga, { name: 'AbortError' });
  assert.equal(consultar.mock.callCount(), 1);
});
