/**
 * Rutas del sitio que se miden. Es una lista cerrada a propósito: cualquiera puede enviar una
 * ruta cualquiera al endpoint de eventos, y aceptarlas todas ensuciaría "páginas más vistas" con
 * basura. Si se agrega una página pública nueva, agrégala aquí para que cuente.
 */
const TRACKED_PATH_PATTERNS: readonly RegExp[] = [
  /^\/$/,
  /^\/remates$/,
  /^\/remates\/[a-z0-9-]{1,160}$/,
  /^\/remates-judiciales\/[a-z0-9-]{1,80}$/,
  /^\/ventas-directas$/,
  /^\/ventas-directas\/[a-z0-9-]{1,160}$/,
  /^\/contacto$/,
  /^\/como-participar-en-un-remate-judicial$/,
  /^\/legal\/(terminos|privacidad)$/,
  /^\/ingresar$/,
  /^\/registro$/,
  /^\/mi-cuenta$/,
];

/** Ruta lista para guardar (sin querystring ni barra final), o `null` si no se debe medir. */
export function normalizeTrackedPath(raw: string): string | null {
  if (raw.length === 0 || raw.length > 300) return null;

  const path = raw.split(/[?#]/)[0].replace(/(.)\/+$/, "$1");
  return TRACKED_PATH_PATTERNS.some((pattern) => pattern.test(path)) ? path : null;
}

const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|pingdom|uptime|facebookexternalhit|embedly|curl|wget|python|httpclient|axios|node-fetch|undici|go-http|java\/|okhttp|libwww|phantom|selenium|puppeteer|playwright/i;

/** Verdadero si el user-agent parece un robot (o falta): esas visitas no miden alcance humano. */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT_PATTERN.test(userAgent);
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidVisitorId(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}
