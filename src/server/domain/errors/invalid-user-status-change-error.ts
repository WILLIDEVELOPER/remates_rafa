import { DomainError } from "./domain-error.ts";

export class InvalidUserStatusChangeError extends DomainError {
  readonly code = "INVALID";
}
