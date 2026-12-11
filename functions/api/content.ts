/**
 * Lectura y guardado del contenido.
 * GET  → devuelve site/shows/links y el sha de cada archivo.
 * POST → valida y hace commit solo de lo que cambió, al repo de GitHub.
 */
import { json, sesionValida, type Env } from './_auth';

const ARCHIVOS = ['site', 'shows', 'links'] as const;
type Archivo = (typeof ARCHIVOS)[number];

const RUTA: Record<Archivo, string> = {
  site: 'src/data/site.json',
  shows: 'src/data/shows.json',
  links: 'src/data/links.json',
};

const ICONOS = ['play', 'spotify', 'apple', 'youtube', 'instagram', 'tiktok', 'playlist', 'bag', 'mail', 'ticket', 'link'];

const repo = (env: Env) => env.GITHUB_REPO || 'Toyoenohio/zarison-banda';
const rama = (env: Env) => env.BRANCH || 'main';

const gh = (env: Env) => ({
  Authorization: `Bearer ${env.GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'zarison-panel',
});

const aB64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};

const deB64 = (s: string) => {
  const bin = atob(s.replace(/\s/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

async function leerArchivo(env: Env, archivo: Archivo) {
  const url = `https://api.github.com/repos/${repo(env)}/contents/${RUTA[archivo]}?ref=${rama(env)}`;
  const r = await fetch(url, { headers: gh(env) });
  if (!r.ok) throw new Error(`GitHub ${r.status} al leer ${RUTA[archivo]}`);
  const d = (await r.json()) as { content: string; sha: string };
  return { datos: JSON.parse(deB64(d.content)), sha: d.sha };
}

async function guardarArchivo(env: Env, archivo: Archivo, datos: unknown, sha: string, mensaje: string) {
  const r = await fetch(`https://api.github.com/repos/${repo(env)}/contents/${RUTA[archivo]}`, {
    method: 'PUT',
    headers: { ...gh(env), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: mensaje,
      content: aB64(JSON.stringify(datos, null, 2) + '\n'),
      sha,
      branch: rama(env),
    }),
  });
  if (!r.ok) {
    const detalle = await r.text();
    throw new Error(`GitHub ${r.status} al guardar ${RUTA[archivo]}: ${detalle.slice(0, 200)}`);
  }
  return (await r.json()) as { commit: { sha: string; html_url: string } };
}

/* ─────────────── validación ─────────────── */

const txt = (v: unknown, max: number) => typeof v === 'string' && v.length > 0 && v.length <= max;

function validarShows(v: unknown): string | null {
  if (!Array.isArray(v)) return 'shows debe ser una lista';
  if (v.length > 60) return 'demasiadas fechas';
  for (const [i, s] of v.entries()) {
    const f = s as Record<string, unknown>;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.date ?? ''))) return `fecha inválida en la fila ${i + 1}`;
    if (!txt(f.city, 80)) return `ciudad vacía o muy larga en la fila ${i + 1}`;
    if (!txt(f.venue, 120)) return `recinto vacío o muy largo en la fila ${i + 1}`;
    if (!txt(f.status, 60)) return `estado vacío o muy largo en la fila ${i + 1}`;
    if (f.note !== undefined && (typeof f.note !== 'string' || f.note.length > 400)) return `nota muy larga en la fila ${i + 1}`;
    if (f.stamp !== undefined && typeof f.stamp !== 'boolean') return `sello inválido en la fila ${i + 1}`;
  }
  return null;
}

function validarLinks(v: unknown): string | null {
  if (!Array.isArray(v)) return 'links debe ser una lista';
  if (v.length > 40) return 'demasiados enlaces';
  for (const [i, l] of v.entries()) {
    const f = l as Record<string, unknown>;
    if (!txt(f.label, 120)) return `título vacío o muy largo en el enlace ${i + 1}`;
    if (!txt(f.url, 500)) return `url vacía en el enlace ${i + 1}`;
    if (!/^(https?:\/\/|mailto:|#|\/)/.test(String(f.url))) return `url inválida en el enlace ${i + 1}`;
    if (!ICONOS.includes(String(f.icon))) return `ícono desconocido en el enlace ${i + 1}`;
    if (f.sub !== undefined && (typeof f.sub !== 'string' || f.sub.length > 200)) return `subtítulo muy largo en el enlace ${i + 1}`;
    if (f.featured !== undefined && typeof f.featured !== 'boolean') return `destacado inválido en el enlace ${i + 1}`;
  }
  return null;
}

function validarSite(v: unknown): string | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return 'site debe ser un objeto';
  const s = v as Record<string, any>;
  for (const k of ['name', 'title', 'description', 'badge', 'album', 'tagline', 'albumTagline', 'email']) {
    if (!txt(s[k], k === 'description' || k === 'tagline' ? 400 : 200)) return `campo ${k} vacío o muy largo`;
  }
  if (!Array.isArray(s.ticker) || s.ticker.length > 24 || s.ticker.some((t: unknown) => typeof t !== 'string' || t.length > 160))
    return 'ticker inválido';
  if (!s.bio || typeof s.bio !== 'object') return 'falta bio';
  if (!txt(s.bio.text, 2000)) return 'bio.text inválido';
  if (!Array.isArray(s.bio.ficha) || s.bio.ficha.length > 12) return 'ficha inválida';
  if (!s.ctaPrimary || !txt(s.ctaPrimary.label, 80) || !txt(s.ctaPrimary.url, 500)) return 'ctaPrimary inválido';
  return null;
}

/* ─────────────── handlers ─────────────── */

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  if (!(await sesionValida(request, env))) return json({ error: 'sin sesión' }, 401);
  try {
    const salida: Record<string, unknown> = {};
    const shas: Record<string, string> = {};
    await Promise.all(
      ARCHIVOS.map(async (a) => {
        const { datos, sha } = await leerArchivo(env, a);
        salida[a] = datos;
        shas[a] = sha;
      }),
    );
    return json({ ...salida, shas, repo: repo(env), rama: rama(env) });
  } catch (e) {
    return json({ error: String((e as Error).message) }, 502);
  }
};

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!(await sesionValida(request, env))) return json({ error: 'sin sesión' }, 401);

  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'JSON inválido' }, 400);
  }

  const errores: string[] = [];
  if ('shows' in cuerpo) errores.push(validarShows(cuerpo.shows) ?? '');
  if ('links' in cuerpo) errores.push(validarLinks(cuerpo.links) ?? '');
  if ('site' in cuerpo) errores.push(validarSite(cuerpo.site) ?? '');
  const reales = errores.filter(Boolean);
  if (reales.length) return json({ error: reales.join(' · ') }, 400);

  const partes: string[] = [];
  if ('shows' in cuerpo) partes.push('fechas');
  if ('links' in cuerpo) partes.push('enlaces');
  if ('site' in cuerpo) partes.push('textos');
  const mensaje = `Contenido: actualizar ${partes.join(', ')} (panel)`;

  try {
    const commits: { archivo: string; sha: string; url: string }[] = [];
    for (const archivo of ARCHIVOS) {
      if (!(archivo in cuerpo)) continue;
      const { sha } = await leerArchivo(env, archivo);
      const r = await guardarArchivo(env, archivo, cuerpo[archivo], sha, mensaje);
      commits.push({ archivo, sha: r.commit.sha.slice(0, 7), url: r.commit.html_url });
    }
    if (!commits.length) return json({ error: 'nada que guardar' }, 400);
    return json({ ok: true, commits, rama: rama(env) });
  } catch (e) {
    return json({ error: String((e as Error).message) }, 502);
  }
};
