import showsData from './shows.json';

export interface Show {
  /** Fecha en formato YYYY-MM-DD */
  date: string;
  city: string;
  venue: string;
  note?: string;
  /** Estado que se pinta a la derecha: "PRONTO", "AGOTADO*", "ENTRADAS ¿?"… */
  status: string;
  /** Pinta el estado como sello rotado en vez de texto plano */
  stamp?: boolean;
}

/**
 * Fechas de la gira. Las que ya pasaron se ocultan solas
 * (en el build y también al cargar la página).
 * El contenido vive en `shows.json` para que se edite desde el panel.
 */
export const shows = showsData as Show[];
