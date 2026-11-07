import { deriveImagenPrincipal, generateSlug } from "../../domain/entities/remate.ts";
import { assertVentaRules, type NewVenta } from "../../domain/entities/venta.ts";
import { VentaSlugAlreadyExistsError } from "../../domain/errors/venta-slug-already-exists-error.ts";
import type { VentaRepository } from "../../domain/repositories/venta-repository.ts";
import type { CreateVentaInput, VentaDto } from "../dtos/venta-dto.ts";
import { toVentaDto } from "../mappers/venta-mapper.ts";
import { emptyToNull } from "./create-remate.ts";
import { findAvailableSlug } from "./unique-slug.ts";

export class CreateVenta {
  private readonly ventas: VentaRepository;

  constructor(ventas: VentaRepository) {
    this.ventas = ventas;
  }

  async execute(input: CreateVentaInput, createdBy: string | null): Promise<VentaDto> {
    const nombre = input.nombre.trim();

    let slug: string;
    if (input.slug) {
      if (await this.ventas.slugExists(input.slug)) {
        throw new VentaSlugAlreadyExistsError(input.slug);
      }
      slug = input.slug;
    } else {
      slug = await findAvailableSlug(this.ventas, generateSlug(nombre), "inmueble");
    }

    const data: NewVenta = {
      slug,
      nombre,
      descripcion: input.descripcion.trim(),
      departamento: input.departamento.trim(),
      ciudad: input.ciudad.trim(),
      municipio: input.municipio.trim(),
      direccion: emptyToNull(input.direccion),
      tipoInmueble: input.tipoInmueble,
      precio: input.precio,
      area: input.area ?? null,
      habitaciones: input.habitaciones ?? null,
      banos: input.banos ?? null,
      estado: input.estado ?? "disponible",
      imagenes: input.imagenes,
      imagenPrincipal: deriveImagenPrincipal(input.imagenes),
      activo: true,
      createdBy,
    };

    assertVentaRules(data);

    return toVentaDto(await this.ventas.create(data));
  }
}
