import { DomainError } from "./domain-error.ts";

export class InvalidVentaError extends DomainError {
  readonly code = "INVALID";
}
