import perfil from '../data/codex.json' with { type: 'json' };

const inicio = Date.parse(perfil.start);
const consumo = new Map(perfil.daily.map(([indice, millones]) => [indice, Math.round(millones * 1e6)]));
export const dias = Array.from({ length: perfil.count }, (_, indice) => ({
  fecha: new Date(inicio + indice * 86400000).toISOString().slice(0, 10),
  tokens: consumo.get(indice) ?? 0,
}));

const primeraActividad = dias.findIndex(d => d.tokens > 0);
export const meses = [...new Set(dias.slice(primeraActividad).map(d => d.fecha.slice(0, 7)))];

export function calendario(cantidad: number) {
  const fin = new Date(dias.at(-1)!.fecha);
  const desde = new Date(Date.UTC(fin.getUTCFullYear(), fin.getUTCMonth() - cantidad + 1, 1));
  // El intervalo comienza al día siguiente de la fecha equivalente, sin desbordar febrero.
  desde.setUTCDate(0);
  desde.setUTCDate(Math.min(fin.getUTCDate(), desde.getUTCDate()) + 1);
  const fecha = desde.toISOString().slice(0, 10);
  return dias.filter(d => d.fecha >= fecha);
}

export function resumenMes(mes: string, mensajes: Record<string, number>) {
  const puntos = dias.filter(d => d.fecha.startsWith(mes)).map(d => ({ ...d, mensajes: mensajes[d.fecha] }));
  const tokens = puntos.reduce((suma, d) => suma + d.tokens, 0);
  const totalMensajes = puntos.reduce((suma, d) => suma + (d.mensajes ?? 0), 0);
  // Comparar con la misma cantidad de días inmediatamente anteriores al mes elegido.
  const inicioMes = dias.findIndex(d => d.fecha.startsWith(mes));
  const anterior = dias.slice(Math.max(inicioMes - puntos.length, 0), inicioMes);
  const base = anterior.reduce((suma, d) => suma + d.tokens, 0);
  const cambio = base && anterior.length === puntos.length ? (tokens / base - 1) * 100 : null;
  return { puntos, tokens, totalMensajes, cambio };
}
