import { imagenPlaca, insignias, placasBase, placasDeTienda, propias, type Insignia, type Placa } from '../data/discord';

const clave = 'portfolio.discord.v1';
const originales = insignias.slice(0, propias.length);
const porId = new Map(insignias.map((item) => [item.id, item]));
const predeterminadas = () => originales.map((item) => item.id);

function leerAjustes() {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || 'null');
    if (Array.isArray(datos?.insignias) && typeof datos.placa === 'string' &&
        (['actual', 'ninguna'].includes(datos.placa) || imagenPlaca(datos.placa))) {
      return {
        placa: datos.placa as string,
        elegidas: new Set<string>(datos.insignias.filter((id: string) => porId.has(id))),
      };
    }
  } catch { /* El almacenamiento puede estar bloqueado. */ }
  return { placa: 'actual', elegidas: new Set(predeterminadas()) };
}

function imagen(src: string, nombre: string) {
  const img = new Image();
  img.alt = '';
  img.title = nombre;
  img.setAttribute('aria-hidden', 'true');
  img.loading = 'lazy';
  img.src = src;
  return img;
}

function prepararBanner() {
  const gif = document.querySelector<HTMLImageElement>('#discord-gif')!;
  const boton = document.getElementById('discord-pausa')!;
  const original = gif.src;
  let pausado = false;
  function cambiar() {
    if (pausado) gif.src = original;
    else {
      if (!gif.naturalWidth) return;
      const lienzo = document.createElement('canvas');
      lienzo.width = gif.naturalWidth;
      lienzo.height = gif.naturalHeight;
      lienzo.getContext('2d')!.drawImage(gif, 0, 0);
      gif.src = lienzo.toDataURL();
    }
    pausado = !pausado;
    boton.title = pausado ? 'Reproducir GIF' : 'Pausar GIF';
    boton.setAttribute('aria-label', boton.title);
    boton.querySelector('path')!.setAttribute('d', pausado ? 'M4 2v12l10-6z' : 'M4 2h3v12H4zm5 0h3v12H9z');
  }
  boton.onclick = cambiar;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (gif.complete) cambiar();
    else gif.addEventListener('load', cambiar, { once: true });
  }
}

function prepararPerfil() {
  const raiz = document.querySelector<HTMLElement>('[data-discord-id]');
  if (!raiz) return;
  prepararBanner();
  const control = new AbortController();
  const { signal } = control;
  document.addEventListener('astro:before-swap', () => control.abort(), { once: true });
  const ficha = raiz.querySelector<HTMLElement>('.discord-ficha')!;
  const panel = document.getElementById('discord-panel')!;
  const ajustes = document.getElementById('discord-ajustes')!;
  const rotulo = document.querySelector<HTMLImageElement>('#discord-placa')!;
  const muestras = document.getElementById('discord-muestras')!;
  const listado = document.getElementById('discord-placas')!;
  const buscar = document.querySelector<HTMLInputElement>('#discord-buscar')!;
  const total = document.getElementById('discord-total')!;
  const logro = document.getElementById('discord-logro')!;
  const todas = document.getElementById('discord-todas')!;
  const preferencia = leerAjustes();
  const { elegidas } = preferencia;
  const accesos = raiz.querySelectorAll<HTMLButtonElement>('[data-abrir]');
  const opciones = panel.querySelectorAll<HTMLButtonElement>('[data-vista]');
  let origen: HTMLButtonElement;
  let tienda: Placa[] = [];
  let cargando = false;
  const mas = document.getElementById('discord-mas')!;
  const pagina = 20;
  let limite = pagina;

  function mostrarPlaca() {
    const id = preferencia.placa === 'actual' ? rotulo.dataset.actual ?? placasBase[0].id : preferencia.placa;
    const url = imagenPlaca(id);
    rotulo.hidden = !url;
    if (url && rotulo.getAttribute('src') !== url) rotulo.src = url;
    rotulo.parentElement!.style.backgroundColor = placasBase.find((p) => p.id === id)?.fondo || '#202220';
    listado.querySelectorAll('button').forEach((boton) => {
      boton.setAttribute('aria-pressed', String(boton.dataset.placa === preferencia.placa));
    });
  }
  rotulo.addEventListener('placa-actualizada', mostrarPlaca);
  rotulo.onerror = () => { rotulo.hidden = true; };

  function mostrarInsignias() {
    // Al añadir otra insignia a las once iniciales, mostrarla aunque falte espacio.
    const seleccion = [...elegidas].map((id) => porId.get(id)!);
    if (seleccion.length > propias.length) seleccion.reverse();
    const visibles = seleccion.length > propias.length ? propias.length - 1 : seleccion.length;
    muestras.replaceChildren(...seleccion.slice(0, visibles).map((item) => imagen(item.imagen, item.nombre)));
    if (!visibles) muestras.append('Elegir insignias');
    if (seleccion.length > visibles) muestras.append('+' + (seleccion.length - visibles));
    muestras.setAttribute('aria-label', `Ver y personalizar insignias (${seleccion.length})`);
    todas.textContent = originales.every((item) => elegidas.has(item.id)) ? 'Quitar todas' : 'Elegir todas';
    panel.querySelectorAll<HTMLButtonElement>('[data-insignia]').forEach((boton) => {
      boton.setAttribute('aria-pressed', String(elegidas.has(boton.dataset.insignia!)));
    });
  }
  function guardar() {
    mostrarPlaca();
    mostrarInsignias();
    try {
      localStorage.setItem(clave, JSON.stringify({ placa: preferencia.placa, insignias: [...elegidas] }));
    } catch {
      document.getElementById('discord-aviso')!.textContent = 'Solo durante esta visita';
    }
  }

  function destacar(item: Insignia) {
    const nombre = document.createElement('strong');
    nombre.textContent = item.nombre;
    const texto = document.createElement('div');
    texto.append(nombre, item.detalle);
    logro.replaceChildren(imagen(item.imagen, item.nombre), texto);
    if (item.progreso) {
      const [leyenda, valor, meta] = item.progreso;
      const barra = document.createElement('progress');
      barra.max = meta;
      barra.value = valor;
      barra.setAttribute('aria-label', leyenda);
      texto.append(barra, leyenda);
    }
  }
  function opcionInsignia(item: Insignia) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.dataset.insignia = item.id;
    boton.setAttribute('aria-label', item.nombre);
    boton.setAttribute('aria-pressed', String(elegidas.has(item.id)));
    boton.append(imagen(item.imagen, item.nombre));
    boton.onfocus = boton.onmouseenter = () => destacar(item);
    boton.onclick = () => {
      destacar(item);
      if (!elegidas.delete(item.id)) elegidas.add(item.id);
      guardar();
    };
    return boton;
  }
  destacar(originales[0]);
  document.getElementById('discord-propias')!.append(...originales.map(opcionInsignia));
  const catalogo = document.querySelector<HTMLDetailsElement>('#discord-catalogo')!;
  catalogo.ontoggle = () => {
    const extras = document.getElementById('discord-extras')!;
    if (!catalogo.open || extras.childElementCount) return;
    const grupos = Map.groupBy(insignias.slice(propias.length), (item) => item.detalle);
    for (const [grupo, items] of grupos) {
      const titulo = document.createElement('h5');
      titulo.textContent = grupo;
      const fila = document.createElement('div');
      fila.className = 'discord-insignias';
      fila.append(...items.map(opcionInsignia));
      extras.append(titulo, fila);
    }
  };
  todas.onclick = () => {
    const quitar = originales.every((item) => elegidas.has(item.id));
    originales.forEach(({ id }) => quitar ? elegidas.delete(id) : elegidas.add(id));
    guardar();
  };
  document.getElementById('discord-restablecer')!.onclick = () => {
    preferencia.placa = 'actual';
    elegidas.clear();
    predeterminadas().forEach((id) => elegidas.add(id));
    buscar.value = '';
    limite = pagina;
    buscar.parentElement!.scrollTop = 0;
    mostrarListado();
    guardar();
  };

  function mostrarListado() {
    const filtro = buscar.value.trim().toLowerCase();
    const placas = [...placasBase, ...tienda.filter((p) => !placasBase.some((base) => base.id === p.id))];
    const resultados = placas.filter((p) => p.nombre.toLowerCase().includes(filtro));
    total.textContent = cargando ? 'Consultando tienda…' : !tienda.length && !filtro
      ? 'Tienda sin conexión · 5 placas' : resultados.length + (resultados.length === 1 ? ' placa' : ' placas');
    const lista = document.createDocumentFragment();
    const opciones = filtro ? resultados : [
      { id: 'actual', nombre: 'Usar la de Discord' }, { id: 'ninguna', nombre: 'Sin placa' }, ...resultados,
    ];
    mas.hidden = opciones.length <= limite;
    for (const placa of opciones.slice(0, limite)) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.dataset.placa = placa.id;
      const url = imagenPlaca(placa.id);
      if (url) {
        boton.style.backgroundColor = placasBase.find((p) => p.id === placa.id)?.fondo || '#242424';
        boton.append(imagen(url, placa.nombre));
      }
      boton.append(placa.nombre);
      boton.onclick = () => { preferencia.placa = placa.id; guardar(); };
      lista.append(boton);
    }
    if (!opciones.length) lista.append('No hay coincidencias.');
    listado.replaceChildren(lista);
    mostrarPlaca();
  }
  buscar.oninput = () => {
    limite = pagina;
    buscar.parentElement!.scrollTop = 0;
    mostrarListado();
  };
  mas.onclick = () => {
    const inicio = limite;
    limite += pagina;
    mostrarListado();
    listado.querySelectorAll('button')[inicio]?.focus();
  };

  async function cargarTienda() {
    if (cargando || tienda.length) return;
    cargando = true;
    mostrarListado();
    try {
      const respuesta = await fetch('https://itemshop.gg/api/v1/shop/discord', {
        signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]), credentials: 'omit', referrerPolicy: 'no-referrer',
      });
      if (respuesta.ok) tienda = placasDeTienda(await respuesta.json());
    } catch { /* Las cinco placas del perfil siguen disponibles. */ }
    cargando = false;
    if (!signal.aborted) mostrarListado();
  }

  // Reservar el lugar original de la ficha. Solo el contenido flotante se desplaza.
  function ubicar() {
    if (!raiz || panel.inert) return;
    const rect = raiz.getBoundingClientRect();
    const fin = raiz.parentElement!.getBoundingClientRect().right;
    const texto = raiz.parentElement!.querySelector('.now-copy > p')!.getBoundingClientRect().right;
    const ancho = Math.min(360, Math.max(290, fin - texto - rect.width - 42));
    const mover = Math.max(0, rect.right + ancho - fin);
    const lateral = rect.left - mover > texto + 24;
    raiz.toggleAttribute('data-lateral', lateral);
    raiz.style.setProperty('--mover', lateral ? `-${mover}px` : '0px');
    raiz.style.setProperty('--ancho-detalle', lateral ? `${ancho}px` : '100%');
    ficha.inert = !lateral;
  }
  function cerrar() {
    panel.inert = true;
    ficha.inert = false;
    raiz!.removeAttribute('data-abierto');
    accesos.forEach((boton) => boton.setAttribute('aria-expanded', 'false'));
    origen.focus({ preventScroll: true });
  }
  function abrir(vista: string) {
    panel.inert = false;
    ubicar();
    raiz!.setAttribute('data-abierto', vista);
    ajustes.hidden = vista === 'actividad';
    panel.querySelectorAll('section').forEach((seccion) => { seccion.hidden = seccion.id !== 'vista-' + vista; });
    accesos.forEach((boton) => boton.setAttribute('aria-expanded', String(boton.dataset.abrir === vista)));
    opciones.forEach((boton) => {
      const activo = boton.dataset.vista === vista;
      boton.setAttribute('aria-pressed', String(activo));
      if (activo) boton.focus({ preventScroll: true });
    });
    if (vista === 'placas') void cargarTienda();
  }
  accesos.forEach((boton) => {
    boton.setAttribute('aria-controls', panel.id);
    boton.setAttribute('aria-expanded', 'false');
    boton.onclick = () => {
      origen = boton;
      if (raiz.dataset.abierto === boton.dataset.abrir) cerrar();
      else abrir(boton.dataset.abrir!);
    };
  });
  opciones.forEach((boton) => { boton.onclick = () => abrir(boton.dataset.vista!); });
  document.getElementById('discord-cerrar')!.onclick = cerrar;
  raiz.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !panel.inert) cerrar();
  }, { signal });
  window.addEventListener('resize', ubicar, { signal });
  mostrarInsignias();
  mostrarPlaca();
}

document.addEventListener('astro:page-load', prepararPerfil);
