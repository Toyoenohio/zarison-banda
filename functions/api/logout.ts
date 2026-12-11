import { borrarCookie, json } from './_auth';

export const onRequestPost = async () =>
  json({ ok: true }, 200, { 'Set-Cookie': borrarCookie() });
