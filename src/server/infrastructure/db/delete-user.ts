import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { isAdminRole } from "../../domain/entities/user.ts";
import { users } from "./schema.ts";

/**
 * Atiende una solicitud de supresión de cuenta (Ley 1581 de 2012): borra al cliente y, por cascada,
 * sus sesiones y credenciales. Sus eventos de analítica quedan sin usuario (el identificador de
 * visitante es anónimo). No borra a administradores.
 *
 *   CLIENT_EMAIL="cliente@correo.co" pnpm db:delete-user
 *
 * No toca reseñas ni solicitudes de contacto que esa persona haya enviado con su correo: son
 * registros aparte; si los pide borrar, elimínalos desde el panel.
 */
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL no está definida");

const email = process.env.CLIENT_EMAIL?.trim().toLowerCase();
if (!email) {
  console.error('Define CLIENT_EMAIL. Ejemplo: CLIENT_EMAIL="cliente@correo.co" pnpm db:delete-user');
  process.exitCode = 1;
} else {
  const db = drizzle(neon(databaseUrl));
  const [user] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    console.error(`No existe un usuario con el correo ${email}.`);
    process.exitCode = 1;
  } else if (isAdminRole(user.role)) {
    console.error(`${email} es una cuenta de administración: no se elimina con este script.`);
    process.exitCode = 1;
  } else {
    await db.delete(users).where(eq(users.id, user.id));
    console.log(`Cuenta ${email} eliminada (con sus sesiones y credenciales).`);
  }
}
