import { and, asc, count, desc, eq, gte, ilike, inArray, lte, ne, or, type SQL } from "drizzle-orm";
import type { NewVenta, Venta, VentaChanges } from "../../domain/entities/venta.ts";
import { VentaSlugAlreadyExistsError } from "../../domain/errors/venta-slug-already-exists-error.ts";
import type { Paginated } from "../../domain/repositories/remate-repository.ts";
import type {
  ListVentasQuery,
  PublicVentaEntry,
  VentaFilters,
  VentaRepository,
  VentaSort,
} from "../../domain/repositories/venta-repository.ts";
import type { db } from "../db/client.ts";
import { isUniqueViolation } from "../db/errors.ts";
import { ventas, type VentaRow } from "../db/schema.ts";

type Database = typeof db;

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

const toNumberOrNull = (value: string | null) => (value === null ? null : Number(value));
const toStringOrNull = (value: number | null) => (value === null ? null : String(value));

function toEntity(row: VentaRow): Venta {
  return {
    ...row,
    precio: Number(row.precio),
    area: toNumberOrNull(row.area),
  };
}

function toInsertValues(data: NewVenta) {
  return {
    ...data,
    precio: String(data.precio),
    area: toStringOrNull(data.area),
  };
}

function toUpdateValues(changes: VentaChanges) {
  const { precio, area, ...rest } = changes;
  return {
    ...rest,
    ...(precio !== undefined && { precio: String(precio) }),
    ...(area !== undefined && { area: toStringOrNull(area) }),
  };
}

function buildWhere(filters: VentaFilters): SQL | undefined {
  const conditions: (SQL | undefined)[] = [];

  const search = filters.search?.trim();
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    conditions.push(
      or(
        ilike(ventas.nombre, pattern),
        ilike(ventas.descripcion, pattern),
        ilike(ventas.municipio, pattern),
        ilike(ventas.direccion, pattern),
      ),
    );
  }
  if (filters.departamento) conditions.push(eq(ventas.departamento, filters.departamento));
  if (filters.ciudad) conditions.push(eq(ventas.ciudad, filters.ciudad));
  if (filters.municipio) conditions.push(eq(ventas.municipio, filters.municipio));
  if (filters.tipos?.length) conditions.push(inArray(ventas.tipoInmueble, filters.tipos));
  if (filters.estados?.length) conditions.push(inArray(ventas.estado, filters.estados));
  if (filters.precioMin !== undefined) {
    conditions.push(gte(ventas.precio, String(filters.precioMin)));
  }
  if (filters.precioMax !== undefined) {
    conditions.push(lte(ventas.precio, String(filters.precioMax)));
  }
  if (filters.activo !== undefined) conditions.push(eq(ventas.activo, filters.activo));

  return and(...conditions);
}

function buildOrderBy(sort: VentaSort): SQL[] {
  const tieBreak = [desc(ventas.createdAt), asc(ventas.id)];

  switch (sort) {
    case "precio_asc":
      return [asc(ventas.precio), ...tieBreak];
    case "precio_desc":
      return [desc(ventas.precio), ...tieBreak];
    default:
      return tieBreak;
  }
}

export class DrizzleVentaRepository implements VentaRepository {
  private readonly db: Database;

  constructor(database: Database) {
    this.db = database;
  }

  async findById(id: string): Promise<Venta | null> {
    const [row] = await this.db.select().from(ventas).where(eq(ventas.id, id)).limit(1);
    return row ? toEntity(row) : null;
  }

  async findBySlug(slug: string): Promise<Venta | null> {
    const [row] = await this.db.select().from(ventas).where(eq(ventas.slug, slug)).limit(1);
    return row ? toEntity(row) : null;
  }

  async list({ filters, sort, page, pageSize }: ListVentasQuery): Promise<Paginated<Venta>> {
    const where = buildWhere(filters);

    const [rows, [totalRow]] = await Promise.all([
      this.db
        .select()
        .from(ventas)
        .where(where)
        .orderBy(...buildOrderBy(sort))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ total: count() }).from(ventas).where(where),
    ]);

    return { items: rows.map(toEntity), total: totalRow?.total ?? 0 };
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: ventas.id })
      .from(ventas)
      .where(and(eq(ventas.slug, slug), excludeId ? ne(ventas.id, excludeId) : undefined))
      .limit(1);

    return Boolean(row);
  }

  async create(data: NewVenta): Promise<Venta> {
    try {
      const [row] = await this.db.insert(ventas).values(toInsertValues(data)).returning();
      return toEntity(row);
    } catch (error) {
      if (isUniqueViolation(error)) throw new VentaSlugAlreadyExistsError(data.slug);
      throw error;
    }
  }

  async update(id: string, changes: VentaChanges): Promise<Venta | null> {
    try {
      const [row] = await this.db
        .update(ventas)
        .set(toUpdateValues(changes))
        .where(eq(ventas.id, id))
        .returning();

      return row ? toEntity(row) : null;
    } catch (error) {
      if (isUniqueViolation(error) && changes.slug) {
        throw new VentaSlugAlreadyExistsError(changes.slug);
      }
      throw error;
    }
  }

  async listAllImageRefs(): Promise<string[]> {
    const rows = await this.db.select({ imagenes: ventas.imagenes }).from(ventas);
    return rows.flatMap((row) => row.imagenes);
  }

  async listPublicEntries(): Promise<PublicVentaEntry[]> {
    return this.db
      .select({ slug: ventas.slug, updatedAt: ventas.updatedAt })
      .from(ventas)
      .where(eq(ventas.activo, true))
      .orderBy(desc(ventas.updatedAt))
      .limit(5000);
  }
}
