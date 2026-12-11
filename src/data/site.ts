/**
 * Contenido del sitio.
 * Los textos viven en `site.json` para que el panel de administración
 * pueda editarlos sin tocar código: aquí solo quedan los tipos.
 */

import siteData from './site.json';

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

export const site = siteData as unknown as SiteConfig;
