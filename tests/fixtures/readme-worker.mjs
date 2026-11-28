import { getProjectReadme } from '../../public/readmes.mjs';

// GitHub simulado para probar la respuesta pública con el analizador HTML de Workers.
globalThis.fetch = async (_url, opciones) => {
  if (opciones.headers.Accept === 'application/vnd.github+json') {
    return Response.json({
      html_url: 'https://github.com/autor/repo/blob/main/README.md',
      download_url: 'https://raw.githubusercontent.com/autor/repo/main/README.md',
    });
  }
  return new Response('<h2>Guía</h2><IFRAME title="Marco">contenido interno</IFRAME><p>Fin</p><iframe>sin cierre');
};

export default { fetch: solicitud => getProjectReadme(solicitud) };
