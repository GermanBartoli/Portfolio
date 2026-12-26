import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import sitio from '../public/_worker.js';
import rutas from '../public/_routes.json' with { type: 'json' };
import { projects, archivo, proyectosActivos } from '../src/data/projects.ts';

test('el catálogo excluye Bartoli Jobs y su captura', () => {
  for (const proyecto of projects) {
    assert.doesNotMatch(proyecto.slug + ' ' + proyecto.title, /bartoli[- ]?jobs/i);
  }
  assert.equal(existsSync(new URL('../public/images/bartoli-jobs.png', import.meta.url)), false);
});

test('las ocho fichas históricas se conservan separadas de los proyectos activos', () => {
  assert.equal(archivo.length, 8);
  assert.ok(archivo.every(p => [2022, 2024].includes(p.year)));
  assert.equal(new Set(projects.map(p => p.slug)).size, proyectosActivos.length + archivo.length);
});

test('Cloudflare retira la ficha y la captura sin interceptar el catálogo ni el archivo', async () => {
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
