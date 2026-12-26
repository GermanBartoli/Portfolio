# Portfolio personal

Antes de publicar, leer [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).

Cada push a main publica automáticamente en Cloudflare Pages después de las pruebas y el build. Un commit local no publica. No es necesario un despliegue manual. Preservar CRLF.

## Proyectos visibles

Mantené a Bartoli Jobs y su captura fuera del sitio salvo pedido expreso de Germán.

Mostrá por separado los proyectos activos y las ocho fichas históricas de «Otros proyectos» (2022 y 2024). Conservá esas fichas tal cual. Los repositorios históricos quedan fuera del mantenimiento y del trabajo con IA. No modifiques su código ni hagas commits en ellos.

## Desarrollo y verificación

Las páginas de Astro están en `src/pages`, los componentes en `src/components` y los datos en `src/data`. Para cambios en el contacto o la actividad de GitHub, revisá también `public/_worker.js` y las pruebas correspondientes en `tests`.

Corré `pnpm test` y `pnpm run build`. El build comprueba Astro y TypeScript. Si cambiás rutas o enlaces, probá también la copia que se sirve desde la subcarpeta de GitHub Pages.

Consultá los pasos de publicación en [el flujo de GitHub Actions](.github/workflows/validar.yml). Para verificar los dos sitios publicados, seguí [la guía de publicación](docs/PUBLICACION.md).

## Sincronización de Codex

Ante cualquier cambio del perfil o de `/codex/`, revisá y actualizá en conjunto [Portfolio](https://github.com/GermanBartoli/Portfolio) y [actualizador-portfolio-codex](https://github.com/GermanBartoli/actualizador-portfolio-codex). Contrastá las métricas con la aplicación, sus fechas de corte y los últimos 7 y 30 días. Conservá el historial y publicá solo agregados, sin títulos de chats, identificadores, credenciales ni datos de facturación.

Probá el lanzador manual de Windows y el flujo compartido `actualizar.yml` de GitHub Actions. Mantené la programación diaria solo en la nube a las 08:00 de Argentina. Comprobá las pruebas, el build, la última fecha con actividad y los datos publicados en Cloudflare Pages y GitHub Pages. Al terminar, sincronizá la copia local sin sobrescribir cambios propios de Germán.
