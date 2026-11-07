import { DomainError } from "./domain-error.ts";

export class VentaSlugAlreadyExistsError extends DomainError {
  readonly code = "CONFLICT";

  constructor(slug: string) {
    super(`Ya existe un inmueble en venta con el slug "${slug}".`);
  }
}
