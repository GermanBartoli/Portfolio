<p align="center"><img src="public/favicon.svg" alt="Germán Bartoli · Portfolio" width="104" /></p>

<h1 align="center">Germán Bartoli · Portfolio</h1>

<p align="center"><strong>Proyectos, recorrido y actividad de desarrollo en un portfolio construido con Astro.</strong></p>

<p align="center">
  <a href="https://github.com/GermanBartoli/Portfolio/releases"><img src="https://img.shields.io/github/v/release/GermanBartoli/Portfolio?label=versi%C3%B3n&amp;style=flat-square&amp;color=495f34" alt="Última versión publicada" /></a>
  <img src="https://img.shields.io/badge/Proyecto-Astro-495f34?style=flat-square" alt="Proyecto · Astro" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-Cuaderno%20personal-495f34?style=flat-square" alt="Función · Cuaderno personal" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-Actividad%20de%20GitHub-495f34?style=flat-square" alt="Función · Actividad de GitHub" />
  <a href="https://github.com/GermanBartoli/Portfolio"><img src="https://img.shields.io/badge/GitHub-GermanBartoli-181717?logo=github" alt="Repositorio" /></a>
  <a href="https://github.com/GermanBartoli/Portfolio/actions/workflows/validar.yml"><img src="https://github.com/GermanBartoli/Portfolio/actions/workflows/validar.yml/badge.svg" alt="Verificaciones" /></a>
</p>

<p align="center">
  <a href="https://germanbartoli.pages.dev/">Abrir en Cloudflare</a> ·
  <a href="https://germanbartoli.github.io/Portfolio/">Abrir en GitHub Pages</a> ·
  <a href="#primeros-pasos">Empezar</a> ·
  <a href="#mapa-del-repositorio">Mapa del repositorio</a> ·
  <a href="#autoría-de-esta-documentación">Autoría</a>
</p>

![Vista del proyecto: Germán Bartoli · Portfolio](docs/images/vista-actual.jpg)

*Captura de la página publicada, tomada el 9 de noviembre de 2026. Conservada sin redimensionar ni recomprimir.*

## Documentación dentro del portfolio

Cada ficha carga el HTML del README público directamente desde GitHub, con imágenes, instalación, tutorial y enlaces. Las modificaciones del README aparecen sin recompilar el portfolio, con una caché de hasta 5 minutos. Si la API falla, consulta también la página pública del repositorio. Si el documento no está disponible, se muestra un aviso y el enlace original.

## Primeros pasos

1. Recorré Proyectos para abrir demostraciones y repositorios.
2. Explorá las secciones Codex y WakaTime; las cifras indican actividad registrada, no una medición de calidad.
3. Para mantener el sitio, usá la guía de desarrollo y la estructura de contenido de este README.

## Enlaces

- [Sitio publicado en Cloudflare Pages](https://germanbartoli.pages.dev/)
- [Repositorio en GitHub](https://github.com/GermanBartoli/Portfolio)

Un espacio para reunir software, proyectos, videos y el recorrido detrás del código.

**Sitio:** [germanbartoli.pages.dev](https://germanbartoli.pages.dev) · **Archivo:** [Portfolio-legacy](https://github.com/GermanBartoli/Portfolio-legacy)

## Base tecnológica

Astro genera páginas HTML rápidas y optimizadas; TypeScript organiza los datos y las interacciones. CSS maneja la composición, animaciones y adaptación a celulares. Cloudflare Pages publica los archivos y FormSubmit recibe los mensajes mediante un identificador anónimo, sin exponer el destinatario.

## Desarrollo

Requisitos: Node.js 26.15.0 LTS y pnpm. La validación automática usa la misma versión principal.

```powershell
pnpm install --frozen-lockfile
pnpm run dev
pnpm test
pnpm run build
```

`pnpm run dev` abre el sitio local en `http://127.0.0.1:4321`. Los envíos reales del formulario se prueban desde el dominio público: FormSubmit activa cada origen por separado. Para probar la API alternativa: `pnpm exec wrangler pages dev dist`, con `CONTACT_RECIPIENT` en un archivo `.dev.vars` ignorado por Git.

## Estructura

```text
src/
  components/       Formulario, tarjetas de proyectos y presencia
  data/             Proyectos, trayectoria, redes y videos
  layouts/          Documento, SEO y navegación compartida
  pages/            Inicio, proyectos individuales, 404 y sitemap
  scripts/          Interacciones, contacto y cliente Lanyard
  styles/           Sistema visual y diseño adaptable
public/
  images/           Imágenes de proyectos optimizadas a WebP
  _worker.js        API alternativa de contacto; no usada por el formulario público
  _headers          Cabeceras de seguridad
  _routes.json      El Worker solo recibe rutas /api/*
tests/              Pruebas del formulario
docs/               Arquitectura, contenido y verificación
scripts/            Utilidades de publicación
.github/workflows/  Validación y publicación continua
```

## Agregar contenido

- **Proyecto:** agregá un objeto en `src/data/projects.ts`. Su página se genera automáticamente. `featured` lo muestra en la selección principal; los demás aparecen en el archivo. Optimizá su imagen y guardala en `public/images/`.
- **Trayectoria, redes o videos:** editá `src/data/profile.ts`.
- **Nueva página:** agregá un archivo en `src/pages/` usando `Layout.astro`.
- **Diseño:** las variables de color y tipografía están al comienzo de `src/styles/global.css`.

## Discord en vivo

La tarjeta usa la API pública y el WebSocket de [Lanyard](https://github.com/Phineas/lanyard). Incluye avatar, decoración disponible, nombre, estado, estado personalizado, actividades, carátula y tiempos. Reconecta con espera progresiva y libera conexiones al navegar. Al perder conectividad muestra un estado no disponible; no inventa una presencia online.

El usuario debe permanecer en el servidor de Lanyard y compartir su actividad. Insignias, colección de juegos, amigos y algunas decoraciones privadas de Discord no están disponibles en su API. El marco dorado del sitio es una interpretación visual, no una captura estática del perfil.

## Formulario y privacidad

El formulario público envía directamente por AJAX a FormSubmit, igual que el sitio de Marco Bartoli Fit. Usa un identificador anónimo activado por el propietario, validación del navegador, campo trampa y las protecciones del proveedor. El correo real no aparece en HTML, JavaScript cliente ni documentación pública. Si no hay JavaScript, el formulario usa el envío HTML convencional.

Se conserva `POST /api/contact` como API alternativa: valida origen, tamaño, campos y un límite atómico de dos intentos por IP con D1. El destinatario de esa API es el secreto `CONTACT_RECIPIENT` de Cloudflare. Esta ruta encontró limitaciones del proveedor al enviar desde el servidor y **no es la ruta del formulario público**.

D1 reserva cada intento antes de enviar el mensaje. Las solicitudes concurrentes comparten el mismo contador.

## Publicación

Proyecto Cloudflare Pages: `germanbartoli`, rama de producción `main`.

```powershell
pnpm test
pnpm run build
pnpm exec wrangler login
pnpm run deploy
```

Cada push a `main` ejecuta las pruebas, genera el sitio y publica en Cloudflare Pages mediante GitHub Actions. Los pull requests y las demás ramas ejecutan las validaciones sin modificar producción. También se puede iniciar el workflow manualmente desde Actions.

El repositorio requiere el secreto de Actions `CLOUDFLARE_API_TOKEN`, con permiso **Account → Cloudflare Pages → Edit**, limitado a la cuenta del proyecto. Nunca guardarlo en el código. Si falta, el workflow falla con un mensaje explícito y conserva el sitio publicado. Configurar `CONTACT_RECIPIENT` como secreto de Cloudflare y conservar el binding D1 `CUPO_CONTACTO` de la API alternativa.

La implementación sigue la [guía oficial de publicación continua con carga directa](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).

## Música y ubicación

`CodingMusic.astro` contiene la playlist que uso para programar, con reproductor de Spotify sin reproducción automática. `Location.astro` muestra el mapa general de Villa Allende recuperado del portfolio anterior, sin dirección particular. Ambos embeds cargan de forma diferida y ofrecen enlaces para abrir el servicio directamente.

## Actividad y experiencia

- `Activity.astro` presenta Codex y WakaTime debajo de Inicio, con enlaces propios en la navegación.
- `src/data/codex.json` contiene una captura del perfil de ChatGPT consultado el 29/10/2026. Los importes diarios son los valores redondeados de sus tooltips, no una API en vivo. Las vistas semanal y acumulada se calculan a partir de estos valores; el acumulado puede diferir ligeramente del total del perfil por redondeo. Para actualizarlo, consultar el perfil con sesión y reemplazar el archivo, su fecha y las estadísticas visibles. Nunca guardar cookies o tokens de ChatGPT.
- `/api/activity/wakatime` consulta únicamente dos recursos públicos de WakaTime, sin credenciales, y almacena la respuesta 15 minutos en caché. El navegador actualiza al abrir la página y cada 15 minutos mientras esté visible. Se muestran horas, promedio, calendario, lenguajes, editores, sistemas, categorías y modelos de IA; se excluyen proyectos, archivos y datos de cuenta. El calendario público de WakaTime contiene estimaciones, no tiempos exactos.
- `FidelityGallery.astro` reúne enlaces a FidelIA y Fidelitytools, el video del equipo y ocho fotos originales. El retrato se conserva por separado en `public/images/profile/`. La galería permite ampliar, avanzar y retroceder, cerrar con Escape y recuperar el foco.
- El video del equipo también está en «Ideas en movimiento». La historia ocupa todo el ancho y su encabezado ya no es fijo.

## Documentación

- [Arquitectura y decisiones](docs/ARQUITECTURA.md)
- [Origen del contenido](docs/CONTENIDO.md)
- [Verificaciones](docs/VERIFICACION.md)
- [Cómo contribuir](CONTRIBUTING.md)
- [Historial](CHANGELOG.md)

## Autor

Creado por [German Bartoli](https://github.com/GermanBartoli). Código bajo licencia MIT. Las imágenes de proyectos y marcas mantienen sus derechos originales; ver [créditos](docs/CONTENIDO.md).

## Mapa del repositorio

- [package.json](<package.json>)
- [CONTRIBUTING.md](<CONTRIBUTING.md>)
- [LICENSE](<LICENSE>)
- [docs/index.html](<docs/index.html>)
- [docs/ARQUITECTURA.md](<docs/ARQUITECTURA.md>)
- [docs/CALIDAD-IMAGENES.md](<docs/CALIDAD-IMAGENES.md>)
- [docs/CONTENIDO.md](<docs/CONTENIDO.md>)

## Autoría de esta documentación

Repositorio mantenido por [Germán Bartoli](https://github.com/GermanBartoli). Guía revisada y actualizada con **Codex**, coautor de esta actualización documental. Los autores, colaboradores, licencias y recursos de terceros conservan sus créditos originales.

Los commits de esta revisión incluyen `Co-authored-by: Codex <noreply@openai.com>`; esta atribución no modifica la autoría del historial anterior.

<!-- firma-german-bartoli -->
<p align="center">
  <a href="https://germanbartoli.pages.dev/">
    <img src="docs/autor/german-bartoli.webp" alt="German Bartoli — Developer" width="96" height="96" /><br />
    Hecho por Germán Bartoli · Ver portfolio
  </a>
</p>

## Actualizar dependencias

Ejecutar `pnpm outdated` para revisar las dependencias. El build usa TypeScript 7.1 beta y el adaptador oficial `@astrojs/ts-content-mapper` para verificar los componentes Astro y los archivos TypeScript en una sola pasada. Al actualizar TypeScript, conservar la versión 7.1 o superior.

## Guías y comunidad

[Guía de uso](GUIA_DE_USO.md) · [Preguntas frecuentes](PREGUNTAS_FRECUENTES.md) · [Cómo colaborar](CONTRIBUTING.md) · [Código de conducta](CODE_OF_CONDUCT.md)
