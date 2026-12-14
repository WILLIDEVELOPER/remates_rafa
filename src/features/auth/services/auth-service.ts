import {
  changeCustomerPasswordAction,
  changePasswordAction,
  loginAction,
  registerAction,
  userLoginAction,
} from "@/server/presentation/actions/auth-actions";
import type { ActionResult } from "@/server/presentation/actions/action-result";
import type { ChangePasswordFormValues, PasswordAudience } from "../schemas/change-password-schema";
import type { LoginFormValues } from "../schemas/login-schema";
import type { RegisterFormValues } from "../schemas/register-schema";

export type LoginAudience = "admin" | "customer";

/** Si la petición ni siquiera llega al servidor (sin red), devuelve un error legible. */
async function safely<T>(run: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await run();
  } catch {
    return {
      ok: false,
      error: {
        code: "UNKNOWN",
        message: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
      },
    };
  }
}

export function login(values: LoginFormValues, audience: LoginAudience, next?: string) {
  const action = audience === "admin" ? loginAction : userLoginAction;
  return safely(() => action({ ...values, next }));
}

export function register({ name, email, password, acceptTerms, website }: RegisterFormValues, next?: string) {
  return safely(() => registerAction({ name, email, password, acceptTerms, website, next }));
}

export function changePassword(
  { currentPassword, newPassword }: ChangePasswordFormValues,
  audience: PasswordAudience,
) {
  const action = audience === "admin" ? changePasswordAction : changeCustomerPasswordAction;
  return safely(() => action({ currentPassword, newPassword }));
}
