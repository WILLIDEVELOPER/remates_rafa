import type { Venta } from "../../domain/entities/venta.ts";
import type { VentaDto } from "../dtos/venta-dto.ts";
import { resolveImageUrl } from "./remate-mapper.ts";

export function toVentaDto(venta: Venta): VentaDto {
  return {
    id: venta.id,
    slug: venta.slug,
    nombre: venta.nombre,
    descripcion: venta.descripcion,
    departamento: venta.departamento,
    ciudad: venta.ciudad,
    municipio: venta.municipio,
    direccion: venta.direccion,
    tipoInmueble: venta.tipoInmueble,
    precio: venta.precio,
    area: venta.area,
    habitaciones: venta.habitaciones,
    banos: venta.banos,
    estado: venta.estado,
    imagenes: venta.imagenes,
    imagenUrls: venta.imagenes.map(resolveImageUrl),
    imagenPrincipalUrl: venta.imagenPrincipal ? resolveImageUrl(venta.imagenPrincipal) : null,
    ubicacionBloqueada: false,
    fotosOcultas: 0,
    activo: venta.activo,
    createdAt: venta.createdAt.toISOString(),
    updatedAt: venta.updatedAt.toISOString(),
    createdBy: venta.createdBy,
  };
}
