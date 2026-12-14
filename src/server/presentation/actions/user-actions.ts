"use server";

import { revalidatePath } from "next/cache";
import type { ListUsersOutput, UserDto } from "../../application/dtos/user-dto.ts";
import { ListUsers } from "../../application/use-cases/list-users.ts";
import { SetUserStatus } from "../../application/use-cases/set-user-status.ts";
import { db } from "../../infrastructure/db/client.ts";
import { DrizzleUserRepository } from "../../infrastructure/repositories/drizzle-user-repository.ts";
import { requireAdmin } from "../auth/require-admin.ts";
import { listUsersParamsSchema, setUserStatusSchema } from "../validators/user-schema.ts";
import { fail, ok, type ActionResult } from "./action-result.ts";

const userRepository = new DrizzleUserRepository(db);

const listUsers = new ListUsers(userRepository);
const setUserStatus = new SetUserStatus(userRepository);

// ---------------------------------------------------------------------------
// Administración (requieren sesión de admin)
// ---------------------------------------------------------------------------

export async function adminListUsersAction(
  params: unknown,
): Promise<ActionResult<ListUsersOutput>> {
  try {
    await requireAdmin();
    return ok(await listUsers.execute(listUsersParamsSchema.parse(params ?? {})));
  } catch (error) {
    return fail(error);
  }
}

export async function setUserStatusAction(input: unknown): Promise<ActionResult<UserDto>> {
  try {
    const session = await requireAdmin();
    const { id, status } = setUserStatusSchema.parse(input);
    const user = await setUserStatus.execute(id, status, session.userId);
    revalidatePath("/admin/clientes");
    return ok(user);
  } catch (error) {
    return fail(error);
  }
}
