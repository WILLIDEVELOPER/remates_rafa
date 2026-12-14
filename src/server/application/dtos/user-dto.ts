import type { UserRole, UserStatus } from "../../domain/entities/user.ts";
import type { UserSort } from "../../domain/repositories/user-repository.ts";

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  /** ISO 8601 */
  createdAt: string;
  /** ISO 8601; `null` si nunca ha iniciado sesión. */
  lastLoginAt: string | null;
}

/** `clientes` (por defecto), `administradores` o `todos`. */
export type UserRoleFilter = "clientes" | "administradores" | "todos";

export interface ListUsersInput {
  search?: string;
  rol?: UserRoleFilter;
  estado?: UserStatus;
  sort?: UserSort;
  page?: number;
}

export interface ListUsersOutput {
  items: UserDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
