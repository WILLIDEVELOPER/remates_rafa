import type { VentaRepository } from "../../domain/repositories/venta-repository.ts";
import type { ListVentasInput, ListVentasOutput } from "../dtos/venta-dto.ts";
import { toVentaDto } from "../mappers/venta-mapper.ts";

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 48;

export class ListVentas {
  private readonly ventas: VentaRepository;

  constructor(ventas: VentaRepository) {
    this.ventas = ventas;
  }

  async execute(input: ListVentasInput = {}): Promise<ListVentasOutput> {
    const page = Math.max(1, Math.floor(input.page ?? 1));
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Math.floor(input.pageSize ?? DEFAULT_PAGE_SIZE)),
    );

    let { precioMin, precioMax } = input;
    if (precioMin !== undefined && precioMax !== undefined && precioMin > precioMax) {
      [precioMin, precioMax] = [precioMax, precioMin];
    }

    const { items, total } = await this.ventas.list({
      filters: {
        search: input.search,
        departamento: input.departamento,
        ciudad: input.ciudad,
        municipio: input.municipio,
        tipos: input.tipos,
        estados: input.estados,
        precioMin,
        precioMax,
        activo: input.activo,
      },
      sort: input.sort ?? "recientes",
      page,
      pageSize,
    });

    return {
      items: items.map(toVentaDto),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }
}
