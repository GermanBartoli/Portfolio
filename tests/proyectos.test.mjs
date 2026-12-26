import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import sitio from '../public/_worker.js';
import rutas from '../public/_routes.json' with { type: 'json' };
import { projects } from '../src/data/projects.ts';

test('el catálogo excluye Bartoli Jobs y los proyectos del antiguo archivo', () => {
  for (const proyecto of projects) {
    assert.doesNotMatch(proyecto.slug + ' ' + proyecto.title, /bartoli[- ]?jobs/i);
    assert.ok(proyecto.year > 2024, proyecto.title);
  }
  assert.equal(existsSync(new URL('../public/images/bartoli-jobs.png', import.meta.url)), false);
});

test('Cloudflare retira las rutas antiguas sin interceptar proyectos activos', async () => {
  const retiradas = rutas.include.filter(ruta => !ruta.startsWith('/api/'));
  assert.ok(retiradas.includes('/proyectos/bartoli-jobs/*'));
  assert.ok(retiradas.includes('/images/bartoli-jobs.png'));
  for (const ruta of retiradas) {
    const patron = new URLPattern({ pathname: ruta });
    for (const { slug } of projects) {
      assert.equal(patron.test({ pathname: '/proyectos/' + slug + '/' }), false, slug);
    }
    const solicitud = new Request('https://ejemplo.test' + ruta.replace('*', ''));
    assert.equal((await sitio.fetch(solicitud, {})).status, 410, ruta);
  }
});
