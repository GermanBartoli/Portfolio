import test from 'node:test';
import assert from 'node:assert/strict';
import { unstable_dev } from 'wrangler';

test('el Worker conserva el documento y retira los marcos antes de responder', async t => {
  const worker = await unstable_dev('tests/fixtures/readme-worker.mjs', {
    local: true, port: 0, logLevel: 'error', experimental: { disableExperimentalWarning: true },
  });
  t.after(() => worker.stop());
  const respuesta = await worker.fetch('/api/readme/obs-recording-beep');
  assert.equal(respuesta.status, 200);
  assert.equal((await respuesta.json()).html, '<h2>Guía</h2><p>Fin</p>');
});
