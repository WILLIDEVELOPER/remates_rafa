import type { AnalyticsRange, PeriodMetrics, TopPage } from "../entities/analytics-report.ts";

export interface AnalyticsRepository {
  /**
   * Los últimos `periods` periodos, del más antiguo al actual, con ceros en los que no tuvieron
   * actividad (sin huecos en la serie).
   */
  getSeries(range: AnalyticsRange, periods: number): Promise<PeriodMetrics[]>;
  /** Páginas con más visitas dentro de esos mismos `periods` periodos. */
  getTopPages(range: AnalyticsRange, periods: number, limit: number): Promise<TopPage[]>;
}
