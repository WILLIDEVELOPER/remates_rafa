import type { NewAnalyticsEvent } from "../entities/analytics-event.ts";

export interface EventRepository {
  /**
   * Guarda el evento. Un `page_view` repetido de la misma sesión y ruta dentro de la ventana de
   * deduplicación (recargas, doble clic, doble montaje) se descarta. Devuelve si se guardó.
   */
  record(event: NewAnalyticsEvent, options?: { dedupeSeconds?: number }): Promise<boolean>;
}
