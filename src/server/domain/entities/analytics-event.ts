export const EVENT_TYPES = ["page_view", "login", "signup"] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface NewAnalyticsEvent {
  type: EventType;
  /** Identificador anónimo del visitante (cookie propia), nunca un dato personal. */
  sessionId: string;
  /** Solo en `login` y `signup`; en `page_view` no se guarda para medir alcance sin identificar. */
  userId: string | null;
  /** Ruta normalizada, sin querystring. `null` en `login` y `signup`. */
  path: string | null;
}
