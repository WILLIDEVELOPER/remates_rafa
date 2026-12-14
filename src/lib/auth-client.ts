import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Cliente de Better Auth para el navegador: solo lee la sesión (`useSession`) y la cierra
 * (`signOut`). El registro y el inicio de sesión van por Server Actions, no por este cliente.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields({ user: { role: { type: "string" } } })],
});
