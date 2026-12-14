import { ADMIN_ROLES, CUSTOMER_ROLE, USER_ROLES } from "../../domain/entities/user.ts";
import type { UserRepository } from "../../domain/repositories/user-repository.ts";
import type { ListUsersInput, ListUsersOutput, UserRoleFilter } from "../dtos/user-dto.ts";
import { toUserDto } from "../mappers/user-mapper.ts";

const PAGE_SIZE = 20;

const ROLES_BY_FILTER = {
  clientes: [CUSTOMER_ROLE],
  administradores: ADMIN_ROLES,
  todos: USER_ROLES,
} as const satisfies Record<UserRoleFilter, readonly string[]>;

export class ListUsers {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  async execute(input: ListUsersInput = {}): Promise<ListUsersOutput> {
    const page = Math.max(1, Math.floor(input.page ?? 1));

    const { items, total } = await this.users.list({
      filters: {
        search: input.search?.trim() || undefined,
        roles: ROLES_BY_FILTER[input.rol ?? "clientes"],
        status: input.estado,
      },
      sort: input.sort ?? "recientes",
      page,
      pageSize: PAGE_SIZE,
    });

    return {
      items: items.map(toUserDto),
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  }
}
