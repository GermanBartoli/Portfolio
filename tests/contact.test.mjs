import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import sitio from '../public/_worker.js';

test('el formulario envía directamente a FormSubmit', () => {
  const html = readFileSync(new URL('../src/components/Contact.astro', import.meta.url), 'utf8');
  assert.match(html, /<form[^>]+action="https:\/\/formsubmit\.co\//i);
  assert.doesNotMatch(html, /action="\/api\/contact"/);
});

test('la ruta retirada responde sin necesitar D1', async () => {
  for (const method of ['GET', 'POST']) {
    const respuesta = await sitio.fetch(new Request('https://ejemplo.test/api/contact', { method }), {});
    assert.equal(respuesta.status, 410);
    assert.equal((await respuesta.json()).ok, false);
  }
});
