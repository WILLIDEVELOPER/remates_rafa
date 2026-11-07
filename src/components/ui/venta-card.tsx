import { Card } from "@heroui/react";
import { Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatArea, formatCOP } from "@/lib/format";
import { TIPO_LABELS } from "@/lib/remate-labels";
import { VENTAS_PATH } from "@/lib/site";
import type { VentaDto } from "@/server/application/dtos/venta-dto";
import { VentaEstadoChip } from "./venta-estado-chip";

export function VentaCard({
  venta,
  priority = false,
  headingLevel: Heading = "h3",
}: {
  venta: VentaDto;
  priority?: boolean;
  /** Nivel del título según el contexto de la página (h2 bajo un h1, h3 bajo un h2). */
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Link
      href={`${VENTAS_PATH}/${venta.slug}`}
      className="group block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
    >
      <Card className="h-full gap-0 overflow-hidden rounded-2xl border border-border p-0 shadow-none transition-colors duration-300 group-hover:border-foreground/40">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-secondary">
          {venta.imagenPrincipalUrl ? (
            <Image
              src={venta.imagenPrincipalUrl}
              alt={venta.nombre}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : null}
          <div className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
            <VentaEstadoChip estado={venta.estado} className="bg-white/90 backdrop-blur-sm" />
          </div>
        </div>

        <Card.Content className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-wide text-muted uppercase">
              {TIPO_LABELS[venta.tipoInmueble]} · Venta directa
            </p>
            <Heading className="line-clamp-1 text-lg font-medium tracking-tight">{venta.nombre}</Heading>
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="size-3.5 shrink-0" />
              <span className="line-clamp-1">
                {venta.municipio}, {venta.departamento}
              </span>
            </p>
          </div>

          <p className="flex flex-col gap-0.5">
            <span className="text-xs text-muted">Precio de venta</span>
            <span className="text-xl font-semibold tracking-tight">{formatCOP(venta.precio)}</span>
          </p>

          <ul className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-3 text-sm text-muted">
            {venta.area !== null ? (
              <li className="flex items-center gap-1.5">
                <Ruler className="size-4" />
                {formatArea(venta.area)}
              </li>
            ) : null}
            {venta.habitaciones !== null ? (
              <li className="flex items-center gap-1.5">
                <BedDouble className="size-4" />
                {venta.habitaciones}
              </li>
            ) : null}
            {venta.banos !== null ? (
              <li className="flex items-center gap-1.5">
                <Bath className="size-4" />
                {venta.banos}
              </li>
            ) : null}
          </ul>
        </Card.Content>
      </Card>
    </Link>
  );
}
