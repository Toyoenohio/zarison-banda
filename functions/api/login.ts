/**
 * Entrada al panel: contraseña única, cookie firmada.
 * La contraseña vive en las variables de entorno del proyecto (ADMIN_PASSWORD),
 * nunca en el repo.
 */
import { claveCorrecta, cookieSesion, crearSesion, esperar, json, sesionValida, type Env } from './_auth';

const fallos = new Map<string, { n: number; hasta: number }>();

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ error: 'El panel no está configurado (faltan ADMIN_PASSWORD y SESSION_SECRET).' }, 500);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const estado = fallos.get(ip);
  if (estado && estado.n >= 5 && Date.now() < estado.hasta) {
    const seg = Math.ceil((estado.hasta - Date.now()) / 1000);
    return json({ error: `Demasiados intentos. Prueba en ${seg} s.` }, 429);
  }

  let pass = '';
  try {
    pass = String(((await request.json()) as { password?: string }).password ?? '');
  } catch {
    return json({ error: 'Petición inválida' }, 400);
  }

  if (!pass) return json({ error: 'Falta la contraseña' }, 400);

  const ok = await claveCorrecta(pass, env.ADMIN_PASSWORD);
  if (!ok) {
    await esperar(600);
    const n = (estado?.n ?? 0) + 1;
    fallos.set(ip, { n, hasta: Date.now() + (n >= 5 ? 5 * 60 * 1000 : 0) });
    return json({ error: 'Contraseña incorrecta' }, 401);
  }

  fallos.delete(ip);
  return json({ ok: true }, 200, { 'Set-Cookie': cookieSesion(await crearSesion(env)) });
};

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  return json({ dentro: await sesionValida(request, env) });
};
