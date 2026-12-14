/** Roles con acceso al panel administrativo. */
export const ADMIN_ROLES = ["admin", "super_admin"] as const;

/** Rol de los clientes registrados: no da acceso al panel. */
export const CUSTOMER_ROLE = "user" as const;

/** Todos los roles de la base de datos (el orden es el del enum `user_role`). */
export const USER_ROLES = [...ADMIN_ROLES, CUSTOMER_ROLE] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];
export type UserRole = (typeof USER_ROLES)[number];

/** Solo `admin` y `super_admin` entran al panel; `user` (cliente) nunca. */
export function isAdminRole(role: unknown): role is AdminRole {
  return typeof role === "string" && (ADMIN_ROLES as readonly string[]).includes(role);
}

/** Estado de la cuenta: una cuenta suspendida no puede iniciar sesión. */
export const USER_STATUSES = ["activo", "suspendido"] as const;

export type UserStatus = (typeof USER_STATUSES)[number];

/** Datos de una cuenta que ve el administrador en la libreta de clientes (sin credenciales). */
export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  lastLoginAt: Date | null;
}
