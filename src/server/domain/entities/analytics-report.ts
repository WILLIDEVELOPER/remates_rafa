export const ANALYTICS_RANGES = ["week", "month"] as const;

export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

/** Los periodos se cortan en hora de Colombia (la semana empieza el lunes). */
export const ANALYTICS_TIMEZONE = "America/Bogota";

/** Cuántos periodos (semanas o meses) muestra el panel, contando el actual. */
export const ANALYTICS_PERIODS = 12;

export const ANALYTICS_TOP_PAGES = 10;

/**
 * Cifras de un periodo. Definiciones (también visibles en el panel):
 * - `pageViews`: páginas vistas (eventos `page_view`).
 * - `uniqueVisitors`: visitantes anónimos distintos (`session_id`) con alguna página vista.
 * - `visits`: pares visitante + día distintos: quien vuelve otro día cuenta otra visita.
 */
export interface PeriodMetrics {
  /** Primer día del periodo en hora de Colombia, `YYYY-MM-DD`. */
  start: string;
  visits: number;
  uniqueVisitors: number;
  pageViews: number;
  logins: number;
  signups: number;
}

export interface TopPage {
  path: string;
  pageViews: number;
  uniqueVisitors: number;
}
