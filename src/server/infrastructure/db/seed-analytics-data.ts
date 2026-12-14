/**
 * Datos de prueba deterministas para validar el panel de analítica. Genera ~13 meses de eventos,
 * con casos límite a propósito: visitas a las 23:59 del domingo y a las 00:00 del lunes (hora de
 * Colombia), visitantes que vuelven otro día, y semanas y meses sin ningún evento.
 */

/** Hora de Colombia = UTC-5, todo el año (no hay horario de verano). */
export const BOGOTA_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Los visitantes de prueba llevan esta marca en el UUID: así se pueden borrar sin tocar datos reales. */
export const SEED_SESSION_PREFIX = "00000000-5eed-4000-8000-";

export interface SeedEvent {
  type: "page_view" | "login" | "signup";
  sessionId: string;
  path: string | null;
  at: Date;
}

const PATHS = [
  "/",
  "/",
  "/",
  "/remates",
  "/remates",
  "/remates/apto-en-el-paseo-de-las-americas",
  "/remates/casa-en-floridablanca",
  "/remates/lote-en-giron",
  "/remates-judiciales/bucaramanga",
  "/ventas-directas",
  "/contacto",
  "/como-participar-en-un-remate-judicial",
];

function lcg(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const sessionId = (n: number) => `${SEED_SESSION_PREFIX}${String(n).padStart(12, "0")}`;

/** Medianoche de Colombia del día de `date`, expresada en UTC. */
function bogotaMidnightUtc(date: Date): number {
  const local = new Date(date.getTime() - BOGOTA_OFFSET_MS);
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) + BOGOTA_OFFSET_MS;
}

/** Periodos sin ningún evento (cuántas semanas / meses atrás, 0 = el actual). */
export const EMPTY_WEEKS_AGO = [8, 9];
export const EMPTY_MONTHS_AGO = [4, 7];

export function generateAnalyticsSeed(now: Date = new Date()): SeedEvent[] {
  const random = lcg(20261211);
  const nowLocalDate = new Date(now.getTime() - BOGOTA_OFFSET_MS);
  const mondayNow = Date.UTC(nowLocalDate.getUTCFullYear(), nowLocalDate.getUTCMonth(), nowLocalDate.getUTCDate() - ((nowLocalDate.getUTCDay() + 6) % 7));
  const nowLocalMonth = nowLocalDate.getUTCFullYear() * 12 + nowLocalDate.getUTCMonth();
  const events: SeedEvent[] = [];
  const today = bogotaMidnightUtc(now);
  let visitor = 0;
  const returning: number[] = [];

  for (let daysAgo = 400; daysAgo >= 0; daysAgo--) {
    const dayStart = today - daysAgo * DAY_MS;
    const weekday = new Date(dayStart - BOGOTA_OFFSET_MS).getUTCDay();

    // Semanas y meses ENTEROS sin eventos, para comprobar que la serie se rellena con ceros.
    const local = new Date(dayStart - BOGOTA_OFFSET_MS);
    const weekStart = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - ((local.getUTCDay() + 6) % 7));
    const weeksAgo = Math.round((mondayNow - weekStart) / (7 * DAY_MS));
    const monthsAgo = nowLocalMonth - (local.getUTCFullYear() * 12 + local.getUTCMonth());
    if (EMPTY_WEEKS_AGO.includes(weeksAgo) || EMPTY_MONTHS_AGO.includes(monthsAgo)) continue;

    const base = weekday === 0 || weekday === 6 ? 3 : 8;
    const visitors = base + Math.floor(random() * 10);

    for (let i = 0; i < visitors; i++) {
      // Algunos visitantes vuelven en otro día: cuentan 1 visitante único y 2 visitas.
      const comesBack = returning.length > 0 && random() < 0.2;
      const id = comesBack ? returning[Math.floor(random() * returning.length)] : ++visitor;
      if (!comesBack && random() < 0.3) returning.push(id);

      const views = 1 + Math.floor(random() * 5);
      for (let v = 0; v < views; v++) {
        // Entre las 6:00 y las 23:00 hora de Colombia.
        const at = new Date(dayStart + Math.floor((6 + random() * 17) * 3_600_000));
        events.push({
          type: "page_view",
          sessionId: sessionId(id),
          path: PATHS[Math.floor(random() * PATHS.length)],
          at,
        });
      }
      if (random() < 0.08) {
        events.push({ type: "login", sessionId: sessionId(id), path: null, at: new Date(dayStart + 12 * 3_600_000) });
      }
      if (random() < 0.04) {
        events.push({ type: "signup", sessionId: sessionId(id), path: null, at: new Date(dayStart + 13 * 3_600_000) });
      }
    }
  }

  // Casos límite de fronteras de periodo, en hora de Colombia, con visitantes propios.
  let edge = 900_000;
  const nowLocal = new Date(now.getTime() - BOGOTA_OFFSET_MS);
  const monday = Date.UTC(nowLocal.getUTCFullYear(), nowLocal.getUTCMonth(), nowLocal.getUTCDate() - ((nowLocal.getUTCDay() + 6) % 7));
  for (const weeksAgo of [2, 6, 10]) {
    const weekStartUtc = monday - weeksAgo * 7 * DAY_MS + BOGOTA_OFFSET_MS;
    // Domingo 23:59 (Colombia) de la semana anterior y lunes 00:00:30 de esta.
    events.push({ type: "page_view", sessionId: sessionId(++edge), path: "/", at: new Date(weekStartUtc - 60_000) });
    events.push({ type: "page_view", sessionId: sessionId(++edge), path: "/", at: new Date(weekStartUtc + 30_000) });
  }
  for (const monthsAgo of [2, 5, 8]) {
    const firstUtc = Date.UTC(nowLocal.getUTCFullYear(), nowLocal.getUTCMonth() - monthsAgo, 1) + BOGOTA_OFFSET_MS;
    // Último día del mes anterior 23:59 y primero del mes 00:00:30.
    events.push({ type: "page_view", sessionId: sessionId(++edge), path: "/contacto", at: new Date(firstUtc - 60_000) });
    events.push({ type: "page_view", sessionId: sessionId(++edge), path: "/contacto", at: new Date(firstUtc + 30_000) });
  }

  return events.filter((event) => event.at.getTime() <= now.getTime());
}
