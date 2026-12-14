import { sql } from "drizzle-orm";
import type { NewAnalyticsEvent } from "../../domain/entities/analytics-event.ts";
import type { EventRepository } from "../../domain/repositories/event-repository.ts";
import type { db as Db } from "../db/client.ts";

const DEFAULT_DEDUPE_SECONDS = 30;

export class DrizzleEventRepository implements EventRepository {
  private readonly db: typeof Db;

  constructor(db: typeof Db) {
    this.db = db;
  }

  /**
   * Una sola sentencia: inserta salvo que la misma sesión haya registrado ese `page_view` en la
   * ventana indicada (usa el índice `events_session_created_idx`). Login y registro siempre se guardan.
   */
  async record(
    event: NewAnalyticsEvent,
    options: { dedupeSeconds?: number } = {},
  ): Promise<boolean> {
    const dedupeSeconds = options.dedupeSeconds ?? DEFAULT_DEDUPE_SECONDS;
    const shouldDedupe = event.type === "page_view" && dedupeSeconds > 0;

    const result = await this.db.execute(sql`
      INSERT INTO events (user_id, session_id, event_type, path)
      SELECT ${event.userId}::uuid, ${event.sessionId}::uuid, ${event.type}::event_type, ${event.path}::varchar
      WHERE ${shouldDedupe}::boolean IS NOT TRUE OR NOT EXISTS (
        SELECT 1 FROM events
        WHERE session_id = ${event.sessionId}::uuid
          AND event_type = 'page_view'
          AND path IS NOT DISTINCT FROM ${event.path}::varchar
          AND created_at > now() - make_interval(secs => ${dedupeSeconds})
      )
      RETURNING id
    `);

    return result.rows.length > 0;
  }
}
