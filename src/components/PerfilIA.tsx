import { useState } from 'react';
import { Avatar, SegmentedControl, SegmentedControlItem } from './BoardUI';
import perfil from '../data/codex.json';
import { calendario, meses, resumenMes } from '../scripts/perfil-ia.ts';

const numero = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });
const fechaCorta = (fecha: string) => new Date(fecha).toLocaleDateString('es-AR', {
  day: 'numeric', month: 'short', timeZone: 'UTC',
});
const nivel = (n: number) => n === 0 ? 0 : n < 16e6 ? 1 : n < 32e6 ? 2 : n < 50e6 ? 3 : 4;

function Flecha({ derecha = false }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d={derecha ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
  </svg>;
}

function Actividad() {
  const [periodo, seleccionar] = useState(4);
  const [detalle, mostrar] = useState('');
  const dias = calendario(periodo);
  const salto = (new Date(dias[0].fecha).getUTCDay() + 6) % 7;
  return <section className="actividad" aria-label="Consumo diario de tokens">
    <div className="fila">
      <h2>Actividad</h2>
      <SegmentedControl aria-label="Período de actividad" selectedKeys={[periodo]}
        onSelectionChange={claves => { seleccionar(Number([...claves][0])); mostrar(''); }}>
        <SegmentedControlItem id={4}>4 meses</SegmentedControlItem>
        <SegmentedControlItem id={6}>6 meses</SegmentedControlItem>
        <SegmentedControlItem id={12}>1 año</SegmentedControlItem>
      </SegmentedControl>
    </div>
    <div className="mapa" onPointerLeave={() => mostrar('')} onBlur={() => mostrar('')}>
      {dias.map(({ fecha, tokens }, i) => {
        const etiqueta = fechaCorta(fecha) + ' · ' + numero(tokens) + ' tokens';
        return <a key={fecha} href={'../codex/?dia=' + fecha} aria-label={etiqueta} data-nivel={nivel(tokens)}
          style={i === 0 ? { gridRowStart: salto + 1 } : undefined}
          onPointerEnter={() => mostrar(etiqueta)} onFocus={() => mostrar(etiqueta)}
          tabIndex={i === dias.length - 1 ? 0 : -1}
          onKeyDown={evento => {
            const paso = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[evento.key];
            if (!paso) return;
            evento.preventDefault();
            (evento.currentTarget.parentElement?.children[i + paso] as HTMLElement)?.focus();
          }} />;
      })}
    </div>
    <div className="fechas">{detalle || <><span>{fechaCorta(dias[0].fecha)}</span><span>{fechaCorta(dias.at(-1)!.fecha)}</span></>}</div>
  </section>;
}

function Graficos({ mensajes }: { mensajes: Record<string, number> }) {
  const [indice, cambiar] = useState(meses.length - 1);
  const [activo, resaltar] = useState<number>();
  const mes = meses[indice];
  const { puntos, tokens, totalMensajes, cambio } = resumenMes(mes, mensajes);
  const nombre = new Date(mes + '-01').toLocaleDateString('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const maximo = Math.max(1, ...puntos.map(p => p.mensajes ?? 0));
  const pico = Math.max(1, ...puntos.map(p => p.tokens));
  const x = (i: number) => (i + 0.5) * 1000 / puntos.length;
  const y = (n: number) => 98 - n / pico * 94;
  const linea = puntos.map((p, i) => x(i) + ',' + y(p.tokens)).join(' ');
  const dia = activo === undefined ? undefined : puntos[activo];
  const cantidad = dia ? dia.mensajes : puntos.some(p => p.mensajes !== undefined) ? totalMensajes : undefined;
  const fechas = <div className="fechas"><span>{fechaCorta(puntos[0].fecha)}</span><span>{fechaCorta(puntos.at(-1)!.fecha)}</span></div>;
  const zonas = puntos.map((p, i) => <button key={p.fecha} type="button"
    aria-label={fechaCorta(p.fecha) + ' · ' + (p.mensajes ?? 'Sin datos de') + ' mensajes · ' + numero(p.tokens) + ' tokens'}
    onFocus={() => resaltar(i)} onPointerEnter={() => resaltar(i)} onClick={() => resaltar(i)}
    data-activo={activo === i}>
    <i style={{ height: p.mensajes ? p.mensajes * 100 / maximo + '%' : '3px', opacity: p.mensajes ? 1 : 0.4 }} />
  </button>);
  return <div className="graficos" onPointerLeave={() => resaltar(undefined)} onBlur={() => resaltar(undefined)}>
    <section className="grafico">
      <div className="fila">
        <div>
          <h2>Mensajes{dia && ' · ' + fechaCorta(dia.fecha)}</h2>
          <strong>{cantidad === undefined ? 'Sin datos' : numero(cantidad)}</strong>
        </div>
        <div className="mes">
          <button aria-label="Mes anterior" disabled={!indice} onClick={() => { resaltar(undefined); cambiar(indice - 1); }}><Flecha /></button>
          <span aria-live="polite">{nombre.replace(' de ', ' ')}</span>
          <button aria-label="Mes siguiente" disabled={indice === meses.length - 1} onClick={() => { resaltar(undefined); cambiar(indice + 1); }}><Flecha derecha /></button>
        </div>
      </div>
      <div className="barras" onPointerLeave={() => resaltar(undefined)}>{zonas}</div>
      {fechas}
    </section>
    <section className="grafico">
      <h2>Tokens{dia && ' · ' + fechaCorta(dia.fecha)}</h2>
      <div className="valor">
        <strong>{numero((dia?.tokens ?? tokens) / 1e6)} M</strong>
        {!dia && cambio !== null && <small title={'Respecto de los ' + puntos.length + ' días anteriores'}>
          {cambio > 0 ? '+' : ''}{numero(cambio)}%
        </small>}
      </div>
      <div className="linea" onPointerLeave={() => resaltar(undefined)}>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="tono" x2="0" y2="1">
            <stop stopColor="#be80ff" stopOpacity=".32" /><stop offset="1" stopColor="#be80ff" stopOpacity="0" />
          </linearGradient></defs>
          {puntos.length === 1 && <line x1="488" x2="512" y1={y(tokens)} y2={y(tokens)} stroke="#ad60fa" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
          <polygon points={x(0) + ',100 ' + linea + ' ' + x(puntos.length - 1) + ',100'} fill="url(#tono)" />
          <polyline points={linea} stroke="#ad60fa" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" fill="none" />
        </svg>
        {puntos.map((p, i) => <span key={p.fecha} onPointerEnter={() => resaltar(i)} onClick={() => resaltar(i)}
          data-activo={activo === i} style={{ backgroundPositionY: y(p.tokens) + '%' }} />)}
      </div>
      {fechas}
    </section>
  </div>;
}

export default function PerfilIA({ chats, mensajes }: { chats: string; mensajes: Record<string, number> }) {
  const [accion, indicar] = useState('Compartir');
  async function compartir() {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); indicar('Copiado'); }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') indicar('Error al copiar');
    }
    setTimeout(() => indicar('Compartir'), 2400);
  }

  return <main>
    <article>
      <div className="portada">
        <img src="../images/profile/ai-profile.png" alt="" />
        <a href="../#codex" aria-label="Volver al portafolio"><Flecha /></a>
      </div>
      <div className="perfil">
        <div className="fila identidad">
          <Avatar className="foto" src="../images/profile/german-codex.jpeg" alt="Germán Bartoli" />
          <button className="compartir" onClick={compartir} aria-live="polite">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M12 15V3M6.5 8.5 12 3l5.5 5.5M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/>
            </svg>{accion}
          </button>
        </div>
        <div className="nombre">
          <h1>Germán Bartoli</h1>
          <a href={perfil.source}>@bartoligerman497</a>
        </div>
        <div className="chats">
          <h2>Chats de Codex</h2>
          <div className="valor"><strong>{chats}</strong><small>{perfil.stats[4][1]} de racha</small></div>
        </div>
        <dl>{perfil.stats.slice(0, 4).map(([titulo, valor]) =>
          <div key={titulo}><dt>{titulo}</dt><dd>{valor}</dd></div>)}</dl>
        <Actividad />
      </div>
    </article>
    <Graficos mensajes={mensajes} />
  </main>;
}
