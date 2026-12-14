import { isAdminRole, type UserStatus } from "../../domain/entities/user.ts";
import { InvalidUserStatusChangeError } from "../../domain/errors/invalid-user-status-change-error.ts";
import { UserNotFoundError } from "../../domain/errors/user-not-found-error.ts";
import type { UserRepository } from "../../domain/repositories/user-repository.ts";
import type { UserDto } from "../dtos/user-dto.ts";
import { toUserDto } from "../mappers/user-mapper.ts";

export class SetUserStatus {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  /** `actorId` es quien pide el cambio: no puede suspenderse a sí mismo. */
  async execute(id: string, status: UserStatus, actorId: string): Promise<UserDto> {
    const user = await this.users.findById(id);
    if (!user) throw new UserNotFoundError();

    if (status === "suspendido") {
      if (user.id === actorId) {
        throw new InvalidUserStatusChangeError("No puedes suspender tu propia cuenta.");
      }
      // Las cuentas de administración no se suspenden desde la libreta de clientes.
      if (isAdminRole(user.role)) {
        throw new InvalidUserStatusChangeError("Las cuentas de administración no se pueden suspender.");
      }
    }

    const updated = await this.users.setStatus(id, status);
    if (!updated) throw new UserNotFoundError();
    return toUserDto(updated);
  }
}
