"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdminRole } from "../../domain/entities/user.ts";
import { AccountSuspendedError } from "../../domain/errors/account-suspended-error.ts";
import { EmailAlreadyRegisteredError } from "../../domain/errors/email-already-registered-error.ts";
import { RateLimitedError } from "../../domain/errors/rate-limited-error.ts";
import { UnauthorizedError } from "../../domain/errors/unauthorized-error.ts";
import { auth } from "../../infrastructure/services/auth.ts";
import { hashEmail } from "../../infrastructure/services/client-fingerprint.ts";
import { requireAdmin } from "../auth/require-admin.ts";
import { requireUser } from "../auth/require-user.ts";
import { enforceRateLimit, enforceRateLimits } from "../http/rate-limit.ts";
import { recordEvent } from "../http/record-event.ts";
import { ensureVisitorId } from "../http/visitor-session.ts";
import {
  changeCustomerPasswordSchema,
  changePasswordSchema,
  customerLoginSchema,
  loginSchema,
  registerSchema,
  safeAdminRedirect,
  safeRedirect,
} from "../validators/auth-schema.ts";
import { fail, ok, type ActionResult } from "./action-result.ts";

const TEN_MINUTES = 10 * 60;
const ONE_HOUR = 60 * 60;

/** Traduce los errores de Better Auth al iniciar sesión a errores de dominio con mensaje claro. */
function toSignInError(error: unknown): unknown {
  if (error instanceof APIError) {
    if (error.statusCode === 429) return new RateLimitedError();
    // La cuenta existe pero está suspendida (lo decide el hook de sesión en `auth.ts`).
    if (error.statusCode === 403) return new AccountSuspendedError();
    if (error.statusCode < 500) return new UnauthorizedError("Correo o contraseña incorrectos.");
  }
  return error;
}

/** Límites de intentos de inicio de sesión: por IP y por cuenta (contra fuerza bruta distribuida). */
function enforceLoginLimits(email: string) {
  return enforceRateLimits("login", {
    ip: { limit: 15, windowSeconds: TEN_MINUTES },
    extraKey: { key: `email:${hashEmail(email)}`, rule: { limit: 5, windowSeconds: TEN_MINUTES } },
  });
}

// ---------------------------------------------------------------------------
// Administradores
// ---------------------------------------------------------------------------

export async function loginAction(
  input: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  try {
    const { email, password, next } = loginSchema.parse(input);
    await enforceLoginLimits(email);

    let user: { role?: unknown };
    try {
      ({ user } = await auth.api.signInEmail({
        body: { email, password },
        headers: await headers(),
      }));
    } catch (error) {
      throw toSignInError(error);
    }

    if (!isAdminRole(user.role)) {
      await auth.api.signOut({ headers: await headers() });
      throw new UnauthorizedError("Tu cuenta no tiene acceso al panel.");
    }

    return ok({ redirectTo: safeAdminRedirect(next) });
  } catch (error) {
    return fail(error);
  }
}

export async function changePasswordAction(input: unknown): Promise<ActionResult<null>> {
  try {
    const session = await requireAdmin();
    const { currentPassword, newPassword } = changePasswordSchema.parse(input);
    return await changePassword(currentPassword, newPassword, session.userId);
  } catch (error) {
    return fail(error);
  }
}

export async function logoutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Clientes (cuentas gratuitas)
// ---------------------------------------------------------------------------

export async function registerAction(
  input: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  try {
    const { website, next, ...data } = registerSchema.parse(input);

    // Honeypot: se responde como éxito para no delatar la trampa a los bots.
    if (website) return ok({ redirectTo: "/" });

    await enforceRateLimits("register", {
      ip: { limit: 5, windowSeconds: ONE_HOUR },
      extraKey: { key: `email:${hashEmail(data.email)}`, rule: { limit: 3, windowSeconds: ONE_HOUR } },
    });

    try {
      // Crea la cuenta (rol `user`) e inicia sesión: nextCookies deja la cookie en la respuesta.
      const { user } = await auth.api.signUpEmail({
        body: { name: data.name, email: data.email, password: data.password },
        headers: await headers(),
      });
      await recordEvent.execute({
        type: "signup",
        sessionId: await ensureVisitorId(),
        userId: user.id,
        path: null,
      });
    } catch (error) {
      if (error instanceof APIError) {
        if (error.statusCode === 429) throw new RateLimitedError();
        if (error.statusCode === 422 || error.statusCode === 409) {
          throw new EmailAlreadyRegisteredError();
        }
      }
      throw error;
    }

    return ok({ redirectTo: safeRedirect(next) });
  } catch (error) {
    return fail(error);
  }
}

export async function userLoginAction(
  input: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  try {
    const { email, password, next } = customerLoginSchema.parse(input);
    await enforceLoginLimits(email);

    let user: { id: string; role?: unknown };
    try {
      ({ user } = await auth.api.signInEmail({
        body: { email, password },
        headers: await headers(),
      }));
    } catch (error) {
      throw toSignInError(error);
    }

    // Los ingresos de administradores no cuentan como alcance.
    if (!isAdminRole(user.role)) {
      await recordEvent.execute({
        type: "login",
        sessionId: await ensureVisitorId(),
        userId: user.id,
        path: null,
      });
    }

    return ok({ redirectTo: safeRedirect(next) });
  } catch (error) {
    return fail(error);
  }
}

export async function changeCustomerPasswordAction(input: unknown): Promise<ActionResult<null>> {
  try {
    const session = await requireUser();
    const { currentPassword, newPassword } = changeCustomerPasswordSchema.parse(input);
    return await changePassword(currentPassword, newPassword, session.userId);
  } catch (error) {
    return fail(error);
  }
}

// ---------------------------------------------------------------------------
// Comunes
// ---------------------------------------------------------------------------

async function changePassword(
  currentPassword: string,
  newPassword: string,
  limitKey?: string,
): Promise<ActionResult<null>> {
  if (limitKey) {
    await enforceRateLimit(`change-password:${limitKey}`, {
      limit: 5,
      windowSeconds: TEN_MINUTES,
    });
  }

  try {
    // Cierra las demás sesiones del usuario y conserva la actual.
    await auth.api.changePassword({
      body: { currentPassword, newPassword, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 429) throw new RateLimitedError();
    if (error instanceof APIError && error.statusCode < 500) {
      return {
        ok: false,
        error: {
          code: "VALIDATION",
          message: "La contraseña actual no es correcta.",
          fieldErrors: { currentPassword: ["La contraseña actual no es correcta."] },
        },
      };
    }
    throw error;
  }

  return ok(null);
}
