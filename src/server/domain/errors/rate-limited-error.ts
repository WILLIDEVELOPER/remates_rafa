import { DomainError } from "./domain-error.ts";

export class RateLimitedError extends DomainError {
  readonly code = "RATE_LIMITED";

  constructor(message = "Demasiados intentos. Espera un momento e inténtalo de nuevo.") {
    super(message);
  }
}
