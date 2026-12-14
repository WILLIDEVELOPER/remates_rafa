import type { UserSummary } from "../../domain/entities/user.ts";
import type { UserDto } from "../dtos/user-dto.ts";

export function toUserDto(user: UserSummary): UserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
  };
}
