import { z } from "zod";
import { isAdminRole } from "../../domain/entities/user.ts";
import { isBotUserAgent, normalizeTrackedPath } from "../../domain/rules/analytics-rules.ts";
import { getUserSession } from "../auth/require-user.ts";
import { getClientIpHash } from "./client-ip.ts";
import { enforceRateLimit } from "./rate-limit.ts";
import { recordEvent } from "./record-event.ts";
import { ensureVisitorId } from "./visitor-session.ts";

const MAX_BODY_BYTES = 1024;
// Por IP: holgado para una persona (o una oficina tras la misma IP), corta ráfagas automáticas.
const EVENTS_PER_IP = { limit: 240, windowSeconds: 600 };

const bodySchema = z.object({ path: z.string().max(300) });

// Siempre 204 y sin cuerpo: el cliente no necesita saber qué se midió ni por qué no.
const noContent = () => new Response(null, { status: 204 });

function isPrefetch(headers: Headers): boolean {
  return (
    headers.get("purpose") === "prefetch" ||
    headers.get("sec-purpose")?.includes("prefetch") === true ||
    headers.get("next-router-prefetch") !== null
  );
}

/** Solo se acepta lo que envía nuestro propio sitio (descarta formularios y scripts de otros). */
function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";

  const origin = request.headers.get("origin");
  return origin ? new URL(origin).host === request.headers.get("host") : false;
}

/**
 * Registra una visita (`page_view`). Descarta sin ruido robots, prefetch, tráfico de otros sitios,
 * rutas no medibles y las visitas de administradores, para que las cifras reflejen alcance real.
 */
export async function trackPageView(request: Request): Promise<Response> {
  try {
    if (!isSameOrigin(request) || isPrefetch(request.headers)) return noContent();
    if (isBotUserAgent(request.headers.get("user-agent"))) return noContent();

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return noContent();

    const parsed = bodySchema.safeParse(JSON.parse(raw));
    const path = parsed.success ? normalizeTrackedPath(parsed.data.path) : null;
    if (!path) return noContent();

    const session = await getUserSession();
    if (session && isAdminRole(session.role)) return noContent();

    const ipHash = await getClientIpHash();
    if (ipHash) await enforceRateLimit(`events:ip:${ipHash}`, EVENTS_PER_IP);

    await recordEvent.execute({
      type: "page_view",
      sessionId: await ensureVisitorId(),
      // Las visitas no llevan usuario: miden alcance sin identificar a nadie.
      userId: null,
      path,
    });
  } catch {
    // Límite superado, JSON inválido o fallo de base: la medición se descarta en silencio.
  }
  return noContent();
}
