import { z } from "zod";
import {
  MIN_CUSTOMER_PASSWORD_LENGTH,
  MIN_NEW_PASSWORD_LENGTH,
} from "@/server/presentation/validators/auth-schema";

export type PasswordAudience = "admin" | "customer";

/** Largo mínimo de la nueva contraseña: más exigente para administradores. */
export const MIN_PASSWORD_LENGTH: Record<PasswordAudience, number> = {
  admin: MIN_NEW_PASSWORD_LENGTH,
  customer: MIN_CUSTOMER_PASSWORD_LENGTH,
};

function createChangePasswordFormSchema(minLength: number) {
  return z
    .object({
      currentPassword: z.string().min(1, "Ingresa tu contraseña actual."),
      newPassword: z
        .string()
        .min(minLength, `La nueva contraseña debe tener al menos ${minLength} caracteres.`),
      confirmPassword: z.string().min(1, "Repite la nueva contraseña."),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      path: ["confirmPassword"],
      message: "Las contraseñas no coinciden.",
    })
    .refine((values) => values.newPassword !== values.currentPassword, {
      path: ["newPassword"],
      message: "La nueva contraseña debe ser distinta de la actual.",
    });
}

export const changePasswordFormSchemas = {
  admin: createChangePasswordFormSchema(MIN_PASSWORD_LENGTH.admin),
  customer: createChangePasswordFormSchema(MIN_PASSWORD_LENGTH.customer),
};

export type ChangePasswordFormValues = z.infer<(typeof changePasswordFormSchemas)["admin"]>;
