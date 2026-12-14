import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Ingresa tu correo electrónico.")
    .pipe(z.email("Ingresa un correo electrónico válido.")),
  password: z
    .string()
    .min(1, "Ingresa tu contraseña.")
    .max(128, "La contraseña es demasiado larga."),
  next: z.string().max(500).optional(),
});

export const MIN_NEW_PASSWORD_LENGTH = 12;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Ingresa tu contraseña actual.")
      .max(128, "La contraseña es demasiado larga."),
    newPassword: z
      .string()
      .min(
        MIN_NEW_PASSWORD_LENGTH,
        `La nueva contraseña debe tener al menos ${MIN_NEW_PASSWORD_LENGTH} caracteres.`,
      )
      .max(128, "La contraseña es demasiado larga."),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "La nueva contraseña debe ser distinta de la actual.",
  });

/** Solo se permiten redirecciones internas al panel (evita open redirect). */
export function safeAdminRedirect(next: string | undefined): string {
  if (
    next &&
    next.startsWith("/admin") &&
    !next.startsWith("/admin/login") &&
    !next.includes("//") &&
    !next.includes("\\")
  ) {
    return next;
  }
  return "/admin";
}

// ---------------------------------------------------------------------------
// Clientes (cuentas gratuitas)
// ---------------------------------------------------------------------------

export const MIN_CUSTOMER_PASSWORD_LENGTH = 8;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Ingresa tu correo electrónico.")
  .max(254, "El correo es demasiado largo.")
  .pipe(z.email("Ingresa un correo electrónico válido."));

export const customerPasswordField = z
  .string()
  .min(
    MIN_CUSTOMER_PASSWORD_LENGTH,
    `La contraseña debe tener al menos ${MIN_CUSTOMER_PASSWORD_LENGTH} caracteres.`,
  )
  .max(128, "La contraseña es demasiado larga.");

export const registerSchema = z.object({
  name: z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(2, "Ingresa tu nombre.")
        .max(80, "El nombre es demasiado largo.")
        .regex(/^[^<>]*$/, "El nombre contiene caracteres no permitidos."),
    ),
  email: emailField,
  password: customerPasswordField,
  acceptTerms: z.literal(true, {
    error: "Debes aceptar los términos y la política de privacidad.",
  }),
  next: z.string().max(500).optional(),
  // Honeypot: un campo oculto que las personas no ven y los bots suelen llenar.
  website: z.string().max(200).optional(),
});

export const customerLoginSchema = loginSchema;

export const changeCustomerPasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Ingresa tu contraseña actual.")
      .max(128, "La contraseña es demasiado larga."),
    newPassword: customerPasswordField,
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "La nueva contraseña debe ser distinta de la actual.",
  });

/** Páginas de acceso: redirigir a ellas tras iniciar sesión crearía un bucle. */
const AUTH_PATHS = ["/ingresar", "/registro", "/admin/login"];

/** Solo rutas internas del sitio (evita open redirect); cualquier otra cosa vuelve al inicio. */
export function safeRedirect(next: string | undefined): string {
  if (
    next &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes("\\") &&
    !/[\u0000-\u001f]/.test(next) &&
    !AUTH_PATHS.some((path) => next === path || next.startsWith(`${path}?`) || next.startsWith(`${path}/`))
  ) {
    return next;
  }
  return "/";
}
