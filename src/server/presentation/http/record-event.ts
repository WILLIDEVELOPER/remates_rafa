import { RecordEvent } from "../../application/use-cases/record-event.ts";
import { db } from "../../infrastructure/db/client.ts";
import { DrizzleEventRepository } from "../../infrastructure/repositories/drizzle-event-repository.ts";

/** Instancia compartida por las acciones de autenticación y el endpoint de visitas. */
export const recordEvent = new RecordEvent(new DrizzleEventRepository(db));
