import { DomainError } from "./domain-error.ts";

export class UserNotFoundError extends DomainError {
  readonly code = "NOT_FOUND";

  constructor() {
    super("No se encontró al usuario. Es posible que ya no exista.");
  }
}
