import { z } from "zod";
import { MIN_CUSTOMER_PASSWORD_LENGTH } from "@/server/presentation/validators/auth-schema";

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa tu nombre.")
    .max(80, "El nombre es demasiado largo."),
  email: z
    .string()
    .trim()
    .min(1, "Ingresa tu correo electrónico.")
    .pipe(z.email("Ingresa un correo electrónico válido.")),
  password: z
    .string()
    .min(
      MIN_CUSTOMER_PASSWORD_LENGTH,
      `La contraseña debe tener al menos ${MIN_CUSTOMER_PASSWORD_LENGTH} caracteres.`,
    )
    .max(128, "La contraseña es demasiado larga."),
  acceptTerms: z
    .boolean()
    .refine((value) => value, "Debes aceptar los términos y la política de privacidad."),
  website: z.string().optional(),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
