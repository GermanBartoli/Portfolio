type Metrica = { name: string; percent: number; seconds?: number };
type Actividad = {
  updatedAt: string;
  total: number;
  average: number;
  days: { date: string; total: number }[];
  groups: { key: string; label: string; items: Metrica[] }[];
};

const demoras = [2000, 4000, 8000];

function esperar(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const cancelar = () => {
      clearTimeout(temporizador);
      reject(signal.reason);
    };
    const temporizador = setTimeout(() => {
      signal.removeEventListener('abort', cancelar);
      resolve();
    }, ms);
    signal.addEventListener('abort', cancelar, { once: true });
  });
}

export async function consultarWakaTime(signal: AbortSignal, avisar: (numero: number, cantidad: number) => void) {
  for (let intento = 0; ; intento++) {
    signal.throwIfAborted();
    try {
      const respuesta = await fetch('/api/activity/wakatime', {
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      if (respuesta.status !== 200) throw new Error('WakaTime no disponible');
      const datos: Actividad = await respuesta.json();
      if (!Number.isFinite(datos.total) || !Number.isFinite(datos.average) ||
          !Array.isArray(datos.days) || !Array.isArray(datos.groups)) {
        throw new Error('Actividad de WakaTime incompleta');
      }
      return datos;
    } catch (error) {
      if (signal.aborted || intento >= demoras.length) throw error;
      avisar(intento + 1, demoras.length);
      await esperar(demoras[intento], signal);
    }
  }
}
