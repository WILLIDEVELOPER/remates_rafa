import { RateLimitedError } from "../../domain/errors/rate-limited-error.ts";
import type { RateLimitRule } from "../../domain/services/rate-limiter.ts";
import { db } from "../../infrastructure/db/client.ts";
import { DrizzleRateLimiter } from "../../infrastructure/services/drizzle-rate-limiter.ts";
import { getClientIpHash } from "./client-ip.ts";

const rateLimiter = new DrizzleRateLimiter(db);

function waitMessage(seconds: number): string {
  if (seconds <= 60) return "Demasiados intentos. Espera un minuto e inténtalo de nuevo.";
  return `Demasiados intentos. Vuelve a intentarlo en ${Math.ceil(seconds / 60)} minutos.`;
}

/** Lanza `RateLimitedError` si `key` superó la regla. Si el propio limitador falla, deja pasar. */
export async function enforceRateLimit(key: string, rule: RateLimitRule): Promise<void> {
  let result;
  try {
    result = await rateLimiter.hit(key, rule);
  } catch (error) {
    // Un fallo del limitador no debe impedir iniciar sesión o registrarse.
    console.error("Fallo del limitador de intentos", error);
    return;
  }
  if (!result.allowed) throw new RateLimitedError(waitMessage(result.retryAfterSeconds));
}

/** Limita por IP (si se puede determinar) y por una clave extra opcional, ej. el correo. */
export async function enforceRateLimits(
  scope: string,
  rules: { ip?: RateLimitRule; extraKey?: { key: string; rule: RateLimitRule } },
): Promise<void> {
  if (rules.ip) {
    const ipHash = await getClientIpHash();
    if (ipHash) await enforceRateLimit(`${scope}:ip:${ipHash}`, rules.ip);
  }
  if (rules.extraKey) {
    await enforceRateLimit(`${scope}:${rules.extraKey.key}`, rules.extraKey.rule);
  }
}
