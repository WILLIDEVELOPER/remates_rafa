import { createHmac } from "node:crypto";

/**
 * Huella de un valor sensible (IP, correo) para limitar abusos sin guardarlo: HMAC con un
 * secreto del servidor, así lo almacenado no permite recuperar el original ni cruzarlo con
 * datos de otros sitios.
 */
function hmac(input: string): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET no está definida");

  return createHmac("sha256", secret).update(input).digest("hex");
}

/** Sin prefijo: debe seguir coincidiendo con las huellas ya guardadas en `resenas`. */
export function hashIp(ip: string): string {
  return hmac(ip);
}

export function hashEmail(email: string): string {
  return hmac(`email:${email.trim().toLowerCase()}`);
}
