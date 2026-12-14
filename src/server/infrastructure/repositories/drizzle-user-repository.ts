import { and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import type { UserStatus, UserSummary } from "../../domain/entities/user.ts";
import type { Paginated } from "../../domain/repositories/remate-repository.ts";
import type {
  ListUsersQuery,
  UserFilters,
  UserRepository,
  UserSort,
} from "../../domain/repositories/user-repository.ts";
import type { db } from "../db/client.ts";
import { sessions, users } from "../db/schema.ts";

type Database = typeof db;

// Solo lo que ve el administrador: nunca credenciales (viven en `accounts`) ni tokens.
const summaryColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
  status: users.status,
  createdAt: users.createdAt,
  lastLoginAt: users.lastLoginAt,
};

function escapeLike(value: string): string {
  return value.replace(/[\%_]/g, "\$&");
}

function buildWhere(filters: UserFilters): SQL | undefined {
  const conditions: (SQL | undefined)[] = [inArray(users.role, [...filters.roles])];

  if (filters.status) conditions.push(eq(users.status, filters.status));

  const search = filters.search?.trim();
  if (search) {
    // ILIKE '%texto%' lo resuelven los índices trigram de nombre y correo.
    const pattern = `%${escapeLike(search)}%`;
    conditions.push(or(ilike(users.name, pattern), ilike(users.email, pattern)));
  }

  return and(...conditions);
}

function buildOrderBy(sort: UserSort): SQL[] {
  const tieBreak = [asc(users.id)];

  switch (sort) {
    case "ultimo_ingreso":
      // Quienes nunca ingresaron van al final.
      return [sql`${users.lastLoginAt} desc nulls last`, desc(users.createdAt), ...tieBreak];
    case "nombre":
      return [asc(users.name), ...tieBreak];
    default:
      return [desc(users.createdAt), ...tieBreak];
  }
}

export class DrizzleUserRepository implements UserRepository {
  private readonly db: Database;

  constructor(database: Database) {
    this.db = database;
  }

  async list({ filters, sort, page, pageSize }: ListUsersQuery): Promise<Paginated<UserSummary>> {
    const where = buildWhere(filters);

    const [rows, [totalRow]] = await Promise.all([
      this.db
        .select(summaryColumns)
        .from(users)
        .where(where)
        .orderBy(...buildOrderBy(sort))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ total: count() }).from(users).where(where),
    ]);

    return { items: rows, total: totalRow?.total ?? 0 };
  }

  async findById(id: string): Promise<UserSummary | null> {
    const [row] = await this.db.select(summaryColumns).from(users).where(eq(users.id, id)).limit(1);
    return row ?? null;
  }

  async setStatus(id: string, status: UserStatus): Promise<UserSummary | null> {
    const update = this.db
      .update(users)
      .set({ status })
      .where(eq(users.id, id))
      .returning(summaryColumns);

    if (status !== "suspendido") {
      const [row] = await update;
      return row ?? null;
    }

    // Cambio de estado y cierre de sesiones en una sola transacción (batch de Neon HTTP).
    const [updated] = await this.db.batch([
      update,
      this.db.delete(sessions).where(eq(sessions.userId, id)),
    ]);
    return updated[0] ?? null;
  }
}
