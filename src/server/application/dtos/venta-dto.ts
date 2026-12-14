import type { TipoInmueble } from "../../domain/entities/remate.ts";
import type { EstadoVenta } from "../../domain/entities/venta.ts";
import type { VentaSort } from "../../domain/repositories/venta-repository.ts";

export interface VentaDto {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  departamento: string;
  ciudad: string;
  municipio: string;
  direccion: string | null;
  tipoInmueble: TipoInmueble;
  /** Precio de venta en COP. */
  precio: number;
  area: number | null;
  habitaciones: number | null;
  banos: number | null;
  estado: EstadoVenta;
  /** Referencias tal como se almacenan; úsalas para editar. */
  imagenes: string[];
  /** URLs listas para mostrar, en el mismo orden que `imagenes`. */
  imagenUrls: string[];
  imagenPrincipalUrl: string | null;
  /** Verdadero si dirección y mapa están ocultos por falta de sesión (ver `PROTECTED_CONTENT`). */
  ubicacionBloqueada: boolean;
  /** Cuántas fotos adicionales se ocultaron por falta de sesión. */
  fotosOcultas: number;
  activo: boolean;
  /** ISO 8601 */
  createdAt: string;
  /** ISO 8601 */
  updatedAt: string;
  createdBy: string | null;
}

export interface ListVentasInput {
  search?: string;
  departamento?: string;
  ciudad?: string;
  municipio?: string;
  tipos?: TipoInmueble[];
  estados?: EstadoVenta[];
  precioMin?: number;
  precioMax?: number;
  activo?: boolean;
  sort?: VentaSort;
  page?: number;
  pageSize?: number;
}

export interface ListVentasOutput {
  items: VentaDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateVentaInput {
  nombre: string;
  descripcion: string;
  departamento: string;
  ciudad: string;
  municipio: string;
  direccion?: string | null;
  tipoInmueble: TipoInmueble;
  precio: number;
  area?: number | null;
  habitaciones?: number | null;
  banos?: number | null;
  estado?: EstadoVenta;
  imagenes: string[];
  slug?: string;
}

export interface UpdateVentaInput extends Partial<CreateVentaInput> {
  id: string;
  activo?: boolean;
}
