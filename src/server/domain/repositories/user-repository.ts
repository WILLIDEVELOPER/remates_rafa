import type { UserRole, UserStatus, UserSummary } from "../entities/user.ts";
import type { Paginated } from "./remate-repository.ts";

export type UserSort = "recientes" | "ultimo_ingreso" | "nombre";

export interface UserFilters {
  /** Texto a buscar en nombre o correo. */
  search?: string;
  /** Solo estos roles. */
  roles: readonly UserRole[];
  status?: UserStatus;
}

export interface ListUsersQuery {
  filters: UserFilters;
  sort: UserSort;
  page: number;
  pageSize: number;
}

export interface UserRepository {
  list(query: ListUsersQuery): Promise<Paginated<UserSummary>>;
  findById(id: string): Promise<UserSummary | null>;
  /**
   * Cambia el estado. Al suspender también cierra todas sus sesiones, en la misma operación,
   * para que la suspensión surta efecto de inmediato y no cuando venza la sesión.
   */
  setStatus(id: string, status: UserStatus): Promise<UserSummary | null>;
}
