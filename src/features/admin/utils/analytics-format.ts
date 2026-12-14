import type { AnalyticsRange } from "@/server/domain/entities/analytics-report";

const DAY_MS = 24 * 60 * 60 * 1000;

const number = new Intl.NumberFormat("es-CO");
export const formatCount = (value: number) => number.format(value);

// `start` es una fecha de calendario ya en hora de Colombia (`YYYY-MM-DD`): se lee y se formatea
// en UTC para que la zona horaria del navegador no la mueva un día.
const parse = (start: string) => new Date(`${start}T00:00:00Z`);

const dayMonth = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "UTC" });
const monthYear = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "UTC" });

// "7 de dic." -> "7 dic": sin el "de" ni el punto, para que quepa en el eje del gráfico.
const clean = (text: string) => text.replace(/\./g, "").replace(" de ", " ");

/** Etiqueta corta para el eje: "8 dic" (semana) o "dic" (mes). */
export function shortPeriodLabel(start: string, range: AnalyticsRange): string {
  return clean(range === "week" ? dayMonth.format(parse(start)) : monthShort.format(parse(start)));
}

/** Etiqueta completa: "8 dic – 14 dic" (semana) o "diciembre de 2026" (mes). */
export function fullPeriodLabel(start: string, range: AnalyticsRange): string {
  const first = parse(start);
  if (range === "month") return monthYear.format(first);

  const last = new Date(first.getTime() + 6 * DAY_MS);
  return `${clean(dayMonth.format(first))} – ${clean(dayMonth.format(last))} ${last.getUTCFullYear()}`;
}

export const RANGE_NOUN = {
  week: { singular: "semana", plural: "semanas", current: "Esta semana", previous: "Semana anterior", previousLower: "la semana anterior" },
  month: { singular: "mes", plural: "meses", current: "Este mes", previous: "Mes anterior", previousLower: "el mes anterior" },
} as const satisfies Record<AnalyticsRange, unknown>;
