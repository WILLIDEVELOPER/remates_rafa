import type { NewAnalyticsEvent } from "../../domain/entities/analytics-event.ts";
import type { EventRepository } from "../../domain/repositories/event-repository.ts";

/**
 * Registra un evento de alcance. Es "best effort": medir nunca debe romper la navegación, el
 * inicio de sesión ni el registro, así que un fallo se loguea y se descarta.
 */
export class RecordEvent {
  private readonly events: EventRepository;

  constructor(events: EventRepository) {
    this.events = events;
  }

  async execute(event: NewAnalyticsEvent): Promise<boolean> {
    try {
      return await this.events.record(event);
    } catch (error) {
      console.error(`No se pudo registrar el evento ${event.type}`, error);
      return false;
    }
  }
}
