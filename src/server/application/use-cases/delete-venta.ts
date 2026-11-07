import { VentaNotFoundError } from "../../domain/errors/venta-not-found-error.ts";
import type { VentaRepository } from "../../domain/repositories/venta-repository.ts";
import type { VentaDto } from "../dtos/venta-dto.ts";
import { toVentaDto } from "../mappers/venta-mapper.ts";

/** Soft delete: el inmueble queda inactivo (se puede restaurar). */
export class DeleteVenta {
  private readonly ventas: VentaRepository;

  constructor(ventas: VentaRepository) {
    this.ventas = ventas;
  }

  async execute(id: string): Promise<VentaDto> {
    const updated = await this.ventas.update(id, { activo: false });
    if (!updated) throw new VentaNotFoundError(id);

    return toVentaDto(updated);
  }
}
