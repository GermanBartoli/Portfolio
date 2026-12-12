import test from 'node:test';
import assert from 'node:assert/strict';
import { unstable_dev } from 'wrangler';

test('el Worker conserva el documento y retira los marcos antes de responder', async t => {
  const worker = await unstable_dev('tests/fixtures/readme-worker.mjs', {
    local: true, port: 0, logLevel: 'error', experimental: { disableExperimentalWarning: true },
  });
  t.after(() => worker.stop());
  for (const proyecto of ['obs-recording-beep', 'google-fotos-mcp']) {
    const respuesta = await worker.fetch('/api/readme/' + proyecto);
    assert.equal(respuesta.status, 200);
    assert.equal((await respuesta.json()).html, '<h2>Guía</h2><p>Fin</p>');
  }
});
