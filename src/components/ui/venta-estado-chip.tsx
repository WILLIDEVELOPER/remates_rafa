import { Chip } from "@heroui/react";
import { cn } from "@/lib/utils";
import { ESTADO_VENTA_LABELS, type EstadoVentaKey } from "@/lib/venta-labels";

const ESTADO_COLOR = {
  disponible: "success",
  reservado: "warning",
  vendido: "default",
} as const satisfies Record<EstadoVentaKey, "success" | "warning" | "default" | "danger">;

export function VentaEstadoChip({
  estado,
  size = "sm",
  className,
}: {
  estado: EstadoVentaKey;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <Chip color={ESTADO_COLOR[estado]} variant="soft" size={size} className={cn("rounded-full", className)}>
      {ESTADO_VENTA_LABELS[estado]}
    </Chip>
  );
}
