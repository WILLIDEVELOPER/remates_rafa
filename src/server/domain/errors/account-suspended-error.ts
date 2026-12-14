import { DomainError } from "./domain-error.ts";

export class AccountSuspendedError extends DomainError {
  readonly code = "UNAUTHORIZED";

  constructor() {
    super("Tu cuenta está suspendida. Escríbenos para revisar tu caso.");
  }
}
