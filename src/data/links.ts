import linksData from './links.json';
import type { IconName } from '../lib/icons';

export interface FlyerLink {
  /** Título grande del flyer */
  label: string;
  /** Línea pequeña opcional */
  sub?: string;
  /** Destino: https://…, #ancla o mailto:… */
  url: string;
  icon: IconName;
  /** Destacado en rosa con punto pulsante */
  featured?: boolean;
}

/**
 * Enlaces principales del hub, en orden de aparición.
 * Los `mailto:` no se abren en pestaña nueva; el resto sí.
 * El contenido vive en `links.json` para que se edite desde el panel.
 */
export const links = linksData as FlyerLink[];
