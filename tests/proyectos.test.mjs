import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { projects } from '../src/data/projects.ts';

test('el catálogo excluye Bartoli Jobs y los proyectos del antiguo archivo', () => {
  for (const proyecto of projects) {
    assert.doesNotMatch(proyecto.slug + ' ' + proyecto.title, /bartoli[- ]?jobs/i);
    assert.ok(proyecto.year > 2024, proyecto.title);
  }
  assert.equal(existsSync(new URL('../public/images/bartoli-jobs.png', import.meta.url)), false);
});
