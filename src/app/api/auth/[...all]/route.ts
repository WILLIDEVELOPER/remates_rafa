import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/server/infrastructure/services/auth";

const handler = toNextJsHandler(auth);

/**
 * Rutas de Better Auth que NO se exponen por HTTP: el registro y el inicio de sesión pasan por
 * Server Actions (validación, aceptación de términos y límite de intentos). Dejarlas abiertas
 * permitiría saltarse todo eso llamando directamente a /api/auth/sign-up/email o sign-in/email.
 */
const BLOCKED_PATHS = ["/sign-up/email", "/sign-in/email"];

export const GET = handler.GET;

export async function POST(request: Request) {
  const { pathname } = new URL(request.url);
  if (BLOCKED_PATHS.some((path) => pathname.endsWith(path))) {
    return Response.json({ message: "Not found" }, { status: 404 });
  }

  return handler.POST(request);
}
