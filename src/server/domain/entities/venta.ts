import { InvalidVentaError } from "../errors/invalid-venta-error.ts";
import { MAX_IMAGENES, MIN_IMAGENES, type TipoInmueble } from "./remate.ts";

/**
 * Venta directa: inmueble que se vende por negociación, sin pasar por un remate.
 * Es una zona independiente de los remates (tabla, administración y páginas propias).
 */
export const ESTADOS_VENTA = ["disponible", "reservado", "vendido"] as const;

export type EstadoVenta = (typeof ESTADOS_VENTA)[number];

export interface Venta {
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
  /** Referencias a las imágenes: URL absoluta o key del objeto en el bucket. */
  imagenes: string[];
  imagenPrincipal: string | null;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string | null;
}

export type NewVenta = Omit<Venta, "id" | "createdAt" | "updatedAt">;
export type VentaChanges = Partial<Omit<NewVenta, "createdBy">>;

type VentaRulesInput = Pick<
  Venta,
  "nombre" | "precio" | "area" | "habitaciones" | "banos" | "imagenes"
>;

function isNonNegativeInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

export function assertVentaRules(venta: VentaRulesInput): void {
  if (venta.nombre.trim().length === 0) {
    throw new InvalidVentaError("El inmueble debe tener un nombre.");
  }
  if (!(venta.precio > 0)) {
    throw new InvalidVentaError("El precio debe ser mayor a cero.");
  }
  if (venta.area !== null && !(venta.area > 0)) {
    throw new InvalidVentaError("El área debe ser mayor a cero.");
  }
  if (venta.habitaciones !== null && !isNonNegativeInteger(venta.habitaciones)) {
    throw new InvalidVentaError("Las habitaciones deben ser un entero positivo.");
  }
  if (venta.banos !== null && !isNonNegativeInteger(venta.banos)) {
    throw new InvalidVentaError("Los baños deben ser un entero positivo.");
  }
  if (venta.imagenes.length < MIN_IMAGENES || venta.imagenes.length > MAX_IMAGENES) {
    throw new InvalidVentaError(
      `El inmueble debe tener entre ${MIN_IMAGENES} y ${MAX_IMAGENES} imágenes.`,
    );
  }
}
