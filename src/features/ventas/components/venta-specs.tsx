import { Bath, BedDouble, Building2, Ruler, Tag, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { VentaEstadoChip } from "@/components/ui/venta-estado-chip";
import { formatArea, formatCOP } from "@/lib/format";
import { TIPO_LABELS } from "@/lib/remate-labels";
import type { VentaDto } from "@/server/application/dtos/venta-dto";

function Spec({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-border p-4">
      <dt className="flex items-center gap-2 text-xs text-muted">
        <span aria-hidden>{icon}</span>
        {label}
      </dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  );
}

export function VentaSpecs({ venta }: { venta: VentaDto }) {
  const iconClass = "size-4";

  return (
    <section aria-labelledby="ficha-tecnica" className="flex flex-col gap-4">
      <h2 id="ficha-tecnica" className="text-xl font-medium tracking-tight">
        Ficha técnica
      </h2>
      <dl className="grid gap-3 sm:grid-cols-2">
        <Spec icon={<Wallet className={iconClass} />} label="Precio de venta">
          {formatCOP(venta.precio)}
        </Spec>
        <Spec icon={<Building2 className={iconClass} />} label="Tipo de inmueble">
          {TIPO_LABELS[venta.tipoInmueble]}
        </Spec>
        {venta.area !== null ? (
          <Spec icon={<Ruler className={iconClass} />} label="Área">
            {formatArea(venta.area)}
          </Spec>
        ) : null}
        {venta.habitaciones !== null ? (
          <Spec icon={<BedDouble className={iconClass} />} label="Habitaciones">
            {venta.habitaciones}
          </Spec>
        ) : null}
        {venta.banos !== null ? (
          <Spec icon={<Bath className={iconClass} />} label="Baños">
            {venta.banos}
          </Spec>
        ) : null}
        <Spec icon={<Tag className={iconClass} />} label="Estado">
          <VentaEstadoChip estado={venta.estado} size="md" />
        </Spec>
      </dl>
    </section>
  );
}
