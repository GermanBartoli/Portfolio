interface Actividad {
  name: string;
  type: number;
  details?: string;
  state?: string;
  application_id?: string;
  details_url?: string;
  sync_id?: string;
  assets?: { large_image?: string };
  timestamps?: { start?: number; end?: number };
  emoji?: { name: string };
}

export interface Presencia {
  discord_status: string;
  discord_user: {
    id: string;
    username: string;
    global_name?: string;
    avatar?: string;
    avatar_decoration_data?: { asset: string };
    primary_guild?: { tag?: string; badge?: string; identity_guild_id?: string; identity_enabled?: boolean };
    collectibles?: { nameplate?: { sku_id: string } };
  };
  activities: Actividad[];
  spotify?: {
    track_id: string;
    song: string;
    artist: string;
    album_art_url: string;
    timestamps: Actividad['timestamps'];
  } | null;
}

function enlaceMusical(valor?: string) {
  if (!valor || !URL.canParse(valor)) return;
  const url = new URL(valor);
  if (url.protocol !== 'https:' || url.username || url.password) return;
  const ruta = url.pathname + url.search + url.hash;
  if (url.origin === 'https://music.youtube.com') return 'https://music.youtube.com' + ruta;
  if (url.origin === 'https://open.spotify.com') return 'https://open.spotify.com' + ruta;
}

function portada({ assets, application_id }: Actividad) {
  const imagen = assets?.large_image;
  if (!imagen || typeof imagen !== 'string') return;
  if (imagen.startsWith('mp:')) return `https://media.discordapp.net/${imagen.slice(3)}`;
  if (/^spotify:[\da-f]+$/i.test(imagen)) return `https://i.scdn.co/image/${imagen.slice(8)}`;
  if (/^https:\/\/(i\.scdn\.co|i\.ytimg\.com|cdn\.discordapp\.com|media\.discordapp\.net)\//.test(imagen))
    return imagen;
  if (application_id && /^\d+$/.test(application_id) && /^[\w-]+$/.test(imagen))
    return `https://cdn.discordapp.com/app-assets/${application_id}/${imagen}.png`;
}

// El tablero es una selección del perfil, independiente de la actividad en vivo.
export const favorito = { nombre: 'League of Legends', url: 'https://www.leagueoflegends.com/es-ar/', portada: 'league-of-legends.png' };
const counter = { nombre: 'Counter-Strike 2', url: 'https://store.steampowered.com/app/730/', portada: 'counter-strike-2.png' };
export const enRotacion = [favorito];
export const meGustan = [
  favorito, counter,
  { nombre: 'Minecraft: Java Edition', url: 'https://www.minecraft.net/es-es/store/minecraft-java-bedrock-edition-pc', portada: 'minecraft-java.png' },
  { nombre: 'AdventureQuest Worlds: Infinity', url: 'https://store.steampowered.com/app/1979810/', portada: 'aqworlds-infinity.png' },
  { nombre: 'Dead by Daylight', url: 'https://store.steampowered.com/app/381210/', portada: 'dead-by-daylight.png' },
  { nombre: 'Resident Evil 4: Ultimate HD Edition', url: 'https://store.steampowered.com/app/254700/', portada: 'resident-evil-4-hd.png' },
  { nombre: 'The Talos Principle', url: 'https://store.steampowered.com/app/257510/', portada: 'the-talos-principle.png' },
  { nombre: 'Minecraft Dungeons', url: 'https://www.minecraft.net/es-es/about-dungeons', portada: 'minecraft-dungeons.jpg' },
];

export const juegosDelPerfil = [
  { ...favorito, imagen: '/images/discord/league-of-legends.png' },
  { nombre: 'How to Fish', url: 'https://store.steampowered.com/app/4001890/', imagen: '/images/discord/how-to-fish.png' },
  { ...counter, imagen: '/images/discord/counter-strike-2.png' },
];

function ficha(actividad: Actividad) {
  const { name, type, details, state, timestamps, sync_id } = actividad;
  const pista = name === 'Spotify' && sync_id && /^[A-Za-z0-9]+$/.test(sync_id);
  const enlace = pista ? `https://open.spotify.com/track/${sync_id}` : enlaceMusical(actividad.details_url);
  // Un cambio de partida o de mapa no es una aplicación nueva.
  const clave = JSON.stringify(type === 2 ? [type, name, details, state] : [type, name]);
  return {
    clave, nombre: name, tipo: type, titulo: details || name, estado: state,
    imagen: portada(actividad) ?? juegosDelPerfil.find((juego) => juego.nombre === name)?.imagen,
    juego: type === 0 ? [...juegosDelPerfil, ...meGustan].find((juego) => juego.nombre === name)?.url : undefined,
    enlace, inicio: timestamps?.start, fin: timestamps?.end,
  };
}

export type Ficha = ReturnType<typeof ficha>;

export function actividadesPublicas({ discord_status, activities, spotify }: Presencia): Ficha[] {
  if (discord_status === 'offline') return [];
  const visibles = activities.filter((actividad) => actividad.type !== 4);
  // Lanyard puede enviar la misma canción en Spotify y en la lista de Discord.
  if (spotify) {
    const indice = visibles.findIndex((actividad) => actividad.type === 2 && actividad.name === 'Spotify');
    const cancion = {
      name: 'Spotify', type: 2, details: spotify.song, state: spotify.artist,
      assets: { large_image: spotify.album_art_url }, sync_id: spotify.track_id,
      timestamps: spotify.timestamps,
    };
    if (indice < 0) visibles.unshift(cancion);
    else visibles[indice] = cancion;
  }
  const unicas = new Map<string, Ficha>();
  for (const actividad of visibles) {
    const actual = ficha(actividad);
    unicas.set(actual.clave, actual);
  }
  return [...unicas.values()].sort((a, b) => Number(b.tipo === 2) - Number(a.tipo === 2));
}

export function recientesDeVisita(anteriores: Ficha[], actuales: Ficha[]) {
  const vistas = new Set(actuales.map((actual) => actual.clave));
  return anteriores.filter(({ clave }) => {
    if (vistas.has(clave)) return false;
    vistas.add(clave);
    return true;
  }).slice(0, 6);
}
