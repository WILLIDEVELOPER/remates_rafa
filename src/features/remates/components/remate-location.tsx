import { ExternalLink, MapPin } from "lucide-react";
import { UnlockPrompt } from "@/components/ui/unlock-prompt";
import { formatLocation } from "@/lib/format";
import type { RemateDto } from "@/server/application/dtos/remate-dto";

/** Sirve para remates y para ventas directas: solo necesita los datos de ubicación. */
type LocationSource = Pick<
  RemateDto,
  "nombre" | "direccion" | "municipio" | "ciudad" | "departamento" | "ubicacionBloqueada"
>;

interface RemateLocationProps {
  remate: LocationSource;
  /** Ruta a la que se vuelve tras crear la cuenta o iniciar sesión. */
  next: string;
}

export function RemateLocation({ remate, next }: RemateLocationProps) {
  const zone = formatLocation([remate.departamento, remate.ciudad, remate.municipio]).replaceAll(", ", " / ");

  if (remate.ubicacionBloqueada) {
    return (
      <section aria-labelledby="ubicacion" className="flex flex-col gap-4">
        <h2 id="ubicacion" className="text-xl font-medium tracking-tight">
          Ubicación
        </h2>
        <p className="flex items-start gap-2 text-sm text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          <span>{zone}</span>
        </p>
        <UnlockPrompt
          title="Dirección exacta y mapa"
          description="Crea una cuenta gratis para ver dónde queda el inmueble."
          next={next}
        />
      </section>
    );
  }

  const query = [remate.direccion, remate.municipio, remate.ciudad, remate.departamento, "Colombia"]
    .filter(Boolean)
    .join(", ");

  return (
    <section aria-labelledby="ubicacion" className="flex flex-col gap-4">
      <h2 id="ubicacion" className="text-xl font-medium tracking-tight">
        Ubicación
      </h2>
      <p className="flex items-start gap-2 text-sm text-muted">
        <MapPin className="mt-0.5 size-4 shrink-0" />
        <span>
          {zone}
          {remate.direccion ? ` · ${remate.direccion}` : ""}
        </span>
      </p>
      <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-surface-secondary">
        <iframe
          title={`Mapa de ${remate.nombre}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0"
        />
      </div>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
      >
        Abrir en Google Maps
        <ExternalLink className="size-3.5" />
      </a>
    </section>
  );
}
