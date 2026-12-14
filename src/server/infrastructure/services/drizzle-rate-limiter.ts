import { sql } from "drizzle-orm";
import type { RateLimiter, RateLimitResult, RateLimitRule } from "../../domain/services/rate-limiter.ts";
import type { db as Db } from "../db/client.ts";

/** Probabilidad de limpiar contadores viejos en cada intento (evita un cron para esto). */
const PRUNE_PROBABILITY = 0.02;

/**
 * Limitador de ventana fija sobre Postgres. Cada intento es UNA sentencia atómica (upsert que
 * reinicia la ventana si ya venció), así que funciona en serverless y con Neon HTTP, donde no
 * hay transacciones interactivas ni memoria compartida entre instancias.
 */
export class DrizzleRateLimiter implements RateLimiter {
  private readonly db: typeof Db;

  constructor(db: typeof Db) {
    this.db = db;
  }

  async hit(key: string, rule: RateLimitRule): Promise<RateLimitResult> {
    const result = await this.db.execute(sql`
      INSERT INTO action_rate_limits AS rl (key, count, window_start)
      VALUES (${key}, 1, now())
      ON CONFLICT (key) DO UPDATE SET
        count = CASE
          WHEN rl.window_start <= now() - make_interval(secs => ${rule.windowSeconds})
          THEN 1 ELSE rl.count + 1 END,
        window_start = CASE
          WHEN rl.window_start <= now() - make_interval(secs => ${rule.windowSeconds})
          THEN now() ELSE rl.window_start END
      RETURNING
        count,
        greatest(1, ceil(extract(epoch from
          (window_start + make_interval(secs => ${rule.windowSeconds}) - now()))))::int
          AS retry_after
    `);

    const row = result.rows[0] as { count: number; retry_after: number } | undefined;
    if (Math.random() < PRUNE_PROBABILITY) void this.prune();

    if (!row) return { allowed: true, retryAfterSeconds: 0 };
    return row.count > rule.limit
      ? { allowed: false, retryAfterSeconds: row.retry_after }
      : { allowed: true, retryAfterSeconds: 0 };
  }

  private async prune(): Promise<void> {
    try {
      await this.db.execute(
        sql`DELETE FROM action_rate_limits WHERE window_start < now() - interval '1 day'`,
      );
    } catch (error) {
      console.error("No se pudieron limpiar los contadores del limitador", error);
    }
  }
}
