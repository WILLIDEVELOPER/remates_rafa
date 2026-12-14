import {
  ANALYTICS_PERIODS,
  ANALYTICS_TIMEZONE,
  ANALYTICS_TOP_PAGES,
  type AnalyticsRange,
} from "../../domain/entities/analytics-report.ts";
import type { AnalyticsRepository } from "../../domain/repositories/analytics-repository.ts";
import type { AnalyticsReportDto } from "../dtos/analytics-dto.ts";

export class GetAnalyticsReport {
  private readonly analytics: AnalyticsRepository;

  constructor(analytics: AnalyticsRepository) {
    this.analytics = analytics;
  }

  async execute(range: AnalyticsRange): Promise<AnalyticsReportDto> {
    const [periods, topPages] = await Promise.all([
      this.analytics.getSeries(range, ANALYTICS_PERIODS),
      this.analytics.getTopPages(range, ANALYTICS_PERIODS, ANALYTICS_TOP_PAGES),
    ]);

    return { range, timezone: ANALYTICS_TIMEZONE, periods, topPages };
  }
}
