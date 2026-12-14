"use server";

import type { AnalyticsReportDto } from "../../application/dtos/analytics-dto.ts";
import { GetAnalyticsReport } from "../../application/use-cases/get-analytics-report.ts";
import { db } from "../../infrastructure/db/client.ts";
import { DrizzleAnalyticsRepository } from "../../infrastructure/repositories/drizzle-analytics-repository.ts";
import { requireAdmin } from "../auth/require-admin.ts";
import { analyticsParamsSchema } from "../validators/analytics-schema.ts";
import { fail, ok, type ActionResult } from "./action-result.ts";

const getAnalyticsReport = new GetAnalyticsReport(new DrizzleAnalyticsRepository(db));

// ---------------------------------------------------------------------------
// Administración (requiere sesión de admin)
// ---------------------------------------------------------------------------

export async function adminAnalyticsAction(
  params: unknown,
): Promise<ActionResult<AnalyticsReportDto>> {
  try {
    await requireAdmin();
    return ok(await getAnalyticsReport.execute(analyticsParamsSchema.parse(params ?? {})));
  } catch (error) {
    return fail(error);
  }
}
