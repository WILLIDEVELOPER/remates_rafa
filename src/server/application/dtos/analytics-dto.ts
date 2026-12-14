import type { AnalyticsRange, PeriodMetrics, TopPage } from "../../domain/entities/analytics-report.ts";

export interface AnalyticsReportDto {
  range: AnalyticsRange;
  timezone: string;
  /** Del más antiguo al actual; el último periodo está en curso. */
  periods: PeriodMetrics[];
  topPages: TopPage[];
}
