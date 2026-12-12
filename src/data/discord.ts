// Las once primeras y sus cifras son las del perfil compartido el 12/12/2026.
export const propias = [
  ['stromatolite.svg', 'Stromatolite', '9 años en Discord', '9 de 10 años', 9, 10],
  ['headliner.svg', 'Headliner', '393 horas de transmisión', '107 horas para Star', 393, 500],
  ['seasoned.svg', 'Seasoned', '864 horas de juego', '136 horas para Ironclad', 864, 1000],
  ['voyager.svg', 'Voyager', '56 juegos distintos', '4 juegos para Maverick', 56, 60],
  ['server-boost-3.svg', 'Mejora de servidor', 'Desde el 14 de junio de 2026'],
  ['patron.png', 'Patron', 'Regalos de Nitro'],
  ['legacy-username.png', 'Nombre original', 'Nombre de usuario anterior de Discord'],
  ['completed-a-quest.png', 'Misión completada', 'Misiones de Discord'],
  ['last-meadow.png', 'Last Meadow', 'Insignia de evento'],
  ['nitro-gold.png', 'Nitro Gold', 'Suscripción a Nitro'],
  ['orbs-apprentice.png', 'Orbs Apprentice', 'Orbes de Discord'],
] as const;

export const placasBase = [
  { id: '1572014460439236760', nombre: 'Star Struck Noir', fondo: '#24242b' },
  { id: '1531411499086516244', nombre: 'Suncatchers', fondo: '#36191b' },
  { id: '1495806574269038713', nombre: 'Star Struck', fondo: '#191f3c' },
  { id: '1511103829410840677', nombre: 'Argentina', fondo: '#152833' },
  { id: '1462116614131548265', nombre: 'Nevermore', fondo: '#2d2d30' },
];

export function imagenPlaca(id: string) {
  if (!/^\d{17,20}$/.test(id)) return '';
  return placasBase.some((placa) => placa.id === id)
    ? `/images/discord/placas/${id}.png`
    : `https://cdn.discordapp.com/media/v1/collectibles-shop/${id}/static`;
}

export interface Insignia {
  id: string;
  nombre: string;
  detalle: string;
  imagen: string;
  progreso?: readonly [string, number, number];
}

export const insignias: Insignia[] = propias.map(([archivo, nombre, detalle, texto, valor, meta]) => ({
  id: archivo.split('.')[0], nombre, detalle,
  imagen: `/images/discord/insignias/${archivo}`,
  progreso: texto && valor && meta ? [texto, valor, meta] : undefined,
}));

// Catálogo de ilustraciones de Discord fijado a una revisión para mantener las elecciones locales.
const origen = 'https://raw.githubusercontent.com/Riyoway/discord-badges-assets/e9f71d29d4cc113c245b62bcf46052d375573eb0/assets/';
const colecciones = [
  ['Antigüedad', 'account-age', 'seed sprout bud sapling blossom redwood sequoia bristlecone primordial'],
  ['Transmisión', 'streaming', 'newcomer fledgling breakout standout trendsetter star sensation visionary phenomenon'],
  ['Tiempo de juego', 'game-time', 'casual recreational dedicated committed serious devoted ironclad unshakeable eternal'],
  ['Variedad de juegos', 'game-variety', 'sampler dabbler enthusiast ranger explorer adventurer maverick polymath universalist'],
  ['Mejora de servidor', 'server-boost', 'server-boost-1 server-boost-2 server-boost-4 server-boost-5 server-boost-6 server-boost-7 server-boost-8 server-boost-9'],
  ['Regalos', 'gifting', 'champion luminary icon hero legend', 'png'],
  ['Nitro', 'nitro', 'bronze silver platinum diamond emerald ruby opal'],
  ['Perfil', 'profile', 'discord-staff partnered-server-owner hypesquad-events hypesquad-bravery hypesquad-brilliance hypesquad-balance bug-hunter-level-1 bug-hunter-level-2 early-supporter early-verified-bot-developer moderator-programs-alumni active-developer discord-nitro supports-commands uses-automod'],
  ['Perfil', 'profile', 'app-premium', 'png'],
];
for (const [detalle, grupo, lista, formato = 'svg'] of colecciones) {
  for (const id of lista.split(' ')) {
    const nombre = id.replaceAll('-', ' ').replace(/\b\w/g, (letra) => letra.toUpperCase());
    insignias.push({ id, nombre, detalle, imagen: `${origen}${grupo}/${id}.${formato}` });
  }
}

export interface Placa { id: string; nombre: string }

export function placasDeTienda(datos: { data?: { sections?: { items?: { type: string; id: string; name: string }[] }[] } }): Placa[] {
  const placas = new Map<string, Placa>();
  for (const seccion of datos.data?.sections ?? []) {
    for (const item of seccion.items ?? []) {
      if (item?.type !== 'Nameplate' || typeof item.id !== 'string' || !imagenPlaca(item.id)) continue;
      if (typeof item.name !== 'string' || !item.name.trim()) continue;
      placas.set(item.id, { id: item.id, nombre: item.name.trim().slice(0, 90) });
    }
  }
  return [...placas.values()];
}
