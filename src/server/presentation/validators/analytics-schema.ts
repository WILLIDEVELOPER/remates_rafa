import { z } from "zod";
import type { AnalyticsRange } from "../../domain/entities/analytics-report.ts";
import { firstValue } from "./remate-schema.ts";

/** El parámetro `rango` de la URL: "semana" (por defecto) o "mes". Un valor inválido se ignora. */
export const analyticsParamsSchema = z
  .object({
    rango: z.preprocess(firstValue, z.enum(["semana", "mes"]).optional()).catch(undefined),
  })
  .transform((params): AnalyticsRange => (params.rango === "mes" ? "month" : "week"));
