import { DomainError } from "./domain-error.ts";

export class EmailAlreadyRegisteredError extends DomainError {
  readonly code = "CONFLICT";

  constructor() {
    super("Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.");
  }
}
