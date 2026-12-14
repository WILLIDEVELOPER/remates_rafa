export interface RateLimitRule {
  /** Intentos permitidos dentro de la ventana. */
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Segundos hasta que se libere la ventana (solo si `allowed` es falso). */
  retryAfterSeconds: number;
}

export interface RateLimiter {
  /** Cuenta un intento para `key` y dice si todavía está dentro del límite. */
  hit(key: string, rule: RateLimitRule): Promise<RateLimitResult>;
}
