import type { APIRoute } from 'astro';

/**
 * Sitemap generado en el build: lleva el lastmod real de cada deploy, que es lo
 * que usa el buscador para decidir cuándo volver. La versión estática se quedaba
 * sin fecha y por eso el crawler no sabía si había cambiado algo.
 */
export const GET: APIRoute = ({ site }) => {
  const base = (site?.href ?? 'https://zarison.cl/').replace(/\/$/, '');
  const hoy = new Date().toISOString().slice(0, 10);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${base}/</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
