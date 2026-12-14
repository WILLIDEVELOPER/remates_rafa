import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { isValidVisitorId } from "../../domain/rules/analytics-rules.ts";

const COOKIE_NAME = "rv_sid";
// Los navegadores limitan las cookies a ~400 días; es el máximo útil para contar visitantes únicos.
const MAX_AGE_SECONDS = 60 * 60 * 24 * 400;

/**
 * Identificador anónimo del visitante: un UUID aleatorio en una cookie propia (HTTP-only) que no
 * guarda ni permite deducir ningún dato personal. Solo sirve para contar visitantes únicos.
 * Solo se puede llamar desde Server Actions y Route Handlers (escribe la cookie).
 */
export async function ensureVisitorId(): Promise<string> {
  const store = await cookies();
  const current = store.get(COOKIE_NAME)?.value;
  if (isValidVisitorId(current)) return current;

  const id = randomUUID();
  store.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
  return id;
}
