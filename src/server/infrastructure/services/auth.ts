import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { eq, lt } from "drizzle-orm";
import { db } from "../db/client.ts";
import * as schema from "../db/schema.ts";

const isProduction = process.env.NODE_ENV === "production";

/** Días que se conserva una sesión vencida (con su IP y navegador) antes de borrarla. Ver política de privacidad. */
const EXPIRED_SESSION_RETENTION_DAYS = 30;

/** Código con el que se rechaza el inicio de sesión de una cuenta suspendida. */
export const ACCOUNT_SUSPENDED_CODE = "ACCOUNT_SUSPENDED";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema, usePlural: true }),
  emailAndPassword: {
    enabled: true,
    // El alta de clientes la hace `registerAction` (consentimiento, límite de intentos). Las rutas
    // HTTP /sign-up/email y /sign-in/email se bloquean en `api/auth/[...all]/route.ts`.
    disableSignUp: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        // Nunca "admin" por defecto: quien se registre sin rol explícito es un cliente.
        defaultValue: "user",
        input: false,
      },
      status: { type: "string", required: false, defaultValue: "activo", input: false },
      lastLoginAt: { type: "date", required: false, input: false },
      consentAt: { type: "date", required: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    // Evita ir a la base en cada request; el rol puede tardar hasta 60 s en reflejar cambios.
    cookieCache: { enabled: true, maxAge: 60 },
  },
  databaseHooks: {
    user: {
      create: {
        // Las cuentas solo se crean desde el formulario de registro, que exige aceptar los términos.
        before: async (user) => ({ data: { ...user, consentAt: new Date() } }),
      },
    },
    session: {
      create: {
        before: async (session) => {
          const [user] = await db
            .select({ status: schema.users.status })
            .from(schema.users)
            .where(eq(schema.users.id, session.userId))
            .limit(1);

          if (user?.status === "suspendido") {
            throw new APIError("FORBIDDEN", { message: ACCOUNT_SUSPENDED_CODE });
          }
        },
        after: async (session) => {
          // Tareas accesorias: si fallan no deben impedir el inicio de sesión.
          try {
            await db
              .update(schema.users)
              .set({ lastLoginAt: new Date() })
              .where(eq(schema.users.id, session.userId));
          } catch (error) {
            console.error("No se pudo registrar el último ingreso", error);
          }

          // Limpieza sin cron: en cada ingreso se borran las sesiones vencidas hace más de 30 días.
          try {
            const cutoff = new Date(Date.now() - EXPIRED_SESSION_RETENTION_DAYS * 24 * 60 * 60 * 1000);
            await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, cutoff));
          } catch (error) {
            console.error("No se pudieron limpiar las sesiones vencidas", error);
          }
        },
      },
    },
  },
  advanced: {
    database: { generateId: "uuid" },
    useSecureCookies: isProduction,
  },
  plugins: [nextCookies()], // debe ser el último plugin
});
