export interface Project {
  slug: string;
  repositorio?: string;
  title: string;
  category: 'Extensiones' | 'Web' | 'Software';
  year: number;
  description: string;
  stack: string[];
  image?: string;
  imageNote?: string;
  website?: string;
  featured?: boolean;
  privateRepo?: boolean;
}

// Orden editorial: proyectos recientes primero; el archivo conserva el recorrido anterior.
export const projects: Project[] = [
  {
    slug: 'GermanPulsoWindows',
    title: 'Germán Pulso para Windows',
    category: 'Software',
    year: 2026,
    description: 'Widgets para Windows 11 que muestran la cuota disponible de Codex y cuándo se renueva, con la sesión de cada usuario. También muestran temperaturas de CPU, GPU y RAM.',
    stack: ['C#', '.NET 10', 'WPF', 'Windows App SDK'],
    image: '/images/german-pulso-windows.svg',
    imageNote: 'Widgets de Germán Pulso en el escritorio, la bandeja y el panel de Windows.',
    website: 'https://github.com/GermanBartoli/GermanPulsoWindows/releases/latest',
    featured: true,
  },
  {
    slug: 'german-opgg-refresh',
    title: 'German OPGG Refresh',
    category: 'Extensiones',
    year: 2026,
    description: 'Pulsa Actualizar al visitar un perfil de League of Legends en OP.GG. Reconoce los cambios de jugador en la misma pestaña y respeta el tiempo de espera del sitio.',
    stack: ['JavaScript', 'Manifest V3'],
    website: 'https://github.com/GermanBartoli/german-opgg-refresh/releases/latest',
    featured: true,
  },
  {
    slug: 'franco-a-platino',
    title: 'Franco a Platino',
    category: 'Web',
    year: 2026,
    description: 'La crónica de la partida en la que Franco llegó a Platino IV con Leona en League of Legends. Reúne el marcador final, la pantalla de victoria y las capturas del ascenso.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Cloudflare Pages'],
    image: '/images/franco-a-platino.png',
    imageNote: 'Portada de Franco a Platino con Leona de fondo, el título del ascenso y los once participantes de Discord',
    website: 'https://franco-a-platino.pages.dev/',
    featured: true,
  },
  {
    slug: 'marco-rifa',
    title: 'Rifa a beneficio de Marco',
    category: 'Web',
    year: 2026,
    description: 'Una rifa para ayudar a Marco Bartoli a competir. El sitio presenta los premios y los comercios que los aportaron, y permite elegir un número para participar.',
    stack: ['TypeScript', 'Cloudflare Workers', 'D1'],
    image: '/images/marco-rifa.png',
    imageNote: 'Retrato de Marco Bartoli utilizado en la portada de la rifa',
    website: 'https://marco-sorteo.bartoligerman497.workers.dev/',
    featured: true,
  },
  {
    slug: 'CodexPulse',
    title: 'Codex Pulse',
    category: 'Software',
    year: 2026,
    description:
      'Aplicación Android para ver cuánto queda de la cuota de Codex y cuándo se renueva. Incluye cinco widgets, vistas previas, estilos individuales e historial local, con la sesión cifrada en el teléfono.',
    stack: ['Kotlin', 'Jetpack Compose', 'Glance', 'WorkManager', 'Android Keystore'],
    image: '/images/codex-pulse.svg',
    imageNote: 'Presentación ilustrativa de Codex Pulse con datos de ejemplo; no muestra una cuenta real',
    website: 'https://github.com/GermanBartoli/CodexPulse/releases/tag/v0.5.1',
    featured: true,
  },
  {
    slug: 'WinGer',
    title: 'WinGer',
    category: 'Software',
    year: 2026,
    description:
      'Aplicación de escritorio para buscar y actualizar programas con WinGet, consultar Microsoft Store y revisar los instaladores con VirusTotal. Conserva resultados, historial y preferencias en una interfaz nativa de Windows.',
    stack: ['C#', '.NET 10', 'WinUI 3', 'WinGet', 'VirusTotal'],
    image: '/images/winger.svg',
    imageNote: 'Guía visual de WinGer; esquema de funciones, no una captura de la aplicación',
    website: 'https://github.com/GermanBartoli/WinGer/releases',
    featured: true,
  },
  {
    slug: 'german-gastos',
    title: 'Germán Gastos',
    category: 'Web',
    year: 2026,
    description:
      'Un espacio privado para organizar gastos fijos, registrar pagos y revisar los pendientes de cada mes. Separa ARS y USD, conserva el historial y permite exportar respaldos.',
    stack: ['React', 'TypeScript', 'Cloudflare Workers', 'D1'],
    image: '/images/german-gastos.png',
    imageNote: 'Cabecera de Germán Gastos, sin importes ni datos financieros personales',
    website: 'https://german-gastos.bartoligerman497.workers.dev/',
    featured: true,
    privateRepo: true,
  },
  {
    slug: 'trello-focus',
    title: 'Trello Focus',
    category: 'Extensiones',
    year: 2026,
    description:
      'Aplicación web y extensión de Chrome para trabajar con foco en Trello: sesiones, registro de tiempo, estadísticas e historial editable. Funciona desde la web sin instalar nada; la extensión agrega un panel dentro de las tarjetas.',
    stack: ['React', 'TypeScript', 'Manifest V3', 'Vite', 'Cloudflare'],
    image: '/images/trello-focus.png',
    imageNote: 'Panel de Trello Focus con una tarjeta y datos de demostración',
    website: 'https://trello-focus.pages.dev/',
    featured: true,
  },
  {
    slug: 'brujula-bursatil',
    title: 'Brújula Bursátil',
    category: 'Web',
    year: 2026,
    description:
      'Una plataforma para seguir acciones y CEDEARs, organizar una cartera multimoneda y explorar gráficos, noticias y análisis con inteligencia artificial. Los datos de la cartera se guardan en el navegador.',
    stack: ['React', 'TypeScript', 'Cloudflare'],
    image: '/images/brujula-bursatil.png',
    imageNote: 'Captura del panel de mercados de Brújula Bursátil',
    website: 'https://brujula-bursatil.pages.dev/',
    featured: true,
  },
  {
    slug: 'rift-sanctum',
    title: 'Rift Sanctum',
    category: 'Web',
    year: 2026,
    description:
      'Un santuario personal de League of Legends: perfil de invocador, logros y una colección de fondos, íconos y marcos para personalizar su apariencia en el navegador.',
    stack: ['HTML', 'JavaScript', 'Cloudflare'],
    image: '/images/rift-sanctum.png',
    imageNote: 'Captura del perfil personalizable de Rift Sanctum',
    website: 'https://rift-sanctum.pages.dev/',
    featured: true,
  },
  {
    slug: 'forja-del-invocador',
    title: 'Forja del Invocador',
    category: 'Web',
    year: 2026,
    description:
      'Una armería para aprender los objetos de League of Legends: catálogo en cuatro idiomas, filtros, recetas y minijuegos con progreso local.',
    stack: ['HTML', 'JavaScript', 'Cloudflare'],
    image: '/images/forja-del-invocador.png',
    imageNote: 'Captura del sitio Forja del Invocador',
    website: 'https://forja-del-invocador.pages.dev/',
    featured: true,
  },
  {
    slug: 'obs-recording-beep',
    title: 'OBS Recording Beep',
    category: 'Software',
    year: 2026,
    description:
      'Un aviso sonoro para saber cuándo empieza, se pausa y termina una grabación en OBS Studio. Pequeña herramienta, una necesidad concreta.',
    stack: ['Lua', 'OBS Studio', 'Windows'],
    image: '/images/obs.png',
    featured: true,
  },
  {
    slug: 'MarcoBartoliFit',
    title: 'Marco Bartoli Fit',
    category: 'Web',
    year: 2026,
    description:
      'Un espacio digital para el coaching online: entrenamiento basado en ciencia, videos y una conexión directa con la comunidad.',
    stack: ['JavaScript', 'CSS', 'Cloudflare'],
    image: '/images/marco.png',
    website: 'https://marcobartolifit.pages.dev',
    featured: true,
  },
  {
    slug: 'crecer-coach-laboral',
    title: 'CRecer · Celeste Rivero',
    category: 'Web',
    year: 2026,
    description:
      'Un espacio de coaching laboral para conocer a Celeste, explorar sus servicios y descubrir sus publicaciones de Instagram y LinkedIn.',
    stack: ['HTML', 'JavaScript', 'Cloudflare'],
    image: '/images/crecer.png',
    imageNote: 'Captura del sitio CRecer',
    website: 'https://crecer-coach-laboral.pages.dev',
    featured: true,
  },
  {
    slug: 'CupidoDigitttal',
    title: 'Cupido Digitttal',
    category: 'Web',
    year: 2026,
    description:
      'El sitio de un estudio creativo de Córdoba. Identidad, contenido y estrategia en una experiencia visual con personalidad.',
    stack: ['HTML', 'JavaScript', 'Cloudflare'],
    image: '/images/cupido.png',
    website: 'https://cupido-digitttal.pages.dev',
    featured: true,
  },
  {
    slug: 'Discord-Rich-Presence',
    title: 'Discord Rich Presence',
    category: 'Extensiones',
    year: 2026,
    description:
      'YouTube Music en tu perfil de Discord. Extensión de Chrome con controles de privacidad y un conector local para Windows.',
    stack: ['JavaScript', 'Node.js', '.NET'],
    image: '/images/discord.png',
    imageNote: 'Identidad de la extensión',
    featured: true,
  },
  {
    slug: 'aqw-wiki-item-preview',
    title: 'AQW Wiki Item Preview',
    category: 'Extensiones',
    year: 2026,
    description:
      'Descubrir objetos sin abrir decenas de pestañas. Vistas previas y miniaturas directamente en las tablas de AQW Wiki.',
    stack: ['JavaScript', 'Chrome MV3'],
    image: '/images/aqw.png',
    featured: true,
  },
  {
    slug: 'premid-youtube-music-sync',
    title: 'YouTube Music Sync',
    category: 'Extensiones',
    year: 2026,
    description:
      'Una actividad comunitaria de PreMiD que mantiene canción, pausa y tiempos de YouTube Music sincronizados con Discord.',
    stack: ['TypeScript', 'PreMiD'],
    image: '/images/premid.png',
    imageNote: 'Interfaz de PreMiD utilizada como referencia',
    featured: true,
  },
  {
    slug: 'gallerypro',
    title: 'GalleryPRO',
    category: 'Extensiones',
    year: 2026,
    description:
      'Más claridad para tu biblioteca de Google Fotos. Encontrá fotos sin álbum y recorré una galería con filtros, sin modificar tus archivos.',
    stack: ['JavaScript', 'Chrome MV3'],
    image: '/images/gallery.png',
    imageNote: 'Identidad visual de GalleryPRO',
    featured: true,
  },
  {
    slug: 'SqlBulkCopy-Adapter-CSharp',
    title: 'SqlBulkCopy Adapter',
    category: 'Software',
    year: 2024,
    description:
      'Proyecto en C# sobre SQLDataAdapter y SqlBulkCopy, acompañado por una comparación en video.',
    stack: ['C#', 'SQL Server', 'SQLDataAdapter'],
  },
  {
    slug: 'Bootstrap4-Course-Platzi',
    title: 'Bootstrap · Platzi',
    category: 'Web',
    year: 2022,
    description:
      'Proyecto de aprendizaje de interfaces web y diseño adaptable con Bootstrap.',
    stack: ['HTML', 'CSS', 'Bootstrap'],
    website: 'https://germanbartoli.github.io/Bootstrap4-Course-Platzi/',
  },
  {
    slug: 'Library-CSharp-MySQL',
    title: 'Library',
    category: 'Software',
    year: 2022,
    description:
      'Aplicación web de biblioteca construida con ASP.NET 6, Razor MVC y MySQL.',
    stack: ['C#', 'ASP.NET', 'MySQL'],
  },
  {
    slug: 'Academic-System-DevSpirit',
    title: 'Academic System',
    category: 'Software',
    year: 2022,
    description:
      'Sistema académico web desarrollado con C#, ASP.NET MVC y MySQL.',
    stack: ['C#', '.NET 6', 'MySQL'],
    website: 'https://sistemasisi.com/',
  },
  {
    slug: 'Final-Project-TUP-UTN',
    title: 'Proyecto final · UTN',
    category: 'Software',
    year: 2022,
    description:
      'Aplicación de escritorio realizada como proyecto final de la Tecnicatura Universitaria en Programación.',
    stack: ['Java', 'SQL Server'],
  },
  {
    slug: 'UTN-Academy',
    title: 'UTN Academy',
    category: 'Software',
    year: 2022,
    description:
      'Aplicación web de academia desarrollada con Java y SQL Server.',
    stack: ['Java', 'SQL Server'],
  },
  {
    slug: 'Bitsion-Fictitious-SA',
    repositorio: 'Fictitious-SA',
    privateRepo: true,
    title: 'Empresa Ficticia S.A.',
    category: 'Software',
    year: 2022,
    description:
      'Proyecto del portfolio original. Se conserva como parte de mi recorrido de desarrollo.',
    stack: ['Proyecto de archivo'],
  },
  {
    slug: 'Da-Vinci-Code-Manager',
    privateRepo: true,
    title: 'Da Vinci Code Manager',
    category: 'Software',
    year: 2022,
    description:
      'Proyecto de gestión de museo del portfolio original. Una pieza de mis primeros trabajos.',
    stack: ['Proyecto de archivo'],
  },
];
