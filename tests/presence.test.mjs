import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { imagenPlaca, insignias, placasBase, placasDeTienda, propias } from '../src/data/discord.ts';
import { actividadesPublicas, recientesDeVisita, favorito, enRotacion, meGustan, juegosDelPerfil } from '../src/scripts/actividadDiscord.ts';

const juego = { type: 0, name: 'Un juego', application_id: '100', assets: { large_image: '99' } };
const musica = {
  type: 2, name: 'YouTube Music', details: 'Tema', state: 'Artista',
  details_url: 'https://music.youtube.com/watch?v=abcdef',
  assets: { large_image: 'mp:external/abc/https/i.ytimg.com/vi/abcdef/hqdefault.jpg' },
  timestamps: { start: 1000, end: 36001000 },
};
const spotify = {
  track_id: 'abcdef123', song: 'Tema', artist: 'Artista',
  album_art_url: 'https://i.scdn.co/image/abcd1234',
  timestamps: { start: 5000, end: 185000 },
};

test('muestra música y juego en simultáneo, excluye el estado personalizado y conserva tiempos y portadas', () => {
  const fichas = actividadesPublicas({ activities: [juego, { type: 4 }, musica, juego] });
  assert.deepEqual(fichas.map((ficha) => ficha.nombre), ['YouTube Music', juego.name]);
  const [tema, partida] = fichas;
  assert.equal(tema.imagen, 'https://media.discordapp.net/external/abc/https/i.ytimg.com/vi/abcdef/hqdefault.jpg');
  assert.equal(tema.enlace, musica.details_url);
  assert.equal(tema.fin - tema.inicio, 36000000);
  assert.equal(partida.imagen, 'https://cdn.discordapp.com/app-assets/100/99.png');
});

test('Spotify usa los datos de Lanyard una sola vez y también admite el formato de Discord', () => {
  const actividad = {
    name: 'Spotify', type: 2, sync_id: spotify.track_id, assets: { large_image: 'spotify:abcd1234' },
  };
  for (const datos of [{ activities: [], spotify }, { activities: [actividad], spotify }, { activities: [actividad] }]) {
    const fichas = actividadesPublicas(datos);
    assert.equal(fichas.length, 1);
    assert.equal(fichas[0].enlace, 'https://open.spotify.com/track/abcdef123');
    assert.equal(fichas[0].imagen, spotify.album_art_url);
  }
});

test('una presencia desconectada oculta incluso las actividades que sigan en la respuesta', () => {
  assert.deepEqual(actividadesPublicas({ discord_status: 'offline', activities: [juego, musica], spotify }), []);
});

test('descarta credenciales, enlaces y portadas ajenos a los orígenes permitidos', () => {
  for (const url of ['javascript:void(0)', 'blob:https://music.youtube.com/test', 'https://music.youtube.com.example/', 'https://x@open.spotify.com/', 'https://i.scdn.co.example/']) {
    const [ficha] = actividadesPublicas({ activities: [{ ...musica, details_url: url, assets: { large_image: url } }] });
    assert.equal(ficha.enlace, undefined);
    assert.equal(ficha.imagen, undefined);
  }
});

test('las recientes se limitan a seis, sin repetir temas ni contar un cambio de mapa como otro juego', () => {
  const anteriores = actividadesPublicas({
    activities: [juego, ...Array.from({ length: 8 }, (_, i) => ({ ...musica, details: 'Tema ' + i }))],
  });
  const actuales = actividadesPublicas({ activities: [{ ...juego, details: 'Otro mapa' }, { ...musica, details: 'Tema 0' }] });
  const recientes = recientesDeVisita([anteriores[1], ...anteriores], actuales);
  assert.deepEqual(recientes.map((ficha) => ficha.titulo), ['Tema 1', 'Tema 2', 'Tema 3', 'Tema 4', 'Tema 5', 'Tema 6']);
});

test('las insignias originales y las placas de reserva tienen una copia local', () => {
  assert.equal(propias.length, 11);
  assert.equal(placasBase.length, 5);
  assert.equal(new Set(insignias.map((item) => item.id)).size, insignias.length);
  for (const ruta of [
    ...insignias.slice(0, propias.length).map((item) => item.imagen),
    ...placasBase.map((item) => imagenPlaca(item.id)),
    '/images/discord/counter.gif', '/images/discord/corona.png',
  ]) {
    assert.ok(ruta.startsWith('/images/discord/'));
    assert.ok(existsSync(new URL('../public' + ruta, import.meta.url)), ruta);
  }
});

test('el juego del perfil usa su icono local y nunca se agrega como actividad por sí solo', () => {
  assert.deepEqual(actividadesPublicas({ activities: [] }), []);
  const [ficha] = actividadesPublicas({ activities: [{ type: 0, name: 'How to Fish' }] });
  assert.equal(ficha.imagen, '/images/discord/how-to-fish.png');
  assert.ok(existsSync(new URL('../public' + ficha.imagen, import.meta.url)));
});

test('el tablero conserva el orden, las portadas locales y los destinos de cada edición', () => {
  assert.equal(favorito.nombre, 'League of Legends');
  assert.deepEqual(enRotacion, [favorito]);
  assert.deepEqual(meGustan.map(({ nombre }) => nombre), [
    'League of Legends', 'Counter-Strike 2', 'Minecraft: Java Edition', 'AdventureQuest Worlds: Infinity',
    'Dead by Daylight', 'Resident Evil 4: Ultimate HD Edition', 'The Talos Principle', 'Minecraft Dungeons',
  ]);
  assert.deepEqual(meGustan.map(({ url }) => url), [
    'https://www.leagueoflegends.com/es-ar/',
    'https://www.counter-strike.net/cs2?l=spanish',
    'https://www.minecraft.net/es-es/store/minecraft-java-bedrock-edition-pc',
    'https://aq2d.com/',
    'https://deadbydaylight.com/',
    'https://www.residentevil.com/4/',
    'https://www.croteam.com/talosprinciple/',
    'https://www.minecraft.net/es-es/about-dungeons',
  ]);
  for (const { portada } of meGustan) {
    assert.ok(existsSync(new URL('../public/images/discord/tablero/' + portada, import.meta.url)), portada);
  }
});

test('solo los juegos conocidos enlazan a una página del catálogo al jugar', () => {
  for (const { nombre, url } of [...juegosDelPerfil, ...meGustan]) {
    const [ficha] = actividadesPublicas({ activities: [{ type: 0, name: nombre, details_url: 'https://otro.example/' }] });
    assert.equal(ficha.juego, url);
    assert.equal(new URL(url).protocol, 'https:');
  }
  assert.equal(actividadesPublicas({ activities: [juego] })[0].juego, undefined);
  assert.equal(actividadesPublicas({ activities: [{ ...musica, name: favorito.nombre }] })[0].juego, undefined);
});

test('la tienda acepta placas únicas, conserva la precisión del identificador y limita las imágenes al CDN', () => {
  const id = '1574557184585629726';
  const placa = { type: 'Nameplate', name: ' Yule Cat ', id, images: { card: 'https://otro.example/img.png' } };
  const items = [placa, { ...placa, type: 'Avatar Decoration', id: '1574557184585629727' },
    { ...placa, id: Number(id) }, { ...placa, id: 'invalid' }, { ...placa, name: ' ' }];
  assert.deepEqual(placasDeTienda({ data: { sections: [{ items }, { items: [placa] }] } }), [{ id, nombre: 'Yule Cat' }]);
  assert.equal(imagenPlaca(id), 'https://cdn.discordapp.com/media/v1/collectibles-shop/' + id + '/static');
  assert.equal(imagenPlaca('https://otro.example'), '');
  assert.deepEqual(placasDeTienda({}), []);
});
