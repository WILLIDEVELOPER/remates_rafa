import { deriveImagenPrincipal } from "../../domain/entities/remate.ts";
import { assertVentaRules, type VentaChanges } from "../../domain/entities/venta.ts";
import { VentaNotFoundError } from "../../domain/errors/venta-not-found-error.ts";
import { VentaSlugAlreadyExistsError } from "../../domain/errors/venta-slug-already-exists-error.ts";
import type { VentaRepository } from "../../domain/repositories/venta-repository.ts";
import type { UpdateVentaInput, VentaDto } from "../dtos/venta-dto.ts";
import { toVentaDto } from "../mappers/venta-mapper.ts";
import { emptyToNull } from "./create-remate.ts";

export class UpdateVenta {
  private readonly ventas: VentaRepository;

  constructor(ventas: VentaRepository) {
    this.ventas = ventas;
  }

  async execute(input: UpdateVentaInput): Promise<VentaDto> {
    const existing = await this.ventas.findById(input.id);
    if (!existing) throw new VentaNotFoundError(input.id);

    const { id, slug, nombre, descripcion, direccion, imagenes, ...rest } = input;

    const changes: VentaChanges = Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value !== undefined),
    );

    if (nombre !== undefined) changes.nombre = nombre.trim();
    if (descripcion !== undefined) changes.descripcion = descripcion.trim();
    if (direccion !== undefined) changes.direccion = emptyToNull(direccion);
    if (imagenes !== undefined) {
      changes.imagenes = imagenes;
      changes.imagenPrincipal = deriveImagenPrincipal(imagenes);
    }
    if (slug !== undefined && slug !== existing.slug) {
      if (await this.ventas.slugExists(slug, id)) {
        throw new VentaSlugAlreadyExistsError(slug);
      }
      changes.slug = slug;
    }

    assertVentaRules({ ...existing, ...changes });

    const updated = await this.ventas.update(id, changes);
    if (!updated) throw new VentaNotFoundError(id);

    return toVentaDto(updated);
  }
}
