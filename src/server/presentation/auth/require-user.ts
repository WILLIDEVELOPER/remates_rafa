import { headers } from "next/headers";
import { cache } from "react";
import type { UserRole } from "../../domain/entities/user.ts";
import { UnauthorizedError } from "../../domain/errors/unauthorized-error.ts";
import { auth } from "../../infrastructure/services/auth.ts";

export interface UserSession {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

/** Sesión del usuario actual (cliente o admin), o `null` si no hay sesión. */
export const getUserSession = cache(async (): Promise<UserSession | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  return {
    userId: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role as UserRole,
    createdAt: session.user.createdAt,
  };
});

/** Guard de las acciones que exigen sesión: lanza `UnauthorizedError` si no la hay. */
export async function requireUser(): Promise<UserSession> {
  const session = await getUserSession();
  if (!session) throw new UnauthorizedError("Tu sesión expiró. Inicia sesión de nuevo.");

  return session;
}
