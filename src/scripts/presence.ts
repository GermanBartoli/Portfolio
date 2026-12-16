import { actividadesPublicas, juegosDelPerfil, recientesDeVisita, type Ficha, type Presencia } from './actividadDiscord';

let dispose: (() => void) | undefined;
const labels: Record<string, string> = {
  online: 'En línea',
  idle: 'Ausente',
  dnd: 'No molestar',
  offline: 'Desconectado',
};
function text(tag: string, value: string, className?: string) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}
function enlaceJuego(url: string, nombre: string) {
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.target = '_blank';
  enlace.rel = 'noreferrer';
  enlace.title = nombre;
  return enlace;
}
function tarjeta(actividad: Ficha, reciente = false) {
  const { tipo, nombre, titulo, estado, imagen, enlace, inicio, fin } = actividad;
  const etiquetas = ['Jugando a', 'Transmitiendo', 'Escuchando', 'Viendo', '', 'Compitiendo en'];
  const accion = etiquetas[tipo] || 'En actividad';
  const etiqueta = reciente ? nombre : titulo === nombre ? accion.replace(/ a$/, '') : `${accion} ${nombre}`;
  const ficha = actividad.juego ? enlaceJuego(actividad.juego, nombre) : document.createElement('div');
  ficha.className = reciente ? 'activity activity-recent' : 'activity';
  const contenido = text('div', '', 'activity-content');
  if (imagen) {
    const portada = new Image();
    portada.alt = '';
    portada.loading = 'lazy';
    portada.addEventListener('error', () => portada.remove(), { once: true });
    portada.src = imagen;
    contenido.append(portada);
  }
  const detalle = text('div', '', 'activity-text');
  detalle.append(text('strong', titulo));
  if (estado) detalle.append(text('p', estado));
  contenido.append(detalle);
  if (etiqueta !== titulo) ficha.append(text('div', etiqueta, 'activity-label'));
  ficha.append(contenido);
  if (!reciente && inicio && Number.isFinite(inicio)) {
    const reloj = text('div', '', 'activity-time');
    reloj.dataset.start = String(inicio);
    if (fin && Number.isFinite(fin) && fin > inicio) {
      const progreso = text('div', '', 'activity-progress');
      progreso.append(text('span', ''));
      reloj.dataset.end = String(fin);
      ficha.append(progreso);
    }
    reloj.append(text('span', '0:00'), text('span', ''));
    ficha.append(reloj);
  }
  if (enlace && !actividad.juego) {
    const vinculo = document.createElement('a');
    vinculo.href = enlace;
    vinculo.target = '_blank';
    vinculo.rel = 'noreferrer';
    vinculo.textContent = 'Escuchar ↗';
    vinculo.setAttribute('aria-label', `Escuchar ${titulo} en ${nombre}`);
    ficha.append(vinculo);
  }
  return ficha;
}

function mostrarClan(grupo: Presencia['discord_user']['primary_guild']) {
  const clan = document.getElementById('discord-clan')!;
  clan.hidden = !grupo?.tag || grupo.identity_enabled === false;
  clan.textContent = grupo?.tag || '';
  if (clan.hidden || !grupo?.identity_guild_id || !grupo.badge) return;
  const icono = new Image(14, 14);
  icono.alt = '';
  icono.addEventListener('error', () => icono.remove(), { once: true });
  icono.src = `https://cdn.discordapp.com/guild-tag-badges/${grupo.identity_guild_id}/${grupo.badge}.png?size=32`;
  clan.prepend(icono);
}

function setupPresence() {
  dispose?.();
  const root = document.querySelector<HTMLElement>('[data-discord-id]');
  if (!root) return;
  const id = root.dataset.discordId!;
  let socket: WebSocket | undefined;
  let heartbeat = 0;
  let retry = 0;
  let failures = 0;
  let stopped = false;
  let lastUpdate = 0;
  const controller = new AbortController();
  const status = document.getElementById('discord-status')!;
  const activities = document.getElementById('discord-activities')!;
  const dot = document.getElementById('discord-dot')!;
  const resumen = document.getElementById('discord-resumen')!;
  const placa = document.getElementById('discord-placa')!;
  let actuales: Ficha[] = [];
  let recientes: Ficha[] = [];
  let ultimaVista = '';
  function mostrarJuegos(actividades: Ficha[]) {
    const contenedor = document.getElementById('discord-juegos')!;
    const restantes = juegosDelPerfil.filter((juego) => !actividades.some((item) => item.nombre === juego.nombre));
    contenedor.hidden = restantes.length === 0;
    contenedor.replaceChildren(text('h5', 'Juegos de mi perfil', 'activity-recent-title'));
    for (const juego of restantes) {
      const fila = enlaceJuego(juego.url, juego.nombre);
      fila.className = 'activity activity-recent activity-content';
      const icono = new Image(40, 40);
      icono.alt = '';
      icono.loading = 'lazy';
      icono.src = juego.imagen;
      fila.append(icono, text('strong', juego.nombre));
      contenedor.append(fila);
    }
  }
  function unavailable() {
    mostrarJuegos([]);
    ultimaVista = '';
    resumen.textContent = 'Sin conexión';
    document.getElementById('discord-custom')!.hidden = true;
    dot.className = 'status-dot';
    status.textContent = 'Reconectando…';
    activities.replaceChildren(
      text(
        'p',
        'La conexión se está recuperando. Mi perfil sigue disponible en Discord.',
        'presence-empty',
      ),
    );
  }
  function render(data: Presencia) {
    if (stopped || data.discord_user?.id !== id || !Array.isArray(data.activities)) return;
    lastUpdate = Date.now();
    failures = 0;
    const user = data.discord_user;
    document.getElementById('discord-name')!.textContent =
      user.global_name || user.username;
    document.getElementById('discord-handle')!.textContent = user.username;
    mostrarClan(user.primary_guild);
    const sku = user.collectibles?.nameplate?.sku_id;
    const actual = sku && /^\d+$/.test(sku) ? sku : '';
    if (placa.dataset.actual !== actual) {
      placa.dataset.actual = actual;
      placa.dispatchEvent(new Event('placa-actualizada'));
    }
    status.textContent = labels[data.discord_status] || 'Estado desconocido';
    dot.className = `status-dot ${data.discord_status}`;
    const contenedor = document.getElementById('discord-avatar')!;
    if (user.avatar) {
      const avatar = contenedor.querySelector('img') || new Image();
      const ruta = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith('a_') ? 'gif' : 'png'}?size=128`;
      avatar.alt = `Avatar de ${user.global_name || user.username}`;
      if (avatar.src !== ruta) avatar.src = ruta;
      if (!avatar.parentElement) contenedor.replaceChildren(avatar);
    } else contenedor.textContent = user.username.slice(0, 2);
    const decoration = document.getElementById(
      'discord-decoration',
    ) as HTMLImageElement;
    decoration.hidden = !user.avatar_decoration_data;
    if (user.avatar_decoration_data) {
      const ruta = `https://cdn.discordapp.com/avatar-decoration-presets/${user.avatar_decoration_data.asset}.png?size=160`;
      if (decoration.src !== ruta) decoration.src = ruta;
    }
    const desconectado = data.discord_status === 'offline';
    const custom = !desconectado && data.activities.find((activity) => activity.type === 4);
    const customElement = document.getElementById('discord-custom')!;
    customElement.textContent = custom
      ? `${custom.emoji?.name || ''} ${custom.state || ''}`.trim()
      : '';
    customElement.hidden = !customElement.textContent;
    const visibles = actividadesPublicas(data);
    const vista = JSON.stringify([desconectado, visibles]);
    if (vista === ultimaVista) return;
    ultimaVista = vista;
    recientes = recientesDeVisita([...actuales, ...recientes], visibles);
    actuales = visibles;
    resumen.textContent = actuales.length
      ? actuales[0].nombre + (actuales.length > 1 ? ` +${actuales.length - 1}` : '')
      : 'Sin actividad';
    const lista = document.createDocumentFragment();
    if (!actuales.length) {
      const mensaje = desconectado ? 'Ahora estoy desconectado.' : 'Sin actividad pública en este momento.';
      lista.append(text('p', mensaje, 'presence-empty'));
    }
    for (const actividad of actuales) lista.append(tarjeta(actividad));
    if (recientes.length) {
      lista.append(text('h5', 'Antes en esta visita', 'activity-recent-title'));
      for (const actividad of recientes) lista.append(tarjeta(actividad, true));
    }
    activities.replaceChildren(lista);
    mostrarJuegos([...actuales, ...recientes]);
    tick();
  }
  function time(ms: number) {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(seconds / 60);
    return `${minutes >= 60 ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}` : minutes}:${String(seconds % 60).padStart(2, '0')}`;
  }
  function tick() {
    activities.querySelectorAll<HTMLElement>('.activity-time').forEach((timer) => {
      const start = Number(timer.dataset.start);
      const end = Number(timer.dataset.end);
      const elapsed = Math.max(
        0,
        Math.min(Date.now() - start, end > start ? end - start : Infinity),
      );
      timer.children[0].textContent = time(elapsed);
      timer.children[1].textContent =
        end > start ? time(end - start) : 'transcurridos';
      const bar = timer.parentElement?.querySelector<HTMLElement>('.activity-progress span');
      if (bar && end > start) bar.style.width = `${(elapsed / (end - start)) * 100}%`;
    });
    if (
      ultimaVista &&
      Date.now() - lastUpdate > 90000 &&
      socket?.readyState !== WebSocket.OPEN
    )
      unavailable();
  }
  async function snapshot() {
    const ultimaActualizacion = lastUpdate;
    try {
      const response = await fetch(`https://api.lanyard.rest/v1/users/${id}`, {
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(12000),
        ]),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Sin presencia');
      // El socket puede habernos enviado datos más nuevos durante la consulta.
      if (ultimaActualizacion === lastUpdate) render(result.data);
    } catch {
      if (!stopped && !lastUpdate) unavailable();
    }
  }
  function connect() {
    if (stopped || document.hidden) return;
    const canal = new WebSocket('wss://api.lanyard.rest/socket');
    socket = canal;
    canal.addEventListener('message', (event) => {
      if (stopped || canal !== socket || document.hidden) return;
      try {
        const message = JSON.parse(event.data);
        if (message.op === 1) {
          const intervalo = message.d?.heartbeat_interval;
          if (!Number.isSafeInteger(intervalo) || intervalo < 1000 || intervalo > 120000) return;
          clearInterval(heartbeat);
          heartbeat = window.setInterval(() => {
            if (canal.readyState === WebSocket.OPEN)
              canal.send(JSON.stringify({ op: 3 }));
          }, Math.max(1000, Math.min(120000, intervalo)));
          canal.send(JSON.stringify({ op: 2, d: { subscribe_to_id: id } }));
        } else if (message.op === 0 && message.d?.discord_user)
          render(message.d);
      } catch {
        /* Un mensaje inválido no reemplaza la última presencia válida. */
      }
    });
    canal.addEventListener('close', () => {
      // Al volver a la pestaña, el canal anterior puede cerrar después de abrir el nuevo.
      if (canal !== socket) return;
      clearInterval(heartbeat);
      if (!stopped && !document.hidden) {
        snapshot();
        retry = window.setTimeout(
          connect,
          Math.min(30000, 2000 * 2 ** failures++),
        );
      }
    });
    canal.addEventListener('error', () => canal.close());
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      clearTimeout(retry);
      if (document.hidden) {
        socket?.close();
        clearInterval(heartbeat);
      } else {
        snapshot();
        if (!socket || socket.readyState > WebSocket.OPEN) connect();
      }
    },
    { signal: controller.signal },
  );
  const timer = window.setInterval(tick, 1000);
  snapshot();
  connect();
  dispose = () => {
    stopped = true;
    controller.abort();
    clearInterval(timer);
    clearInterval(heartbeat);
    clearTimeout(retry);
    socket?.close();
  };
}
document.addEventListener('astro:page-load', setupPresence);
document.addEventListener('astro:before-swap', () => dispose?.());
