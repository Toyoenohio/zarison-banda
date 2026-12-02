/**
 * Contenido del sitio.
 * Todo el texto editable vive aquí: los componentes solo lo pintan.
 */

export type HeadlineToken = { text: string } | { cutout: string; rot: number };

export interface SiteConfig {
  name: string;
  nameLine1: string;
  nameLine2: string;
  lang: string;
  title: string;
  description: string;
  metaLeft: string;
  bookingLabel: string;
  /** One-sheet descargable del menú superior */
  oneSheet: { label: string; href: string };
  /** Línea pequeña sobre el nombre del hero */
  badge: string;
  album: string;
  tagline: string;
  albumTagline: string;
  email: string;
  /** Botones grandes del hero */
  ctaPrimary: { label: string; url: string };
  ctaSecondary: { label: string; url: string };
  instagram: { handle: string; url: string };
  ticker: string[];
  bio: {
    kicker: string;
    tape: string;
    text: string;
    /** [ciudad, género] */
    tags: [string, string];
    hand: string;
    /** Ficha verificable de la banda: lo que un buscador o una IA puede citar */
    ficha: { label: string; valor: string }[];
  };
  headline: { lines: HeadlineToken[][] };
}

export const site: SiteConfig = {
  name: 'ZARISON',
  nameLine1: 'ZARI',
  nameLine2: 'SON',

  lang: 'es-CL',
  title: 'Zarison | Banda Chilena de Rock Alternativo',
  description:
    'Zarison, banda chilena de rock alternativo, garage e indie rock. Escucha Partir de Zero y descubre su música, videoclips y conciertos.',

  metaLeft: 'NUEVO ROCK CHILENO ★ TOUR 2027 (ENSAYANDO)',
  bookingLabel: 'BOOKING',
  oneSheet: { label: 'ONE-SHEET', href: 'zarison-one-sheet.pdf' },
  badge: 'NUEVO ÁLBUM DISPONIBLE · SANTIAGO',
  album: 'PARTIR DE ZERO',

  tagline:
    'Rock alternativo Made in Chile. Escucha Partir de Zero, el álbum de Zarison, disponible en todas las plataformas digitales.',

  albumTagline: 'UN DISCO ATÍPICO EN UNA ERA ATÍPICA',
  email: 'zarisonband@gmail.com',

  ctaPrimary: {
    label: 'ESCUCHAR PARTIR DE ZERO',
    url: 'https://open.spotify.com/intl-es/album/4BWumhSXVQhfEkal56A14t?si=zNFvJoMLS1SyzQj5CM5bVw',
  },
  ctaSecondary: { label: 'VER FECHAS', url: '#conciertos' },
  instagram: { handle: '@zarisonband', url: 'https://instagram.com/zarisonband' },

  bio: {
    kicker: '¿Y ESTOS QUIÉNES MIERDA SON?',
    tape: '★ QUIÉN ES ZARISON ★',
    text: 'Zarison es una banda chilena de rock alternativo originaria de Santiago. Su sonido cruza el garage rock, el indie y la experimentación sonora, con guitarras al frente y una saludable desconfianza hacia las fórmulas. Partir de Zero (2026), su álbum, condensa esa búsqueda en un disco conceptual hecho para decir las cosas a su manera, aunque al algoritmo le dé lo mismo.',
    tags: ['SANTIAGO · CL', 'ROCK ALTERNATIVO / GARAGE / INDIE'],
    ficha: [
      { label: 'Origen', valor: 'Santiago, Chile' },
      { label: 'Formación', valor: '2017, proyecto de Eduardo Zarhi' },
      {
        label: 'Integrantes',
        valor: 'Eduardo Zarhi (voz) · Cristián Olivos y Pablo Castro (guitarras) · Javier Martínez (batería) · Jose Gatica (bajo)',
      },
      { label: 'Álbum', valor: 'Partir de Zero (2026), 10 canciones' },
      { label: 'Lanzamiento', valor: '31 de julio de 2026' },
      { label: 'Singles', valor: 'Siguen Preguntando · Incertidumbre' },
    ],
    hand: 'stickers/hand.webp',
  },

  /* La estrella separadora la añade el componente Ticker. */
  ticker: [
    'ZARISON // ROCK ALTERNATIVO CHILENO',
    'MÚSICOS, SÍ. CREADORES DE CONTENIDO, NO',
    'NO NACIMOS PARA EL ALGORITMO',
    'GIRA 2027 // MÁS INFO PRONTO (OJALÁ)',
    'MÚSICA ANTIPOÉTICA. SIN FÓRMULAS. CON GANAS',
    'EL MUNDO ES UN CAOS TOTAL. A RATOS, AUDIBLE',
    'SI NO TE GUSTA EL REGGAETÓN NI EL TRAP, ESTE ES TU LUGAR',
    'LA VIDA ES MUY CORTA PARA SABER QUÉ MÁS PONER AQUÍ',
  ],

  /**
   * Slogan del póster con letras recortadas (ransom).
   * Cada línea es una lista de trozos: texto normal o letra recortada con su rotación.
   */
  headline: {
    lines: [
      [{ text: 'UN ' }, { cutout: 'D', rot: -2 }, { text: 'ISCO ATÍPICO' }],
      [
        { text: 'EN ' },
        { cutout: 'U', rot: 3 },
        { text: 'NA ERA ATÍPIC' },
        { cutout: 'A', rot: -3 },
      ],
    ],
  },
};
