import { VentaNotFoundError } from "../../domain/errors/venta-not-found-error.ts";
import type { VentaRepository } from "../../domain/repositories/venta-repository.ts";
import type { VentaDto } from "../dtos/venta-dto.ts";
import { toVentaDto } from "../mappers/venta-mapper.ts";

export class GetVentaBySlug {
  private readonly ventas: VentaRepository;

  constructor(ventas: VentaRepository) {
    this.ventas = ventas;
  }

  /** Solo ventas activas: una eliminada no se muestra en el sitio público. */
  async execute(slug: string): Promise<VentaDto> {
    const venta = await this.ventas.findBySlug(slug);
    if (!venta || !venta.activo) throw new VentaNotFoundError(slug);

    return toVentaDto(venta);
  }
}

export class GetVentaById {
  private readonly ventas: VentaRepository;

  constructor(ventas: VentaRepository) {
    this.ventas = ventas;
  }

  async execute(id: string): Promise<VentaDto> {
    const venta = await this.ventas.findById(id);
    if (!venta) throw new VentaNotFoundError(id);

    return toVentaDto(venta);
  }
}
