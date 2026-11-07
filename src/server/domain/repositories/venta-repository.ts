import type { TipoInmueble } from "../entities/remate.ts";
import type { EstadoVenta, NewVenta, Venta, VentaChanges } from "../entities/venta.ts";
import type { Paginated } from "./remate-repository.ts";

export type VentaSort = "recientes" | "precio_asc" | "precio_desc";

export interface VentaFilters {
  search?: string;
  departamento?: string;
  ciudad?: string;
  municipio?: string;
  tipos?: TipoInmueble[];
  estados?: EstadoVenta[];
  precioMin?: number;
  precioMax?: number;
  /** `undefined` = activos e inactivos. */
  activo?: boolean;
}

export interface ListVentasQuery {
  filters: VentaFilters;
  sort: VentaSort;
  page: number;
  pageSize: number;
}

export interface PublicVentaEntry {
  slug: string;
  updatedAt: Date;
}

export interface VentaRepository {
  findById(id: string): Promise<Venta | null>;
  findBySlug(slug: string): Promise<Venta | null>;
  list(query: ListVentasQuery): Promise<Paginated<Venta>>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  create(data: NewVenta): Promise<Venta>;
  update(id: string, changes: VentaChanges): Promise<Venta | null>;
  /** Referencias de imagen guardadas, de ventas activas y eliminadas (una eliminada puede restaurarse). */
  listAllImageRefs(): Promise<string[]>;
  /** Slug y última modificación de las ventas activas (para el sitemap). */
  listPublicEntries(): Promise<PublicVentaEntry[]>;
}
