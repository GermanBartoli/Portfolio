import test from 'node:test';
import assert from 'node:assert/strict';
import perfil from '../src/data/codex.json' with { type: 'json' };
import { calendario, dias, meses, resumenMes } from '../src/scripts/perfil-ia.ts';

test('el calendario de AI Profile respeta el corte y el consumo de los últimos 7 y 30 días', () => {
  assert.equal(dias.at(-1).fecha, perfil.capturedAt);
  assert.equal(dias.findLast(d => d.tokens > 0)?.fecha, perfil.lastActivityDate);
  for (const cantidad of [7, 30]) {
    const esperado = perfil.daily.filter(([i]) => i >= perfil.count - cantidad)
      .reduce((total, [, millones]) => total + Math.round(millones * 1e6), 0);
    assert.equal(calendario(4).slice(-cantidad).reduce((total, d) => total + d.tokens, 0), esperado);
  }
  assert.ok(calendario(4).length < calendario(6).length);
  assert.ok(calendario(6).length < calendario(12).length);
});

test('los gráficos suman cada día una sola vez y distinguen mensajes ausentes de cero', () => {
  const fecha = dias.at(-1).fecha;
  const mes = resumenMes(meses.at(-1), { [fecha]: 0 });
  assert.equal(mes.puntos.at(-1).mensajes, 0);
  assert.equal(mes.puntos[0].mensajes, mes.puntos.length === 1 ? 0 : undefined);
  assert.equal(resumenMes(meses.at(-1), { [fecha]: 21 }).totalMensajes, 21);
  assert.equal(meses.reduce((total, m) => total + resumenMes(m, {}).tokens, 0),
    dias.reduce((total, d) => total + d.tokens, 0));
});
