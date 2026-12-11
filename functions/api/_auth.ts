/**
 * Utilidades compartidas del panel de contenidos.
 * Sesión: cookie firmada con HMAC-SHA256 (sin cookie no hay datos).
 */

export interface Env {
  ADMIN_PASSWORD: string;
  SESSION_SECRET: string;
  GITHUB_TOKEN: string;
  GITHUB_REPO?: string;
  BRANCH?: string;
}

export const COOKIE = 'zr_session';
export const DURACION = 60 * 60 * 12; // 12 h

const enc = new TextEncoder();

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

async function clave(secret: string) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

export async function firmar(secret: string, payload: string): Promise<string> {
  const k = await clave(secret);
  return b64url(await crypto.subtle.sign('HMAC', k, enc.encode(payload)));
}

/** Comparación en tiempo constante. */
function iguales(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return dif === 0;
}

export function leerCookie(request: Request, nombre = COOKIE): string | null {
  const raw = request.headers.get('Cookie') || '';
  for (const parte of raw.split(';')) {
    const [k, ...v] = parte.trim().split('=');
    if (k === nombre) return v.join('=');
  }
  return null;
}

export async function sesionValida(request: Request, env: Env): Promise<boolean> {
  if (!env.SESSION_SECRET) return false;
  const valor = leerCookie(request);
  if (!valor) return false;
  const [exp, firma] = valor.split('.');
  if (!exp || !firma) return false;
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false;
  return iguales(firma, await firmar(env.SESSION_SECRET, exp));
}

export async function crearSesion(env: Env): Promise<string> {
  const exp = String(Math.floor(Date.now() / 1000) + DURACION);
  const firma = await firmar(env.SESSION_SECRET, exp);
  return `${exp}.${firma}`;
}

export function cookieSesion(valor: string): string {
  return `${COOKIE}=${valor}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${DURACION}`;
}

export function borrarCookie(): string {
  return `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });

export const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Comparación de contraseña en tiempo constante, con la misma longitud siempre. */
export async function claveCorrecta(entrada: string, esperada: string): Promise<boolean> {
  const a = await firmar('zr', entrada);
  const b = await firmar('zr', esperada);
  return iguales(a, b);
}
