import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { events } from "./schema.ts";
import { generateAnalyticsSeed, SEED_SESSION_PREFIX } from "./seed-analytics-data.ts";

/**
 * Siembra (o borra con --clean) eventos de prueba para validar el panel de analítica.
 * Solo toca filas con la marca de prueba en `session_id`; nunca borra datos reales.
 *
 *   pnpm db:seed:analytics            siembra
 *   pnpm db:seed:analytics -- --clean borra los datos de prueba
 */
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL no está definida");

if (process.env.NODE_ENV === "production") {
  console.error("Seed de analítica: no se ejecuta con NODE_ENV=production.");
  process.exit(1);
}

const db = drizzle(neon(databaseUrl), { schema: { events } });
const host = new URL(databaseUrl).host;
const isSeed = sql`${events.sessionId}::text LIKE ${`${SEED_SESSION_PREFIX}%`}`;

if (process.argv.includes("--clean")) {
  const removed = await db.delete(events).where(isSeed).returning({ id: events.id });
  console.log(`Seed de analítica: ${removed.length} eventos de prueba borrados (${host}).`);
} else {
  await seed();
}

async function seed() {
  const [{ real }] = await db.execute<{ real: number }>(
    sql`SELECT count(*)::int AS real FROM events WHERE session_id::text NOT LIKE ${`${SEED_SESSION_PREFIX}%`}`,
  ).then((result) => result.rows);

  if (real > 0 && process.env.ANALYTICS_SEED_FORCE !== "1") {
    console.error(
      `Seed de analítica: la base (${host}) ya tiene ${real} eventos reales y mezclarlos con datos de prueba\n` +
        "falsearía las cifras. Usa una rama de Neon para pruebas, o ANALYTICS_SEED_FORCE=1 si de verdad quieres mezclarlos.\n" +
        "Los datos de prueba siempre se pueden quitar con: pnpm db:seed:analytics -- --clean",
    );
    process.exit(1);
  }

  await db.delete(events).where(isSeed);
  const rows = generateAnalyticsSeed().map((event) => ({
    eventType: event.type,
    sessionId: event.sessionId,
    path: event.path,
    createdAt: event.at,
  }));

  const CHUNK = 2000;
  for (let i = 0; i < rows.length; i += CHUNK) {
    await db.insert(events).values(rows.slice(i, i + CHUNK));
  }
  console.log(`Seed de analítica: ${rows.length} eventos de prueba sembrados (${host}).`);
  console.log("Quítalos con: pnpm db:seed:analytics -- --clean");
}
