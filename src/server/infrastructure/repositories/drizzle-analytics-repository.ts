import { sql } from "drizzle-orm";
import {
  ANALYTICS_TIMEZONE,
  type AnalyticsRange,
  type PeriodMetrics,
  type TopPage,
} from "../../domain/entities/analytics-report.ts";
import type { AnalyticsRepository } from "../../domain/repositories/analytics-repository.ts";
import type { db as Db } from "../db/client.ts";

// `unit` y `step` salen de una lista cerrada (nunca de la entrada del usuario): es seguro
// incrustarlos como SQL literal, y date_trunc necesita el valor literal para elegir el periodo.
const UNITS = {
  week: { unit: sql.raw("'week'"), step: sql.raw("interval '1 week'") },
  month: { unit: sql.raw("'month'"), step: sql.raw("interval '1 month'") },
} as const satisfies Record<AnalyticsRange, { unit: unknown; step: unknown }>;

const tz = sql`${ANALYTICS_TIMEZONE}::text`;

export class DrizzleAnalyticsRepository implements AnalyticsRepository {
  private readonly db: typeof Db;

  constructor(db: typeof Db) {
    this.db = db;
  }

  /**
   * Una sola consulta: genera los periodos (`generate_series`), agrega los eventos por periodo en
   * hora de Colombia y los une por la izquierda para que los periodos sin actividad salgan en 0.
   * Filtra por `created_at >= inicio`, que resuelve el índice `events_created_idx`.
   */
  async getSeries(range: AnalyticsRange, periods: number): Promise<PeriodMetrics[]> {
    const { unit, step } = UNITS[range];

    const result = await this.db.execute(sql`
      WITH periods AS (
        SELECT date_trunc(${unit}, now() AT TIME ZONE ${tz}) - (n * ${step}) AS p_start
        FROM generate_series(0, ${periods - 1}::int) AS n
      ),
      agg AS (
        SELECT
          date_trunc(${unit}, created_at AT TIME ZONE ${tz}) AS p_start,
          count(*) FILTER (WHERE event_type = 'page_view')::int AS page_views,
          count(*) FILTER (WHERE event_type = 'login')::int AS logins,
          count(*) FILTER (WHERE event_type = 'signup')::int AS signups,
          count(DISTINCT session_id) FILTER (WHERE event_type = 'page_view')::int AS unique_visitors,
          count(DISTINCT (session_id, (created_at AT TIME ZONE ${tz})::date))
            FILTER (WHERE event_type = 'page_view')::int AS visits
        FROM events
        WHERE created_at >= (SELECT min(p_start) FROM periods) AT TIME ZONE ${tz}
        GROUP BY 1
      )
      SELECT
        to_char(p.p_start, 'YYYY-MM-DD') AS start,
        coalesce(a.visits, 0) AS visits,
        coalesce(a.unique_visitors, 0) AS unique_visitors,
        coalesce(a.page_views, 0) AS page_views,
        coalesce(a.logins, 0) AS logins,
        coalesce(a.signups, 0) AS signups
      FROM periods p
      LEFT JOIN agg a ON a.p_start = p.p_start
      ORDER BY p.p_start
    `);

    return (
      result.rows as {
        start: string;
        visits: number;
        unique_visitors: number;
        page_views: number;
        logins: number;
        signups: number;
      }[]
    ).map((row) => ({
      start: row.start,
      visits: row.visits,
      uniqueVisitors: row.unique_visitors,
      pageViews: row.page_views,
      logins: row.logins,
      signups: row.signups,
    }));
  }

  async getTopPages(range: AnalyticsRange, periods: number, limit: number): Promise<TopPage[]> {
    const { unit, step } = UNITS[range];

    const result = await this.db.execute(sql`
      SELECT
        path,
        count(*)::int AS page_views,
        count(DISTINCT session_id)::int AS unique_visitors
      FROM events
      WHERE event_type = 'page_view'
        AND path IS NOT NULL
        AND created_at >=
          (date_trunc(${unit}, now() AT TIME ZONE ${tz}) - (${periods - 1}::int * ${step})) AT TIME ZONE ${tz}
      GROUP BY path
      ORDER BY page_views DESC, path
      LIMIT ${limit}::int
    `);

    return (result.rows as { path: string; page_views: number; unique_visitors: number }[]).map(
      (row) => ({ path: row.path, pageViews: row.page_views, uniqueVisitors: row.unique_visitors }),
    );
  }
}
