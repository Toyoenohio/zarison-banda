import { links } from '../data/links';
import { site } from '../data/site';

/** Perfiles oficiales del grupo, para `sameAs`. */
const socialProfiles = links
  .map((link) => link.url)
  .filter((url) => url.startsWith('http') && /instagram|tiktok/i.test(url));

/** Álbum oficial (mismo destino que el CTA del hero). */
const albumUrl = site.ctaPrimary.url;

/** Integrantes con su rol, tal como están publicados en la ficha del sitio. */
const miembros = [
  { '@type': 'Person', name: 'Eduardo Zarhi', roleName: 'voz' },
  { '@type': 'Person', name: 'Cristián Olivos', roleName: 'guitarra' },
  { '@type': 'Person', name: 'Pablo Castro', roleName: 'guitarra' },
  { '@type': 'Person', name: 'Javier Martínez', roleName: 'batería' },
  { '@type': 'Person', name: 'Jose Gatica', roleName: 'bajo' },
];

/**
 * Datos estructurados schema.org del hub: grupo musical + álbum.
 *
 * No se emiten `MusicEvent`: las fechas del sitio son parte de la parodia y
 * declarar eventos inexistentes es justo lo que Google penaliza. Cuando la
 * banda confirme fechas reales, se agregan una por una con URL propia.
 */
export function buildJsonLd(siteUrl: string) {
  const base = siteUrl.replace(/\/$/, '');
  const groupId = `${base}/#zarison`;
  const albumId = `${base}/#partir-de-zero`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MusicGroup',
        '@id': groupId,
        name: 'Zarison',
        alternateName: site.name,
        url: siteUrl,
        email: site.email,
        description:
          'Banda chilena de rock alternativo originaria de Santiago. Su sonido cruza el garage rock, el indie y la experimentación sonora, con guitarras al frente.',
        genre: ['Rock alternativo', 'Garage rock', 'Indie rock', 'Rock chileno'],
        foundingLocation: { '@type': 'Place', name: 'Santiago, Chile' },
        foundingDate: '2017',
        member: miembros,
        sameAs: socialProfiles,
        album: { '@id': albumId },
      },
      {
        '@type': 'MusicAlbum',
        '@id': albumId,
        name: 'Partir de Zero',
        url: albumUrl,
        byArtist: { '@id': groupId },
        datePublished: '2026-07-31',
        numTracks: 10,
        inLanguage: 'es',
        image: `${base}/og-zarison.jpg`,
      },
    ],
  };
}
