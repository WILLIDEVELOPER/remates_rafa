import { z } from "zod";
import type { ListUsersInput } from "../../application/dtos/user-dto.ts";
import { USER_STATUSES } from "../../domain/entities/user.ts";
import { firstValue, optionalText } from "./remate-schema.ts";

export const userIdSchema = z.uuid("Identificador de usuario no válido.");

export const setUserStatusSchema = z.object({
  id: userIdSchema,
  status: z.enum(USER_STATUSES),
});

// Filtros del listado (se leen de la URL: un valor inválido se ignora)
export const listUsersParamsSchema = z
  .object({
    q: optionalText,
    rol: z
      .preprocess(firstValue, z.enum(["clientes", "administradores", "todos"]).optional())
      .catch(undefined),
    estado: z.preprocess(firstValue, z.enum(USER_STATUSES).optional()).catch(undefined),
    orden: z
      .preprocess(firstValue, z.enum(["recientes", "ultimo_ingreso", "nombre"]).optional())
      .catch(undefined),
    pagina: z
      .preprocess(
        (value) => {
          const raw = firstValue(value);
          return raw === undefined ? undefined : Number(raw);
        },
        z.number().int().min(1).max(10_000).optional(),
      )
      .catch(undefined),
  })
  .transform(
    (params): ListUsersInput => ({
      search: params.q,
      rol: params.rol,
      estado: params.estado,
      sort: params.orden,
      page: params.pagina,
    }),
  );
