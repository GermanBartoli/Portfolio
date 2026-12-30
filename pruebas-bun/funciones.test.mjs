import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjectReadme } from '../public/readmes.mjs';
test('El Worker elimina los marcos antes de devolver un README', async (t) => {
  const previo = Object.getOwnPropertyDescriptor(globalThis, 'HTMLRewriter');
  t.after(() => {
    if (previo) Object.defineProperty(globalThis, 'HTMLRewriter', previo);
    else delete globalThis.HTMLRewriter;
  });
  let quitado = false;
  Object.defineProperty(globalThis, 'HTMLRewriter', {
    configurable: true,
    value: class {
      on(etiqueta, r) {
        assert.equal(etiqueta, 'iframe');
        this.r = r;
        return this;
      }
      transform() {
        this.r.element({
          remove() {
            quitado = true;
          },
        });
        return new Response(quitado ? '<p>Texto</p>' : 'sin filtrar');
      }
    },
  });
  let n = 0;
  t.mock.method(globalThis, 'fetch', async () =>
    ++n === 1
      ? Response.json({
          html_url: 'https://github.com/autor/repo/blob/main/README.md',
          download_url: 'https://raw.githubusercontent.com/autor/repo/main/README.md',
        })
      : new Response('<iframe></iframe><p>Texto</p>'),
  );
  const respuesta = await getProjectReadme(
    new Request('https://portfolio.example/api/readme/obs-recording-beep'),
  );
  assert.equal(respuesta.status, 200);
  assert.ok(quitado);
  assert.equal((await respuesta.json()).html, '<p>Texto</p>');
});
test('Los calendarios muestran valores diarios y semanales, se recorren con flechas y actualizan WakaTime', async (t) => {
  class Nodo {
    dataset = {};
    style = { setProperty() {} };
    classList = { toggle() {} };
    hijos = [];
    acciones = {};
    elementos = {};
    append(...n) {
      this.hijos.push(...n);
    }
    replaceChildren(...n) {
      this.hijos = n;
    }
    setAttribute(k, v) {
      this[k] = v;
    }
    removeAttribute(k) {
      delete this[k];
    }
    addEventListener(k, v) {
      this.acciones[k] = v;
    }
    querySelector(s) {
      return (this.elementos[s] ??= new Nodo());
    }
    querySelectorAll(s) {
      return s === '[data-mode]'
        ? modos
        : s === '.heatmap'
          ? [codex.querySelector('[data-codex-grid]')]
          : this.hijos[0].hijos.filter((n) => n.className === 'heatmap-day');
    }
    closest() {
      return (this.scroll ??= new Nodo());
    }
    focus() {
      this.acciones.focus?.();
    }
    cloneNode() {
      return this;
    }
  }
  class Enlace extends Nodo {}
  const modos = ['daily', 'weekly', 'cumulative'].map((mode) =>
    Object.assign(new Nodo(), { dataset: { mode } }),
  );
  const doc = new Nodo(),
    codex = doc.querySelector('[data-codex]'),
    waka = doc.querySelector('[data-wakatime]');
  doc.createElement = (tag) => (tag === 'a' ? new Enlace() : new Nodo());
  doc.createDocumentFragment = () => new Nodo();
  codex.dataset.codex = JSON.stringify({
    start: '2026-01-31',
    count: 4,
    daily: [
      [0, 2],
      [1, 0.01],
      [2, 33],
    ],
  });
  const grid = codex.querySelector('[data-codex-grid]');
  grid.dataset.historial = '/codex/';
  let reloj,
    listo,
    veces = 0;
  const datos = {
    updatedAt: '2026-01-31',
    total: 3660,
    average: 1820,
    days: [{ date: '2026-01-30', total: 10 }],
    groups: [
      {
        label: 'Lenguajes',
        items: [
          { name: 'JS', percent: 80, seconds: 60 },
          { name: 'TS', percent: 20 },
        ],
      },
    ],
  };
  doc.dispatchEvent = () => listo();
  const ambiente = {
    document: doc,
    HTMLAnchorElement: Enlace,
    window: {
      setInterval: (f) => {
        reloj = f;
        return 0;
      },
    },
    matchMedia: () => ({ matches: true }),
    requestAnimationFrame: (f) => f(),
    fetch: async () => (++veces === 1 ? new Response(null, { status: 503 }) : Response.json(datos)),
    setTimeout: (f) => {
      queueMicrotask(f);
      return 0;
    },
  };
  for (const [k, v] of Object.entries(ambiente)) {
    const prev = Object.getOwnPropertyDescriptor(globalThis, k);
    Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
    t.after(() => {
      if (prev) Object.defineProperty(globalThis, k, prev);
      else delete globalThis[k];
    });
  }
  await import('../src/scripts/activity.ts');
  const esperar = async (fn) => {
    const fin = new Promise((r) => (listo = r));
    fn();
    await fin;
  };
  await esperar(doc.acciones['astro:page-load']);
  assert.equal(waka.querySelector('[data-waka-total]').textContent, '1 h 1 min');
  const dias = grid.querySelectorAll('.heatmap-day');
  assert.match(dias[0].href, /dia=2026-01-31/);
  grid.acciones.keydown({ key: 'ArrowDown', target: dias[0], preventDefault() {} });
  assert.equal(dias[1].tabIndex, 0);
  assert.match(codex.querySelector('[data-codex-detail]').textContent, /mil tokens/);
  modos[1].acciones.click();
  assert.match(grid.querySelectorAll('.heatmap-day')[0].title, /total de la semana/);
  modos[2].acciones.click();
  assert.match(grid.querySelectorAll('.heatmap-day')[1].title, /acumulado/);
  await esperar(reloj);
  await esperar(waka.querySelector('[data-waka-retry]').acciones.click);
  assert.equal(veces, 4);
  globalThis.fetch = async () => new Response(null, { status: 503 });
  await esperar(reloj);
  assert.match(waka.querySelector('[data-waka-status]').textContent, /últimos datos/);
  assert.equal(waka.querySelector('[data-waka-retry]').hidden, false);
  waka.querySelector('[data-waka-content]').hidden = true;
  await esperar(reloj);
  assert.match(waka.querySelector('[data-waka-status]').textContent, /reintentar/);
  doc.acciones['astro:before-swap']({ newDocument: { querySelector: () => null } });
  assert.equal(waka.querySelector('[data-waka-total]').textContent, '1 h 1 min');
});

import worker from '../public/_worker.js';
test('El Worker delega las rutas públicas ordinarias al servidor de archivos', async () => {
  const pedido = new Request('https://ejemplo.invalid/estilos.css');
  const r = await worker.fetch(pedido, {
    ASSETS: {
      fetch: async (req) => {
        assert.equal(req.url, pedido.url);
        return new Response('estilos');
      },
    },
  });
  assert.equal(await r.text(), 'estilos');
});
