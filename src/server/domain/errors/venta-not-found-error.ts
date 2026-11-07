import { DomainError } from "./domain-error.ts";

export class VentaNotFoundError extends DomainError {
  readonly code = "NOT_FOUND";

  constructor(reference: string) {
    super(`No se encontró el inmueble en venta "${reference}".`);
  }
}
